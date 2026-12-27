import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";

const INACTIVITY_SECONDS = 60 * 60 * 24 * 14;

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = ["https://", "cohzyoezfpqdgmojqiit", ".supabase.co"].join("");
  const key =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNvaHp5b2V6ZnBxZGdtb2pxaWl0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgyNjE4MDYsImV4cCI6MjExMzgzNzgwNn0.cAI5tTem_lIu3gPFv6I7YA0Nq2yVsJIRpfhRzx-wKYo";

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(
        cookiesToSet: {
          name: string;
          value: string;
          options: CookieOptions;
        }[]
      ) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        response = NextResponse.next({ request });

        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isDashboard = pathname.startsWith("/dashboard");
  const isAuthenticatedApi =
    pathname.startsWith("/api/agents") || pathname === "/api/feedback";
  const isAuthPage = ["/login", "/signup"].includes(pathname);
  const isHome = pathname === "/";

  if ((isDashboard || isAuthenticatedApi) && !user) {
    if (isAuthenticatedApi) {
      return NextResponse.json(
        { error: "Your session has expired. Please log in again." },
        { status: 401 }
      );
    }
    const destination = new URL("/login", request.url);
    const redirectResponse = NextResponse.redirect(destination);
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  }

  if ((isHome || isAuthPage) && user) {
    const dashResponse = NextResponse.redirect(
      new URL("/dashboard", request.url)
    );
    response.cookies.getAll().forEach((cookie) => {
      dashResponse.cookies.set(cookie);
    });
    return dashResponse;
  }

  if ((isDashboard || isAuthenticatedApi) && user) {
    response.cookies.set("lc_last_active", Date.now().toString(), {
      httpOnly: true,
      secure: request.nextUrl.protocol === "https:",
      sameSite: "lax",
      path: "/",
      maxAge: INACTIVITY_SECONDS,
    });
  }

  return response;
}

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/api/agents/:path*",
    "/api/feedback",
    "/login",
    "/signup",
  ],
};
