import Link from "next/link";
import { ArrowLeft, Bot, UserRound } from "lucide-react";
import { notFound } from "next/navigation";
import { requireUser, getWorkspaceId } from "@/lib/auth";

type MessageRow = { id: string; role: string; content: string; created_at: string };
export default async function ConversationDetailPage({ params }: { params: Promise<{ conversationId: string }> }) {
  const { conversationId } = await params;
  const { user, supabase } = await requireUser();
  const workspaceId = await getWorkspaceId(user.id, supabase);
  if (!workspaceId) notFound();
  const { data: agents } = await supabase.from("agents").select("id,name").eq("workspace_id", workspaceId);
  const agentIds = (agents || []).map((agent) => agent.id);
  if (!agentIds.length) notFound();
  const { data: conversation } = await supabase.from("conversations").select("id,agent_id,visitor_name,visitor_email,lead_temperature,created_at").eq("id", conversationId).in("agent_id", agentIds).maybeSingle();
  if (!conversation) notFound();
  const { data: messages } = await supabase.from("messages").select("id,role,content,created_at").eq("conversation_id", conversationId).order("created_at", { ascending: true }).limit(200);
  const rows = (messages || []) as MessageRow[];
  const agentName = (agents || []).find((agent) => agent.id === conversation.agent_id)?.name || "AI agent";
  return <div>
    <Link href="/dashboard/conversations" className="mb-5 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#8a929b] hover:text-black"><ArrowLeft size={13}/> Back to conversations</Link>
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><div className="text-[10px] font-bold uppercase tracking-[.12em] text-emerald-700">CONVERSATION TRANSCRIPT</div><h1 className="font-display mt-2 text-[28px] font-extrabold tracking-[-.06em]">{conversation.visitor_name || "Website visitor"}</h1><p className="mt-1 text-[12px] text-[#858e97]">{conversation.visitor_email || "No email shared"} · {agentName}</p></div><span className="w-fit rounded-full bg-[#f0f6f2] px-3 py-1.5 text-[10px] font-extrabold capitalize text-emerald-800">{conversation.lead_temperature} intent</span></div>
    <section className="mt-7 max-w-[820px] space-y-4 rounded-2xl border border-[#e8eae5] bg-white p-5 sm:p-7">{rows.map((message) => <div key={message.id} className={`flex items-end gap-2.5 ${message.role === "user" ? "justify-end" : "justify-start"}`}>{message.role !== "user" && <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><Bot size={16}/></span>}<div className={`max-w-[85%] rounded-2xl px-4 py-3 text-[12px] leading-6 ${message.role === "user" ? "rounded-br-md bg-[#141a22] text-white" : "rounded-bl-md border border-[#e9ece8] bg-[#fbfcfa] text-[#515b66]"}`}><div className="mb-1 text-[9px] font-extrabold uppercase tracking-[.08em] opacity-60">{message.role === "user" ? "Visitor" : "Assistant"}</div>{message.content}</div>{message.role === "user" && <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f2f3f1] text-[#68727c]"><UserRound size={16}/></span>}</div>)}{!rows.length && <p className="py-8 text-center text-[12px] text-[#8d969f]">No messages stored for this conversation.</p>}</section>
  </div>;
}
