"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";
import { bundledQuestions } from "../../lib/questions";
import { AssessmentRequest, ModelAnswers, Question, RedFlags } from "../../lib/types";
import LanguageToggle from "../../components/LanguageToggle";
import ProgressBar from "../../components/ProgressBar";
import QuestionStep from "../../components/QuestionStep";
import QuickExit from "../../components/QuickExit";

const sectionNames: Record<string, string> = { about: "About you", pain: "Your pain", body: "Your body", life: "Your life", urgent: "Urgent check" };
const sections = ["about", "pain", "body", "life", "urgent"] as const;

export default function CheckPage() {
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>(bundledQuestions);
  const [sectionIndex, setSectionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | boolean>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { api.getQuestions().then(setQuestions).catch(() => setQuestions(bundledQuestions)); }, []);
  const section = sections[sectionIndex];
  const currentQuestions = useMemo(() => questions.filter((item) => item.section === section), [questions, section]);

  const setValue = (key: string, value: number | boolean) => setAnswers((old) => ({ ...old, [key]: value }));
  const isValid = (question: Question) => {
    const value = answers[question.key];
    if (question.type === "yesno") return typeof value === "boolean";
    if (typeof value !== "number" || Number.isNaN(value)) return false;
    return value >= question.min && value <= question.max;
  };
  const next = () => {
    if (!currentQuestions.every(isValid)) {
      setError("Please answer every question in this section.");
      return;
    }
    setError("");
    setSectionIndex((old) => old + 1);
  };
  const submit = async () => {
    if (!questions.every(isValid)) {
      setError("Please answer every required question.");
      return;
    }
    setLoading(true);
    setError("");
    const modelKeys: (keyof ModelAnswers)[] = ["age", "chronic_pain_level", "irregular_periods", "infertility", "hormone_abnormality", "disabling_period_pain", "pelvic_pain_between_periods", "heavy_bleeding", "pain_during_sex", "pain_passing_urine_or_stool", "bloating_or_nausea", "family_history", "days_missed_per_month"];
    const redKeys: (keyof RedFlags)[] = ["sudden_severe_pain", "missed_period_with_pain", "fever_with_pelvic_pain", "heavy_bleeding_with_dizziness"];
    const model = {} as ModelAnswers;
    modelKeys.forEach((key) => {
      const value = answers[key];
      (model as unknown as Record<string, number>)[key] = typeof value === "boolean" ? (value ? 1 : 0) : (value as number);
    });
    const red = {} as RedFlags;
    redKeys.forEach((key) => { red[key] = answers[key] === true; });
    const body: AssessmentRequest = { channel: "web", answers: model, red_flags: red };
    try {
      const result = await api.createAssessment(body);
      router.push(`/result/${result.ref_code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to complete the check.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fffafc]">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-5">
        <button type="button" onClick={() => router.push("/")} className="font-black tracking-[0.14em] text-plum">ENDOSIGNAL</button>
        <LanguageToggle />
      </header>
      <main className="mx-auto max-w-3xl px-5 pb-28 pt-3">
        <ProgressBar current={sectionIndex} total={sections.length} />
        <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
          <span>Section {sectionIndex + 1} of {sections.length}</span>
          <span>{sectionNames[section]}</span>
        </div>
        <section className="mt-8 rounded-3xl border border-rose-100 bg-white p-5 shadow-sm sm:p-8">
          {section === "urgent" && <p className="mb-6 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">Please answer these carefully. Some answers may indicate that you should seek urgent care.</p>}
          <div className="space-y-8">
            {currentQuestions.map((question) => (
              <QuestionStep key={question.key} question={question} value={answers[question.key]} onChange={(value) => setValue(question.key, value)} />
            ))}
          </div>
          {error && <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
        </section>
        <div className="mt-5 flex justify-between gap-3">
          <button type="button" disabled={sectionIndex === 0} onClick={() => setSectionIndex((old) => old - 1)} className="rounded-full border border-rose-200 px-6 py-3 font-bold text-plum disabled:opacity-40">Back</button>
          {sectionIndex < sections.length - 1
            ? <button type="button" onClick={next} className="rounded-full bg-plum px-8 py-3 font-bold text-white">Next</button>
            : <button type="button" disabled={loading} onClick={submit} className="rounded-full bg-plum px-8 py-3 font-bold text-white disabled:opacity-60">{loading ? "Creating summary…" : "See my result"}</button>}
        </div>
      </main>
      <QuickExit />
    </div>
  );
}
