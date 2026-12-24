"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Code2 } from "lucide-react";

export function AgentShareTools({ agentId }: { agentId: string }) {
  const [copied,setCopied]=useState<"link"|"embed"|null>(null);
  const link = typeof window === "undefined" ? `/agent/${agentId}` : `${window.location.origin}/agent/${agentId}`;
  const embed = `<iframe src="${link}" title="Business assistant" width="100%" height="680" style="border:0;border-radius:16px;overflow:hidden" loading="lazy"></iframe>`;
  async function copy(kind:"link"|"embed") { try { await navigator.clipboard.writeText(kind==="link"?link:embed);setCopied(kind);window.setTimeout(()=>setCopied(null),1800); } catch { setCopied(null); } }
  return <div className="flex flex-wrap items-center gap-2"><button type="button" onClick={()=>copy("link")} className="btn-secondary !px-3 !py-2"><Copy size={13}/>{copied==="link"?<><Check size={13}/> Copied</>:"Copy link"}</button><button type="button" onClick={()=>copy("embed")} className="btn-secondary !px-3 !py-2"><Code2 size={13}/>{copied==="embed"?<><Check size={13}/> Copied</>:"Copy embed"}</button><a href={`/agent/${agentId}`} target="_blank" rel="noreferrer" className="btn-secondary !px-3 !py-2"><ExternalLink size={13}/> Preview</a></div>;
}
