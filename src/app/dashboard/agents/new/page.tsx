import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CreateAgentForm } from "@/components/create-agent-form";
export default function NewAgentPage(){return <div><Link href="/dashboard/agents" className="mb-5 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#8a929b] hover:text-black"><ArrowLeft size={13}/> Back to agents</Link><div className="mb-6"><div className="text-[10px] font-bold uppercase tracking-[.14em] text-emerald-700">AGENT BUILDER</div><h1 className="font-display mt-2 text-[30px] font-extrabold tracking-[-.06em]">Create an AI agent</h1><p className="mt-1 text-[12px] text-[#858e97]">Give your assistant accurate business knowledge before publishing.</p></div><CreateAgentForm/></div>}
