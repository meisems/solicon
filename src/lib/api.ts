export interface AppConfig {
  siteName: string;
  tokenSymbol: string;
  tokenMint: string;
  tokenLaunched: boolean;
  approvalThreshold: number;
  holderVoteWeight: number;
  hasDatabase: boolean;
}

export interface TermsPayload {
  votes: Record<string, number>;
  pendingCount: number;
  storageMode: "d1" | "seed-only";
}

export interface SubmissionInput {
  entryType: "term" | "encyclopedia";
  term: string;
  phonetic?: string;
  partOfSpeech: string;
  category: string;
  definition: string;
  example: string;
  aliases?: string;
  submittedBy?: string;
}

export interface SubmissionRecord {
  id: string;
  entryType: "term" | "encyclopedia";
  term: string;
  phonetic: string | null;
  partOfSpeech: string;
  category: string;
  definition: string;
  example: string;
  aliases: string | null;
  submittedBy: string | null;
  status: "pending" | "approved";
  approvals: number;
  slug: string | null;
  listedAt: string | null;
  createdAt: string;
}

export interface SubmissionsPayload {
  pending: SubmissionRecord[];
  approved: SubmissionRecord[];
  threshold: number;
  holderVoteWeight: number;
  storageMode: "d1" | "seed-only";
}

export const DEFAULT_CONFIG: AppConfig = {
  siteName: "Solicon",
  tokenSymbol: "$SOLICON",
  tokenMint: "",
  tokenLaunched: false,
  approvalThreshold: 15,
  holderVoteWeight: 3,
  hasDatabase: false,
};

export async function fetchConfig(signal?: AbortSignal): Promise<AppConfig> {
  const res = await fetch("/api/config", { signal, headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Config request failed (${res.status})`);
  return (await res.json()) as AppConfig;
}

export async function fetchTermsState(signal?: AbortSignal): Promise<TermsPayload> {
  const res = await fetch("/api/terms", { signal, headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Votes request failed (${res.status})`);
  return (await res.json()) as TermsPayload;
}

export async function fetchSubmissions(signal?: AbortSignal): Promise<SubmissionsPayload> {
  const res = await fetch("/api/submissions", { signal, headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Submissions request failed (${res.status})`);
  return (await res.json()) as SubmissionsPayload;
}

export async function postVote(
  slug: string,
  signal?: AbortSignal,
): Promise<{ slug: string; votes: number; alreadyVoted: boolean }> {
  const res = await fetch(`/api/terms/${encodeURIComponent(slug)}/vote`, {
    method: "POST",
    signal,
    headers: { Accept: "application/json" },
  });
  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    slug?: string;
    votes?: number;
    alreadyVoted?: boolean;
  };
  if (!res.ok) {
    throw new Error(data.error || `Vote failed (${res.status})`);
  }
  return {
    slug: data.slug || slug,
    votes: Number(data.votes) || 0,
    alreadyVoted: Boolean(data.alreadyVoted),
  };
}

export async function postSubmission(
  payload: SubmissionInput,
  signal?: AbortSignal,
): Promise<{ id: string; entryType: string; status: string; approvals: number; threshold: number }> {
  const res = await fetch("/api/submissions", {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    id?: string;
    entryType?: string;
    status?: string;
    approvals?: number;
    threshold?: number;
  };
  if (!res.ok) {
    throw new Error(data.error || `Submission failed (${res.status})`);
  }
  return {
    id: data.id || "",
    entryType: data.entryType || payload.entryType,
    status: data.status || "pending",
    approvals: Number(data.approvals) || 0,
    threshold: Number(data.threshold) || 5,
  };
}

export async function approveSubmission(
  id: string,
  payload?: { wallet: string; signature: string; message: string },
  signal?: AbortSignal,
): Promise<{
  id: string;
  approvals: number;
  threshold: number;
  weight: number;
  voterType: "holder" | "community";
  status: "pending" | "approved";
  listed: boolean;
  alreadyApproved: boolean;
}> {
  const res = await fetch(`/api/submissions/${encodeURIComponent(id)}/approve`, {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload ?? {}),
  });
  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    id?: string;
    approvals?: number;
    threshold?: number;
    weight?: number;
    voterType?: "holder" | "community";
    status?: "pending" | "approved";
    listed?: boolean;
    alreadyApproved?: boolean;
  };
  if (!res.ok) {
    throw new Error(data.error || `Approval failed (${res.status})`);
  }
  return {
    id: data.id || id,
    approvals: Number(data.approvals) || 0,
    threshold: Number(data.threshold) || 15,
    weight: Number(data.weight) || 1,
    voterType: data.voterType === "holder" ? "holder" : "community",
    status: data.status === "approved" ? "approved" : "pending",
    listed: Boolean(data.listed),
    alreadyApproved: Boolean(data.alreadyApproved),
  };
}
