"use client";

import Link from "next/link";
import LanguageToggle from "../components/LanguageToggle";
import QuickExit from "../components/QuickExit";

export default function Home() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_#fde7ee_0,_#fffafc_38%,_#ffffff_75%)]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
        <Link href="/" className="text-lg font-black tracking-[0.16em] text-plum">ENDOSIGNAL</Link>
        <LanguageToggle />
      </header>
      <main className="mx-auto grid min-h-[calc(100vh-92px)] max-w-6xl items-center gap-10 px-5 pb-24 md:grid-cols-[1.15fr_.85fr] md:px-8">
        <div>
          <div className="mb-5 inline-flex rounded-full bg-rose-100 px-4 py-2 text-sm font-bold text-plum">Private, 3-minute symptom check</div>
          <h1 className="max-w-2xl text-4xl font-bold leading-tight text-[#442836] sm:text-5xl md:text-6xl">
            Period pain that stops your life is not normal.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            Answer a few questions to create a clear summary for you and your clinician. It can help flag possible concern earlier.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/check" className="rounded-full bg-plum px-8 py-4 text-center text-lg font-bold text-white shadow-lg shadow-plum/20">Start check</Link>
            <Link href="/clinician" className="rounded-full border border-rose-200 bg-white px-8 py-4 text-center text-lg font-bold text-plum">For clinicians</Link>
          </div>
          <p className="mt-6 text-sm text-slate-500">No name needed. Your answers are used for decision support, not diagnosis.</p>
        </div>
        <div className="rounded-[2rem] border border-rose-100 bg-white/80 p-8 shadow-xl shadow-rose-100/50">
          {["3 minutes", "Clear summary", "Clinician-ready reference"].map((item, index) => (
            <div key={item} className="flex items-center gap-4 border-b border-rose-100 pb-5 mb-5 last:border-0 last:pb-0 last:mb-0">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 font-bold text-plum">0{index + 1}</span>
              <span className="text-lg font-semibold">{item}</span>
            </div>
          ))}
        </div>
      </main>
      <QuickExit />
    </div>
  );
}
