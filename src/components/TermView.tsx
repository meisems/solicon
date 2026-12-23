import { GLOSSES } from "../data/glosses";
import { getEntryBySlug, getNeighbours } from "../data/lexicon";
import { termPath } from "../lib/routes";
import { Link } from "../lib/router";
import { CopyButton } from "./CopyButton";
import { EntryMeta, EntrySections } from "./EntrySections";
import { VoteButton } from "./VoteButton";

export function TermView({ slug }: { slug: string }) {
  const entry = getEntryBySlug(slug)!;
  const { prev, next } = getNeighbours(slug);
  return (
    <article className="folio term-page" aria-labelledby="term-heading">
      <nav className="folio-head" aria-label="Neighbouring entries">
        {prev ? <Link href={termPath(prev.slug)}>← {prev.term}</Link> : <span />}
        <Link href="/dictionary">All entries</Link>
        {next ? <Link href={termPath(next.slug)}>{next.term} →</Link> : <span />}
      </nav>
      <div className="term-body">
        <h1 id="term-heading" className="headword" tabIndex={-1}>
          {entry.term}
        </h1>
        <EntryMeta entry={entry} />
        <p className="term-gloss">{GLOSSES[slug]}</p>
        <EntrySections entry={entry} />
        {entry.aliases.length > 0 && <p className="muted">Also written: {entry.aliases.join(", ")}</p>}
        <div className="panel-foot button-row">
          <VoteButton slug={slug} term={entry.term} />
          <CopyButton label="Copy link" text={() => window.location.origin + termPath(slug)} />
        </div>
      </div>
    </article>
  );
}
