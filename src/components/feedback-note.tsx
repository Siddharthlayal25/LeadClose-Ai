import Link from "next/link";
import { MessageSquareText, ShieldCheck } from "lucide-react";

export function FeedbackNote() {
  return <div className="rounded-2xl border border-[#e5e7e2] bg-white p-5">
    <div className="flex items-start gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f1f4ff] text-indigo-600"><MessageSquareText size={18}/></div><div className="min-w-0"><h3 className="font-display text-[15px] font-extrabold">How did you like the sign-up and login experience?</h3><p className="mt-1 text-[13px] leading-5 text-[#747c86]">Tell us what felt clear, confusing, or worth improving. We publish no made-up reviews or user counts.</p><Link href="/login?next=%2Fdashboard%2Ffeedback" className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-extrabold text-emerald-700 hover:text-emerald-800">Share genuine feedback <ShieldCheck size={13}/></Link></div></div>
  </div>;
}
