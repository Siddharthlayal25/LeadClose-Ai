import { Activity, Bot, MessageSquare, Users } from "lucide-react";
import { requireUser, getWorkspaceId } from "@/lib/auth";
export default async function AnalyticsPage() {
  const { user, supabase } = await requireUser();
  const workspaceId = await getWorkspaceId(user.id, supabase);
  const { data: agents } = workspaceId ? await supabase.from("agents").select("id").eq("workspace_id", workspaceId) : { data: [] as { id: string }[] };
  const ids = (agents || []).map((agent) => agent.id);
  const [{ count: agentCount }, { count: leadCount }, { count: conversationCount }] = await Promise.all([
    workspaceId ? supabase.from("agents").select("id", { count: "exact", head: true }).eq("workspace_id", workspaceId) : Promise.resolve({ count: 0 }),
    workspaceId ? supabase.from("leads").select("id", { count: "exact", head: true }).eq("workspace_id", workspaceId) : Promise.resolve({ count: 0 }),
    ids.length ? supabase.from("conversations").select("id", { count: "exact", head: true }).in("agent_id", ids) : Promise.resolve({ count: 0 })
  ]);
  const stats = [{ name: "Agents", value: agentCount || 0, icon: Bot }, { name: "Conversations", value: conversationCount || 0, icon: MessageSquare }, { name: "Leads", value: leadCount || 0, icon: Users }];
  return <div><h1 className="font-display text-[30px] font-extrabold tracking-[-.06em]">Analytics</h1><p className="mt-1 text-[12px] text-[#858e97]">Your actual workspace activity—no estimated or fabricated numbers.</p><div className="mt-7 grid gap-3 md:grid-cols-3">{stats.map((s) => { const Icon = s.icon; return <div key={s.name} className="rounded-2xl border border-[#e8eae5] bg-white p-5"><Icon size={18} className="text-emerald-700"/><div className="stat-number mt-4 text-[34px] font-extrabold">{s.value}</div><div className="text-[11px] font-bold text-[#858e97]">{s.name}</div></div>; })}</div><div className="mt-5 rounded-2xl border border-[#e8eae5] bg-white p-6"><div className="flex items-center gap-2"><Activity size={17} className="text-indigo-600"/><h2 className="text-[13px] font-extrabold">Activity summary</h2></div><p className="mt-3 max-w-[650px] text-[12px] leading-6 text-[#7f8992]">This first release reports total records from your workspace database. Time-series charts, conversion percentages, response-time metrics, and date filters should be added after enough real usage data is available. We will not fill empty charts with made-up data.</p></div></div>;
}
