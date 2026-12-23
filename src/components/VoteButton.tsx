import { createContext, useContext } from "react";

export interface VoteState {
  status: "loading" | "live" | "unavailable";
  counts: Record<string, number>;
  voted: Set<string>;
  pending: Set<string>;
  vote: (slug: string) => void;
}

export const VoteContext = createContext<VoteState | null>(null);

export function useVotes(): VoteState {
  const state = useContext(VoteContext);
  if (!state) throw new Error("VoteContext missing");
  return state;
}

export function VoteButton({ slug, term }: { slug: string; term: string }) {
  const { status, counts, voted, pending, vote } = useVotes();
  const count = counts[slug] ?? 0;
  const done = voted.has(slug);
  const label =
    status === "unavailable"
      ? "Voting is unavailable right now"
      : done
        ? `You found ${term} useful`
        : `Mark ${term} as useful`;
  return (
    <button
      type="button"
      className={`vote-btn ${done ? "is-voted" : ""}`}
      aria-pressed={done}
      aria-label={status === "live" ? `${label}, ${count} so far` : label}
      title={label}
      disabled={status !== "live" || done || pending.has(slug)}
      onClick={() => vote(slug)}
    >
      <span aria-hidden="true">▲</span>
      <span>{status === "live" ? count : "–"}</span>
    </button>
  );
}
