export interface AppConfig {
  siteName: string;
  tokenSymbol: string;
  tokenMint: string;
  tokenLaunched: boolean;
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

export const DEFAULT_CONFIG: AppConfig = {
  siteName: "Solicon",
  tokenSymbol: "$LEX",
  tokenMint: "",
  tokenLaunched: false,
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
): Promise<{ id: string; entryType: string; status: string }> {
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
  };
  if (!res.ok) {
    throw new Error(data.error || `Submission failed (${res.status})`);
  }
  return {
    id: data.id || "",
    entryType: data.entryType || payload.entryType,
    status: data.status || "pending",
  };
}
