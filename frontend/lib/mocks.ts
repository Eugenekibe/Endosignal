import { AssessmentResult, Question } from "./types";
import { bundledQuestions } from "./questions";

const lowAnswers = { age: 31, chronic_pain_level: 3, irregular_periods: 0, infertility: 0, hormone_abnormality: 0, disabling_period_pain: 0, pelvic_pain_between_periods: 0, heavy_bleeding: 0, pain_during_sex: 0, pain_passing_urine_or_stool: 0, bloating_or_nausea: 1, family_history: 0, days_missed_per_month: 1 };
const highAnswers = { age: 28, chronic_pain_level: 8, irregular_periods: 1, infertility: 0, hormone_abnormality: 1, disabling_period_pain: 1, pelvic_pain_between_periods: 1, heavy_bleeding: 1, pain_during_sex: 1, pain_passing_urine_or_stool: 0, bloating_or_nausea: 1, family_history: 1, days_missed_per_month: 5 };
const urgentAnswers = { age: 24, chronic_pain_level: 10, irregular_periods: 1, infertility: 0, hormone_abnormality: 0, disabling_period_pain: 1, pelvic_pain_between_periods: 1, heavy_bleeding: 1, pain_during_sex: 0, pain_passing_urine_or_stool: 1, bloating_or_nausea: 1, family_history: 0, days_missed_per_month: 7 };
const noFlags = { sudden_severe_pain: false, missed_period_with_pain: false, fever_with_pelvic_pain: false, heavy_bleeding_with_dizziness: false };

export const mockResults: AssessmentResult[] = [
  { ref_code: "ES-7KQ2", channel: "web", created_at: "2026-12-04T22:10:00+03:00", urgent: false, urgent_reasons: [], level: "high", probability: 0.78, top_factors: [{ feature: "disabling_period_pain", label: "Period pain that stops daily activities", impact: 0.31 }, { feature: "pelvic_pain_between_periods", label: "Pelvic pain between periods", impact: 0.24 }, { feature: "heavy_bleeding", label: "Heavy bleeding", impact: 0.18 }], advice: "Your symptom pattern suggests a gynaecology assessment.", clinician_suggestions: ["Consider gynaecology referral", "Consider pelvic ultrasound"], answers: highAnswers, red_flags: noFlags, status: "new" },
  { ref_code: "ES-L9M4", channel: "web", created_at: "2026-12-04T21:25:00+03:00", urgent: false, urgent_reasons: [], level: "low", probability: 0.21, top_factors: [{ feature: "chronic_pain_level", label: "Pain level", impact: 0.12 }, { feature: "bloating_or_nausea", label: "Bloating or nausea", impact: 0.08 }], advice: "Your current responses suggest lower concern, but discuss persistent symptoms with a clinician.", clinician_suggestions: ["Symptom review", "Routine follow-up if symptoms persist"], answers: lowAnswers, red_flags: noFlags, status: "reviewed" },
  { ref_code: "ES-U2P8", channel: "web", created_at: "2026-12-04T23:02:00+03:00", urgent: true, urgent_reasons: ["Sudden severe pain", "Heavy bleeding with dizziness"], level: "urgent", probability: null, top_factors: [], advice: "Please seek urgent medical care today.", clinician_suggestions: ["Urgent clinical assessment", "Assess for emergency causes"], answers: urgentAnswers, red_flags: { ...noFlags, sudden_severe_pain: true, heavy_bleeding_with_dizziness: true }, status: "new" },
];

export const mockQuestions: Question[] = bundledQuestions;
export const mockConfig = { sms_enabled: false, ussd_enabled: true };

export const mockQueue: AssessmentResult[] = [
  mockResults[2],
  mockResults[0],
  { ...mockResults[1], ref_code: "ES-A4RN", channel: "ussd", created_at: "2026-12-04T20:40:00+03:00", level: "moderate", probability: 0.48, status: "new" },
  { ...mockResults[0], ref_code: "ES-3XV7", channel: "ussd", created_at: "2026-12-04T19:30:00+03:00", level: "high", probability: 0.69, status: "referred" },
  { ...mockResults[1], ref_code: "ES-B8TY", channel: "web", created_at: "2026-12-04T18:15:00+03:00", status: "reviewed" },
  { ...mockResults[0], ref_code: "ES-C5JK", channel: "ussd", created_at: "2026-12-04T17:10:00+03:00", level: "high", probability: 0.64, status: "new" },
  { ...mockResults[1], ref_code: "ES-D2FH", channel: "web", created_at: "2026-12-04T16:20:00+03:00", status: "new" },
  { ...mockResults[0], ref_code: "ES-M7QX", channel: "web", created_at: "2026-12-03T23:45:00+03:00", level: "moderate", probability: 0.52, status: "reviewed" },
];
