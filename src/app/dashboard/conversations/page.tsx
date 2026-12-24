import Link from "next/link";
import { ArrowUpRight, MessageSquare } from "lucide-react";
import { requireUser, getWorkspaceId } from "@/lib/auth";

type ConversationRow = { id: string; agent_id: string; visitor_name: string | null; visitor_email: string | null; lead_temperature: string; created_at: string };
type AgentRow = { id: string; name: string };

export default async function ConversationsPage() {
  const { user, supabase } = await requireUser();
  const workspaceId = await getWorkspaceId(user.id, supabase);
  const { data: agents } = workspaceId
    ? await supabase.from("agents").select("id,name").eq("workspace_id", workspaceId)
    : { data: [] as AgentRow[] };
  const agentIds = (agents || []).map((agent) => agent.id);
  const { data } = agentIds.length
    ? await supabase.from("conversations").select("id,agent_id,visitor_name,visitor_email,lead_temperature,created_at").in("agent_id", agentIds).order("created_at", { ascending: false }).limit(100)
    : { data: [] as ConversationRow[] };
  const agentNames = new Map((agents || []).map((agent) => [agent.id, agent.name]));
  const rows = (data || []) as ConversationRow[];
  return <div>
    <h1 className="font-display text-[30px] font-extrabold tracking-[-.06em]">Conversations</h1>
    <p className="mt-1 text-[12px] text-[#858e97]">Every saved customer conversation, organized by agent.</p>
    <div className="mt-7 overflow-hidden rounded-2xl border border-[#e8eae5] bg-white">
      <div className="grid grid-cols-[1.2fr_1fr_.7fr_.7fr] gap-3 border-b border-[#edf0ec] bg-[#fafbf9] px-5 py-3 text-[9px] font-extrabold uppercase tracking-[.1em] text-[#9ba2a8]"><span>Visitor</span><span>Agent</span><span>Intent</span><span>Started</span></div>
      {rows.length ? rows.map((row) => <div key={row.id} className="grid grid-cols-[1.2fr_1fr_.7fr_.7fr] items-center gap-3 border-b border-[#f0f2ef] px-5 py-4 text-[11px]"><div className="min-w-0"><Link href={`/dashboard/conversations/${row.id}`} className="truncate font-extrabold hover:text-emerald-700">{row.visitor_name || "Website visitor"} <ArrowUpRight size={11} className="inline"/></Link><div className="truncate text-[10px] text-[#969ea5]">{row.visitor_email || "Contact not shared"}</div></div><div className="truncate text-[#68727c]">{agentNames.get(row.agent_id) || "Agent"}</div><div><span className="rounded-full bg-[#f4f6f3] px-2 py-1 text-[9px] font-bold capitalize">{row.lead_temperature}</span></div><div className="text-[#929aa2]">{new Date(row.created_at).toLocaleDateString("en-IN")}</div></div>) : <div className="px-5 py-16 text-center"><MessageSquare className="mx-auto text-[#b2bab2]" size={27}/><div className="mt-3 text-[13px] font-extrabold">No conversations yet</div><p className="mt-1 text-[11px] text-[#9199a1]">Once visitors chat with a published agent, conversations will appear here.</p></div>}
    </div>
  </div>;
}
