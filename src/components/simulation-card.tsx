"use client";

import { useEffect, useState } from "react";
import { Check, Circle, MessageSquare, Sparkles } from "lucide-react";

const scenes = [
  { q: "How much does your growth package cost?", a: "Our packages are tailored to your goals. Are you looking for more qualified enquiries or online sales?", name: "Aarav Mehta", email: "aarav@example.com" },
  { q: "Can you help a new dental clinic?", a: "Absolutely. We can explain the services listed by the clinic and help you request a consultation.", name: "Priya Sharma", email: "priya@example.com" },
  { q: "Do you offer a free product demo?", a: "I can help you understand the product and collect your details so the team can follow up.", name: "Rohan Verma", email: "rohan@example.com" }
];

export function SimulationCard() {
  const [scene, setScene] = useState(0);
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setStage((old) => { if (old >= 3) { setScene((s) => (s + 1) % scenes.length); return 0; } return old + 1; });
    }, 1900);
    return () => window.clearInterval(timer);
  }, []);
  const current = scenes[scene];
  return <div className="glass-card float-soft relative mx-auto w-full max-w-[470px] overflow-hidden rounded-[24px] p-4 sm:p-5">
    <div className="mb-4 flex items-center justify-between border-b border-[#eef0ec] pb-3"><div className="flex items-center gap-2.5"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf7f1] text-emerald-700"><Sparkles size={18}/></div><div><div className="text-[13px] font-extrabold">Sales assistant</div><div className="mt-0.5 flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700"><span className="pulse-dot h-1.5 w-1.5 rounded-full bg-emerald-500"/> Live conversation demo</div></div></div><span className="rounded-full bg-[#f4f6f3] px-2.5 py-1 text-[10px] font-bold text-[#6d7580]">PREVIEW</span></div>
    <div className="space-y-3"><div className="flex justify-end"><div className="max-w-[85%] rounded-2xl rounded-br-md bg-[#171c23] px-3.5 py-3 text-[12px] leading-5 text-white">{current.q}</div></div><div className="flex items-end gap-2"><div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><Sparkles size={14}/></div><div className="max-w-[88%] rounded-2xl rounded-bl-md border border-[#e9ece8] bg-white px-3.5 py-3 text-[12px] leading-5 text-[#4d5661]">{stage >= 1 ? current.a : <span className="flex items-center gap-1 py-1"><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400"/><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:120ms]"/><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:240ms]"/></span>}</div></div></div>
    <div className={`mt-4 rounded-xl border p-3 transition-all duration-500 ${stage >= 2 ? "border-emerald-200 bg-emerald-50/80 opacity-100" : "border-[#edf0ed] bg-[#fafbf9] opacity-60"}`}><div className="mb-2 flex items-center justify-between"><div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[.08em] text-emerald-800"><Check size={12}/> Lead captured</div><span className="text-[9px] font-bold text-emerald-700">{stage >= 2 ? "JUST NOW" : "WAITING"}</span></div><div className="grid grid-cols-2 gap-2"><div className="rounded-lg bg-white/80 px-2.5 py-2"><div className="text-[9px] text-[#858c94]">Name</div><div className="mt-0.5 truncate text-[11px] font-bold">{stage >= 2 ? current.name : "Waiting..."}</div></div><div className="rounded-lg bg-white/80 px-2.5 py-2"><div className="text-[9px] text-[#858c94]">Email</div><div className="mt-0.5 truncate text-[11px] font-bold">{stage >= 2 ? current.email : "Waiting..."}</div></div></div></div>
    <div className="mt-4 flex items-center justify-between text-[10px] text-[#8b929a]"><span className="flex items-center gap-1.5"><Circle size={7} fill="#14a36e" className="text-emerald-500"/> Demo animation · sample data</span><span className="flex items-center gap-1"><MessageSquare size={11}/> AI chat preview</span></div>
  </div>;
}
