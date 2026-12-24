import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const next = url.searchParams.get("next");
      const destination = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
      const response = NextResponse.redirect(new URL(destination, url.origin));
      response.cookies.set("lc_last_active", Date.now().toString(), { httpOnly: true, secure: url.protocol === "https:", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 14 });
      return response;
    }
  }
  return NextResponse.redirect(new URL("/login?reason=oauth-error", url.origin));
}
