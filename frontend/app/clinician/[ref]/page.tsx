"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api } from "../../../lib/api";
import { AssessmentResult, ClinicianStatus } from "../../../lib/types";
import ClinicianGuard from "../../../components/ClinicianGuard";
import FactorChart from "../../../components/FactorChart";
import LevelBadge from "../../../components/LevelBadge";

const answerLabels: Record<string, string> = {
  age: "Age", chronic_pain_level: "Usual pain level", irregular_periods: "Irregular periods", infertility: "Difficulty becoming pregnant",
  hormone_abnormality: "Hormone abnormality", disabling_period_pain: "Disabling period pain", pelvic_pain_between_periods: "Pelvic pain between periods",
  heavy_bleeding: "Heavy bleeding", pain_during_sex: "Pain during sex", pain_passing_urine_or_stool: "Pain passing urine or stool",
  bloating_or_nausea: "Bloating or nausea", family_history: "Family history", days_missed_per_month: "Usual days missed per month",
};
const redLabels: Record<string, string> = {
  sudden_severe_pain: "Sudden severe pain", missed_period_with_pain: "Missed period with pain", fever_with_pelvic_pain: "Fever with pelvic pain", heavy_bleeding_with_dizziness: "Heavy bleeding with dizziness",
};

function CaseContent() {
  const params = useParams<{ ref: string }>();
  const router = useRouter();
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const key = sessionStorage.getItem("endosignal-clinician-key");
    if (!key) return;
    api.getAssessment(params.ref).catch(() => null).then((item) => setResult(item));
  }, [params.ref]);

  const updateStatus = async (status: ClinicianStatus) => {
    const key = sessionStorage.getItem("endosignal-clinician-key");
    if (!key) return;
    try {
      const updated = await api.updateStatus(params.ref, status, key);
      setResult(updated);
    } catch (err) {
      if (err instanceof Error && (err as Error & { status?: number }).status === 401) {
        sessionStorage.removeItem("endosignal-clinician-key");
        router.replace("/clinician");
      } else setError("Unable to update status.");
    }
  };
  if (!result) return <ClinicianGuard><main className="p-10 text-center">Loading case…</main></ClinicianGuard>;

  return (
    <ClinicianGuard>
      <div className="min-h-screen bg-[#f8f5f7]">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
            <Link href="/clinician/queue" className="font-black tracking-[0.14em] text-plum">ENDOSIGNAL</Link>
            <Link href="/clinician/queue" className="text-sm font-bold text-slate-600">← Back to queue</Link>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-5 py-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div><p className="text-sm text-slate-500">{result.channel === "web" ? "Web submission" : "USSD submission"} · {new Date(result.created_at).toLocaleString()}</p><h1 className="mt-1 text-3xl font-bold text-slate-900">{result.ref_code}</h1></div>
            <div className="flex gap-2"><button type="button" onClick={() => updateStatus("reviewed")} className="rounded-full border border-plum px-5 py-3 font-bold text-plum">Mark reviewed</button><button type="button" onClick={() => updateStatus("referred")} className="rounded-full bg-plum px-5 py-3 font-bold text-white">Mark referred</button></div>
          </div>
          {error && <p className="mt-4 text-sm font-semibold text-red-700">{error}</p>}
          <div className="mt-6 grid gap-5 lg:grid-cols-[.7fr_1.3fr]">
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <LevelBadge level={result.level} />
              <p className="mt-5 text-sm font-bold text-slate-500">Probability</p>
              <p className="text-5xl font-bold text-plum">{result.probability === null ? "—" : `${Math.round(result.probability * 100)}%`}</p>
              <p className="mt-4 text-sm text-slate-600">Status: <strong className="capitalize">{result.status}</strong></p>
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-bold text-slate-900">Influencing factors</h2><FactorChart factors={result.top_factors} /></section>
          </div>
          {result.urgent && <section className="mt-5 rounded-2xl border-2 border-red-300 bg-red-50 p-5"><h2 className="font-bold text-red-900">Urgent red flags</h2><ul className="mt-3 list-disc pl-5 text-red-800">{result.urgent_reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul></section>}
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-bold text-slate-900">Clinician suggestions</h2><div className="mt-4 space-y-3">{result.clinician_suggestions.map((suggestion) => <label key={suggestion} className="flex gap-3 text-sm text-slate-700"><input type="checkbox" />{suggestion}</label>)}</div></section>
            <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-bold text-slate-900">Red flags</h2><div className="mt-4 space-y-2">{Object.entries(result.red_flags).map(([key, value]) => <div key={key} className="flex justify-between gap-4 text-sm"><span>{redLabels[key]}</span><strong className={value ? "text-red-700" : "text-slate-400"}>{value ? "Yes" : "No"}</strong></div>)}</div></section>
          </div>
          <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white"><h2 className="p-6 pb-3 font-bold text-slate-900">Full answers</h2><table className="w-full text-left"><tbody>{Object.entries(result.answers).map(([key, value]) => <tr key={key} className="border-t border-slate-100"><td className="p-4 text-sm text-slate-600">{answerLabels[key] || key}</td><td className="p-4 font-bold text-slate-900">{typeof value === "number" && key !== "age" && key !== "days_missed_per_month" && key !== "chronic_pain_level" ? (value === 1 ? "Yes" : "No") : String(value)}</td></tr>)}</tbody></table></section>
          <button type="button" onClick={() => window.open(api.reportUrl(result.ref_code), "_blank", "noopener,noreferrer")} className="mt-5 rounded-full border-2 border-plum px-6 py-3 font-bold text-plum">Download PDF</button>
        </main>
      </div>
    </ClinicianGuard>
  );
}

export default function CasePage() {
  return <Suspense fallback={<main className="min-h-screen p-10 text-center">Loading case…</main>}><CaseContent /></Suspense>;
}
