import Link from "next/link";
import { ArrowUpRight, Zap } from "lucide-react";

export function MarketingNav() {
  return <header className="sticky top-0 z-40 border-b border-[#e9eae6]/80 bg-[#fafaf8]/90 backdrop-blur-xl">
    <div className="container-shell flex h-[72px] items-center justify-between">
      <Link href="/" className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#10151b] text-white"><Zap size={18} fill="currentColor" /></span>
        <span className="font-display text-[17px] font-extrabold tracking-[-.045em]">LeadClose<span className="text-emerald-600">-AI</span></span>
      </Link>
      <nav className="hidden items-center gap-8 text-[13px] font-semibold text-[#626a74] md:flex">
        <a href="#product" className="hover:text-[#111318]">Product</a><a href="#how-it-works" className="hover:text-[#111318]">How it works</a><a href="#pricing" className="hover:text-[#111318]">Pricing</a><a href="#trust" className="hover:text-[#111318]">Trust</a>
      </nav>
      <div className="flex items-center gap-2.5"><Link href="/login" className="hidden px-3 py-2 text-sm font-bold text-[#4f5864] hover:text-black sm:inline">Log in</Link><Link href="/signup" className="btn-primary !rounded-[10px] !px-4 !py-2.5">Get started <ArrowUpRight size={15}/></Link></div>
    </div>
  </header>;
}
