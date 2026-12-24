import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, Zap } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import { ChatWidget } from "@/components/chat-widget";

export default async function PublicAgentPage({ params }: { params: Promise<{ agentId: string }> }) {
  const { agentId } = await params;
  try {
    const admin = createAdminClient();
    const { data: agent } = await admin.from("agents").select("id,name,description,greeting,is_published").eq("id", agentId).eq("is_published", true).maybeSingle();
    if (!agent) notFound();
    return <main className="min-h-screen bg-[#fafaf8] px-4 py-5 sm:px-6"><div className="mx-auto flex min-h-[calc(100vh-40px)] max-w-[1050px] flex-col"><header className="mb-6 flex items-center justify-between"><Link href="/" className="flex items-center gap-2 text-[14px] font-extrabold"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#111820] text-white"><Zap size={15}/></span>LeadClose-AI</Link><span className="rounded-full border border-[#e2e8e2] bg-white px-3 py-1.5 text-[10px] font-bold text-[#728078]">Business assistant</span></header><div className="grid flex-1 items-center gap-8 lg:grid-cols-[.85fr_1.15fr]"><section className="mx-auto max-w-[390px] lg:mx-0"><span className="eyebrow">HERE TO HELP</span><h1 className="font-display mt-5 text-[38px] font-extrabold leading-[1.05] tracking-[-.06em]">A better answer starts with a <span className="gradient-text">conversation.</span></h1><p className="mt-4 text-[13px] leading-6 text-[#7a838d]">{agent.description||`Chat with ${agent.name} to get answers about this business.`} This assistant uses information supplied by the business owner.</p><div className="mt-7 flex items-center gap-2 text-[11px] text-[#8b949c]"><ArrowUpRight size={14} className="text-emerald-700"/> No account required to ask a question</div></section><ChatWidget agentId={agent.id} agentName={agent.name} greeting={agent.greeting}/></div><footer className="py-5 text-center text-[10px] text-[#9ba2a8]">Powered by LeadClose-AI</footer></div></main>;
  } catch { return notFound(); }
}
