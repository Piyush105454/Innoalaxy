import type { AgentStatus, AuditResult, SubmissionDetail, SubmissionSummary } from "./types";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? "http://localhost:8000" : "https://innoalaxy-1lbq.vercel.app");
const ADMIN_KEY = import.meta.env.VITE_ADMIN_KEY ?? "change-me";

export async function request<T>(path: string, options: RequestInit = {}, timeoutMs = 25000, token?: string): Promise<T> {
  const controller = new AbortController();
  const id = window.setTimeout(() => controller.abort(new Error("The AI is taking longer than expected to respond. Please try again.")), timeoutMs);
  
  const headers = { ...options.headers } as Record<string, string>;
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const cleanBase = API_BASE.replace(/\/$/, '');
    const res = await fetch(`${cleanBase}${path}`, { ...options, headers, signal: controller.signal });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(json.detail ?? json.message ?? `Request failed: ${res.status}`);
    }
    return json.data as T;
  } finally {
    window.clearTimeout(id);
  }
}

export function analyzeProcess(formData: FormData, token?: string): Promise<AuditResult> {
  return request<AuditResult>("/audit/analyze", { method: "POST", body: formData }, 120000, token);
}

export function getAuditResult(submissionId: string, token?: string): Promise<AuditResult> {
  return request<AuditResult>(`/audit/${submissionId}`, {}, 25000, token);
}

export function listUserSubmissions(token: string): Promise<SubmissionSummary[]> {
  return request<SubmissionSummary[]>("/audit/history", {}, 25000, token);
}

export function readUserAudit(id: string, token: string) {
  return request<Pick<SubmissionDetail, "business_name" | "audit_result" | "agent_runs">>(
    `/audit/history/${encodeURIComponent(id)}`, {}, 25000, token
  );
}

export function runAgentDemo(submissionId: string, token?: string): Promise<{ run_id: string }> {
  return request<{ run_id: string }>("/agent/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ submission_id: submissionId, agent_type: "business_optimization", demo_mode: true })
  }, 25000, token);
}

export function getAgentStatus(runId: string, token?: string): Promise<AgentStatus> {
  return request<AgentStatus>(`/agent/${runId}/status`, {}, 25000, token);
}

export function getAgentOutput(runId: string, token?: string): Promise<{ output: string; status: string }> {
  return request<{ output: string; status: string }>(`/agent/${runId}/output`, {}, 25000, token);
}

export function listSubmissions(): Promise<SubmissionSummary[]> {
  return request<SubmissionSummary[]>("/submissions", { headers: { "X-Admin-Key": ADMIN_KEY } });
}

export function getSubmission(id: string): Promise<SubmissionDetail> {
  return request<SubmissionDetail>(`/submissions/${id}`, { headers: { "X-Admin-Key": ADMIN_KEY } });
}

export function updateSubmission(id: string, status: string, notes?: string): Promise<SubmissionDetail> {
  return request<SubmissionDetail>(`/submissions/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", "X-Admin-Key": ADMIN_KEY },
    body: JSON.stringify({ status, notes })
  });
}

export function deleteSubmission(id: string): Promise<void> {
  return request<void>(`/submissions/${id}`, {
    method: "DELETE",
    headers: { "X-Admin-Key": ADMIN_KEY }
  });
}

export interface Hypothesis {
  need: string;
  evidence: number[];
  question: string;
  experiment: string;
}

export function researchNotes(notes: string, token: string) {
  return request<Hypothesis>("/research/interviews", {
    method: "POST", headers: {"Content-Type": "application/json"},
    body: JSON.stringify({notes})
  }, 45000, token);
}
