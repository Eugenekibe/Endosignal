"use client";

import { Question } from "../lib/types";
import { useLanguage } from "../app/providers";

type Props = { question: Question; value: number | boolean | undefined; onChange: (value: number | boolean) => void };

export default function QuestionStep({ question, value, onChange }: Props) {
  const { language } = useLanguage();
  const text = language === "sw" ? question.text_sw : question.text_en;
  if (question.type === "yesno") {
    const selected = typeof value === "boolean" ? value : value === 1;
    return (
      <div>
        <h2 className="mb-7 text-2xl font-bold text-[#442836] sm:text-3xl">{text}</h2>
        <div className="grid grid-cols-2 gap-4">
          {[false, true].map((choice) => (
            <button key={String(choice)} type="button" onClick={() => onChange(choice)} className={`h-28 rounded-2xl border-2 text-xl font-bold transition ${selected === choice ? "border-plum bg-rose-100 text-plum" : "border-slate-200 bg-white text-slate-700"}`}>
              {choice ? "Yes" : "No"}
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (question.type === "scale") {
    const numeric = typeof value === "number" ? value : 0;
    return (
      <div>
        <h2 className="mb-7 text-2xl font-bold text-[#442836] sm:text-3xl">{text}</h2>
        <div className="rounded-2xl border border-rose-100 bg-white p-5">
          <div className="mb-4 text-center text-5xl font-bold text-plum">{numeric}</div>
          <input aria-label={text} type="range" min={question.min} max={question.max} value={numeric} onChange={(event) => onChange(Number(event.target.value))} className="w-full accent-[#783c55]" />
          <div className="mt-3 flex justify-between text-sm font-semibold text-slate-500"><span>No pain</span><span>Worst pain</span></div>
        </div>
      </div>
    );
  }
  return (
    <div>
      <h2 className="mb-7 text-2xl font-bold text-[#442836] sm:text-3xl">{text}</h2>
      <input
        aria-label={text}
        type="number"
        min={question.min}
        max={question.max}
        value={typeof value === "number" ? value : ""}
        onChange={(event) => onChange(event.target.value === "" ? NaN : Number(event.target.value))}
        className="h-20 w-full rounded-2xl border-2 border-rose-200 px-5 text-3xl font-bold outline-none focus:border-plum"
      />
      <p className="mt-3 text-sm text-slate-500">Allowed range: {question.min} to {question.max}</p>
    </div>
  );
}
