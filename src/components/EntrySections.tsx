import { GLOSSES } from "../data/glosses";
import { getArticlesReferencingTerm, readingMinutes } from "../data/encyclopedia";
import { SIGNAL_LABELS, getEntryBySlug, type LexiconEntry } from "../data/lexicon";
import { guidePath, termPath } from "../lib/routes";
import { Link } from "../lib/router";

/** Pronunciation, part of speech, ecosystem and signal on one line. */
export function EntryMeta({ entry }: { entry: LexiconEntry }) {
  return (
    <p className="entry-meta">
      <span className="ipa">{entry.phonetic}</span>
      <span className="entry-pos">{entry.partOfSpeech}</span>
      <span>{entry.chain === "Multi-Chain" ? "All chains" : entry.chain}</span>
      <span className={`signal signal-${entry.signal}`}>{SIGNAL_LABELS[entry.signal]}</span>
    </p>
  );
}

/** The body of an entry, shared by its own page and the dashboard panel. */
export function EntrySections({ entry, brief = false }: { entry: LexiconEntry; brief?: boolean }) {
  const guides = getArticlesReferencingTerm(entry.slug);
  return (
    <>
      <p className="entry-definition">{entry.definition}</p>
      <section className="entry-section">
        <h3>{entry.signal === "caution" ? "What to watch for" : "In practice"}</h3>
        <p>{entry.chainContext}</p>
      </section>
      <section className="entry-section">
        <h3>In a sentence</h3>
        <blockquote className="entry-quote">“{entry.example}”</blockquote>
      </section>
      {!brief && (
        <section className="entry-section">
          <h3>Where it comes from</h3>
          <p>
            {entry.etymology.split("*").map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))}
          </p>
        </section>
      )}
      <section className="entry-section">
        <h3>See also</h3>
        <ul className="see-also">
          {entry.related.map((slug) => (
            <li key={slug}>
              <Link href={termPath(slug)}>{getEntryBySlug(slug)?.term}</Link>
              {!brief && <span>{GLOSSES[slug]}</span>}
            </li>
          ))}
        </ul>
      </section>
      {guides.length > 0 && (
        <section className="entry-section">
          <h3>Read further</h3>
          <ul className="guide-links">
            {guides.slice(0, brief ? 1 : 4).map((g) => (
              <li key={g.slug}>
                <Link href={guidePath(g.slug)}>{g.title}</Link>
                <span>{readingMinutes(g)} min</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
