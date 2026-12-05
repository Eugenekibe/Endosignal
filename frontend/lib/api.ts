import { AssessmentRequest, AssessmentResult, ClinicianStatus, Question } from "./types";
import { mockConfig, mockQueue, mockQuestions, mockResults } from "./mocks";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS === "true";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  if (USE_MOCKS) throw new Error("Mock route missing");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!response.ok) {
    let message = "Something went wrong";
    try {
      const body = await response.json();
      message = body.detail || message;
    } catch {}
    const error = new Error(message) as Error & { status: number };
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export const api = {
  getHealth: () => USE_MOCKS ? Promise.resolve({ status: "ok" }) : request<{ status: string }>("/api/health"),
  getConfig: () => USE_MOCKS ? Promise.resolve(mockConfig) : request<{ sms_enabled: boolean; ussd_enabled: boolean }>("/api/config"),
  getQuestions: () => USE_MOCKS ? Promise.resolve(mockQuestions) : request<Question[]>("/api/questions"),
  createAssessment: (body: AssessmentRequest) => USE_MOCKS
    ? Promise.resolve(mockResults[0])
    : request<AssessmentResult>("/api/assessments", { method: "POST", body: JSON.stringify(body) }),
  getAssessment: (ref: string) => USE_MOCKS
    ? Promise.resolve(mockResults.find((item) => item.ref_code === ref) || mockResults[0])
    : request<AssessmentResult>(`/api/assessments/${encodeURIComponent(ref)}`),
  getQueue: (clinicianKey: string, status?: ClinicianStatus) => {
    if (USE_MOCKS) return Promise.resolve(status ? mockQueue.filter((item) => status === "new" ? item.status === "new" : item.status === status) : mockQueue);
    const query = status ? `?status=${status}` : "";
    return request<AssessmentResult[]>(`/api/clinician/queue${query}`, { headers: { "X-Clinician-Key": clinicianKey } });
  },
  updateStatus: (ref: string, status: ClinicianStatus, clinicianKey: string) =>
    USE_MOCKS
      ? Promise.resolve({ ...mockResults.find((item) => item.ref_code === ref) || mockResults[0], status })
      : request<AssessmentResult>(`/api/clinician/assessments/${encodeURIComponent(ref)}`, { method: "PATCH", headers: { "X-Clinician-Key": clinicianKey }, body: JSON.stringify({ status }) }),
  sendSms: (refCode: string, phone: string) =>
    USE_MOCKS ? Promise.reject(new Error("SMS unavailable right now")) : request<{ status: string }>("/api/channels/sms/send", { method: "POST", body: JSON.stringify({ ref_code: refCode, phone }) }),
  reportUrl: (ref: string) => `${API_URL}/api/assessments/${encodeURIComponent(ref)}/report.pdf`,
};
