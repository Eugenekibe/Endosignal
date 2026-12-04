"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "../../../lib/api";
import { AssessmentResult } from "../../../lib/types";
import FactorChart from "../../../components/FactorChart";
import LanguageToggle from "../../../components/LanguageToggle";
import LevelBadge from "../../../components/LevelBadge";
import QuickExit from "../../../components/QuickExit";
import UrgentCard from "../../../components/UrgentCard";

function ResultContent() {
  const params = useParams<{ ref: string }>();
  const ref = params.ref;
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [smsEnabled, setSmsEnabled] = useState(false);
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [smsMessage, setSmsMessage] = useState("");

  useEffect(() => {
    api.getAssessment(ref).then(setResult).catch(() => setResult(null));
    api.getConfig().then((config) => setSmsEnabled(config.sms_enabled)).catch(() => setSmsEnabled(false));
  }, [ref]);

  const sendSms = async () => {
    if (!consent || !phone) return;
    try { await api.sendSms(ref, phone); setSmsMessage("SMS sent."); }
    catch { setSmsMessage("SMS unavailable right now"); }
  };
  if (!result) return <main className="min-h-screen p-10 text-center">Loading result…</main>;

  return (
    <div className="min-h-screen bg-[#fffafc]">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
        <a href="/" className="font-black tracking-[0.14em] text-plum">ENDOSIGNAL</a>
        <LanguageToggle />
      </header>
      <main className="mx-auto max-w-5xl px-5 pb-28">
        {result.urgent ? (
          <UrgentCard reasons={result.urgent_reasons} advice={result.advice} />
        ) : (
          <div className="grid gap-6 md:grid-cols-[.8fr_1.2fr]">
            <section className="rounded-3xl border border-rose-100 bg-white p-6 text-center shadow-sm">
              <LevelBadge level={result.level} />
              <div className="mx-auto mt-6 flex h-44 w-44 items-center justify-center rounded-full border-[14px] border-rose-200 bg-rose-50">
                <div><div className="text-4xl font-bold text-plum">{Math.round((result.probability || 0) * 100)}%</div><div className="text-sm text-slate-500">estimated likelihood</div></div>
              </div>
            </section>
            <section className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-[#442836]">What influenced this result</h2>
              <FactorChart factors={result.top_factors} />
            </section>
          </div>
        )}
        {!result.urgent && <p className="mt-6 rounded-2xl bg-white p-5 text-lg leading-7 text-slate-700">{result.advice}</p>}
        <section className="mt-6 rounded-3xl bg-plum p-6 text-center text-white">
          <p className="text-sm font-semibold opacity-80">Your reference code</p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <strong className="text-4xl tracking-[0.12em]">{result.ref_code}</strong>
            <button type="button" onClick={() => navigator.clipboard.writeText(result.ref_code)} className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold">Copy</button>
          </div>
          <p className="mt-3 text-sm">Show this code to your clinician.</p>
        </section>
        {smsEnabled && (
          <section className="mt-6 rounded-2xl border border-rose-100 bg-white p-5">
            <h2 className="font-bold text-[#442836]">Send this code to my phone</h2>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+254…" className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3" />
              <button type="button" onClick={sendSms} disabled={!consent || !phone} className="rounded-xl bg-plum px-5 py-3 font-bold text-white disabled:opacity-50">Send SMS</button>
            </div>
            <label className="mt-3 flex gap-2 text-sm text-slate-600"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />I consent to receive this reference code by SMS.</label>
            {smsMessage && <p className="mt-3 text-sm font-semibold">{smsMessage}</p>}
          </section>
        )}
        <div className="mt-6 flex justify-center"><button type="button" onClick={() => window.open(api.reportUrl(result.ref_code), "_blank", "noopener,noreferrer")} className="rounded-full border-2 border-plum px-6 py-3 font-bold text-plum">Download report</button></div>
        <p className="mt-10 text-center text-sm text-slate-500">Decision support only. Not a diagnosis.</p>
      </main>
      <QuickExit />
    </div>
  );
}

export default function ResultPage() {
  return <Suspense fallback={<main className="min-h-screen p-10 text-center">Loading result…</main>}><ResultContent /></Suspense>;
}
