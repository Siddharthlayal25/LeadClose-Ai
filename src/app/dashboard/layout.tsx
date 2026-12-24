import { requireUser } from "@/lib/auth";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, supabase } = await requireUser();
  const { data: workspace } = await supabase.from("workspaces").select("name").eq("owner_id", user.id).maybeSingle();
  const name = typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : (workspace?.name || "My workspace");
  return <DashboardShell email={user.email || ""} name={name}>{children}</DashboardShell>;
}
