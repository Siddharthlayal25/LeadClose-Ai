import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export async function requireUser() {
  const cookieStore = await cookies();
  const activity = cookieStore.get("lc_last_active")?.value;
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user || !activity) redirect("/login?reason=expired");
  return { user, supabase };
}

export async function getWorkspaceId(userId: string, supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data } = await supabase.from("workspaces").select("id").eq("owner_id", userId).maybeSingle();
  return data?.id ?? null;
}
