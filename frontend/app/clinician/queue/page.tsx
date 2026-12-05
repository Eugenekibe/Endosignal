"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "../../../lib/api";
import { AssessmentResult, ClinicianStatus } from "../../../lib/types";
import ClinicianGuard from "../../../components/ClinicianGuard";
import LevelBadge from "../../../components/LevelBadge";

function timeAgo(value: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function QueueContent() {
  const router = useRouter();
  const [items, setItems] = useState<AssessmentResult[]>([]);
  const [filter, setFilter] = useState<ClinicianStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    const key = sessionStorage.getItem("endosignal-clinician-key");
    if (!key) return;
    try {
      const data = await api.getQueue(key);
      setItems(data);
    } catch (err) {
      if (err instanceof Error && (err as Error & { status?: number }).status === 401) {
        sessionStorage.removeItem("endosignal-clinician-key");
        router.replace("/clinician");
      } else setError("Unable to refresh queue.");
    }
  };
  useEffect(() => { load(); const timer = window.setInterval(load, 15000); return () => window.clearInterval(timer); }, []);
  const visible = useMemo(() => items
    .filter((item) => filter === "all" || item.status === filter)
    .filter((item) => item.ref_code.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => Number(b.urgent) - Number(a.urgent) || (b.probability || 0) - (a.probability || 0) || new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
  [items, filter, search]);
  const urgentCount = items.filter((item) => item.urgent).length;
  const highCount = items.filter((item) => item.level === "high").length;
  const newToday = items.filter((item) => item.status === "new").length;

  return (
    <ClinicianGuard>
      <div className="min-h-screen bg-[#f8f5f7]">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
            <Link href="/clinician/queue" className="font-black tracking-[0.14em] text-plum">ENDOSIGNAL</Link>
            <button type="button" onClick={() => { sessionStorage.removeItem("endosignal-clinician-key"); router.replace("/clinician"); }} className="text-sm font-bold text-slate-500">Sign out</button>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-5 py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div><p className="text-sm font-bold text-plum">Triage dashboard</p><h1 className="mt-1 text-3xl font-bold text-slate-900">Assessment queue</h1></div>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search ref code" className="h-11 w-full rounded-xl border border-slate-300 bg-white px-4 md:w-64" />
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3">
            {[["Urgent", urgentCount, "text-red-700"], ["High", highCount, "text-rose-700"], ["New today", newToday, "text-plum"]].map(([label, count, color]) => (
              <div key={String(label)} className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">{label}</p><p className={`mt-1 text-3xl font-bold ${color}`}>{count}</p></div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {(["new", "reviewed", "referred", "all"] as const).map((tab) => (
              <button key={tab} type="button" onClick={() => setFilter(tab)} className={`rounded-full px-4 py-2 text-sm font-bold capitalize ${filter === tab ? "bg-plum text-white" : "border border-slate-200 bg-white text-slate-600"}`}>{tab}</button>
            ))}
          </div>
          {error && <p className="mt-4 text-sm font-semibold text-red-700">{error}</p>}
          <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[850px] text-left">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500"><tr><th className="p-4">Reference</th><th>Channel</th><th>Time</th><th>Level</th><th>Probability</th><th>Top factor</th><th>Status</th></tr></thead>
              <tbody>
                {visible.map((item) => (
                  <tr key={item.ref_code} onClick={() => router.push(`/clinician/${item.ref_code}`)} className={`cursor-pointer border-b border-slate-100 last:border-0 hover:bg-rose-50 ${item.urgent ? "bg-red-50" : ""}`}>
                    <td className="p-4 font-bold text-plum">{item.ref_code}</td>
                    <td><span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold">{item.channel === "web" ? "Web" : "USSD"}</span></td>
                    <td className="text-sm text-slate-500">{timeAgo(item.created_at)}</td>
                    <td><LevelBadge level={item.level} /></td>
                    <td className="font-bold">{item.probability === null ? "—" : `${Math.round(item.probability * 100)}%`}</td>
                    <td className="max-w-48 truncate text-sm text-slate-600">{item.top_factors[0]?.label || "Red-flag rule"}</td>
                    <td className="text-sm capitalize">{item.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </ClinicianGuard>
  );
}

export default function QueuePage() {
  return <Suspense fallback={<main className="min-h-screen p-10 text-center">Loading queue…</main>}><QueueContent /></Suspense>;
}
