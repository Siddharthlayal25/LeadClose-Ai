"use client";

import { Download } from "lucide-react";

type Row = { name: string; email: string; status: string; offer_snippet: string | null; created_at: string };
export function CsvExport({ rows }: { rows: Row[] }) {
  function download() {
    const headers = ["Name","Email","Status","Offer","Created at"];
    const escape = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const csv = [headers.map(escape).join(","), ...rows.map((r)=>[r.name,r.email,r.status,r.offer_snippet,r.created_at].map(escape).join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "leadclose-ai-leads.csv"; a.click(); URL.revokeObjectURL(url);
  }
  return <button onClick={download} disabled={!rows.length} className="btn-secondary !py-2.5"><Download size={15}/> Export CSV</button>;
}
