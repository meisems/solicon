import { PUBLIC_DOCS, getDocById } from "../data/publicDocs";
import { docPath } from "../lib/routes";
import { Link } from "../lib/router";

const GROUPS = ["Start Here", "Guides", "Platform"] as const;
/** Reading order: the same order the hub and the side menu use. */
const ORDERED = GROUPS.flatMap((g) => PUBLIC_DOCS.filter((d) => d.group === g));

/** `code` spans inside doc text. */
function Text({ children }: { children: string }) {
  return <>{children.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))}</>;
}

export function DocsView({ slug }: { slug: string | null }) {
  const doc = slug ? getDocById(slug) : undefined;
  if (!doc) {
    return (
      <section aria-labelledby="docs-heading">
        <header className="page-head">
          <h1 id="docs-heading" className="page-title" tabIndex={-1}>
            Docs
          </h1>
          <p className="page-lead">How Solicon works, what it stores, and what it does not do.</p>
        </header>
        <div className="folio">
          {GROUPS.map((group) => (
            <section key={group} className="contents-group">
              <h2>{group}</h2>
              <ul>
                {PUBLIC_DOCS.filter((d) => d.group === group).map((d) => (
                  <li key={d.id}>
                    <Link href={docPath(d.id)} className="contents-row">
                      <span className="contents-title">{d.title}</span>
                      <span className="contents-sub">{d.summary}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    );
  }

  const i = ORDERED.indexOf(doc);
  const prev = ORDERED[i - 1];
  const next = ORDERED[i + 1];
  return (
    <div className="article-layout">
      <aside className="article-toc">
        <Link href="/docs" className="text-link">
          ← All docs
        </Link>
        <nav aria-label="Docs">
          {GROUPS.map((group) => (
            <div key={group}>
              <p className="toc-heading">{group}</p>
              <ul>
                {PUBLIC_DOCS.filter((d) => d.group === group).map((d) => (
                  <li key={d.id}>
                    <Link href={docPath(d.id)} aria-current={d === doc ? "page" : undefined}>
                      {d.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
      <article className="folio article-body" aria-labelledby="doc-title">
        <header>
          <h1 id="doc-title" className="page-title" tabIndex={-1}>
            {doc.title}
          </h1>
          <p className="page-lead">{doc.summary}</p>
        </header>
        <div className="article-section">
          {doc.paragraphs.map((p) => (
            <p key={p}>
              <Text>{p}</Text>
            </p>
          ))}
          {doc.bullets && (
            <ul>
              {doc.bullets.map((b) => (
                <li key={b}>
                  <Text>{b}</Text>
                </li>
              ))}
            </ul>
          )}
          {doc.codeBlock && (
            <pre className="code-block" tabIndex={0} aria-label={doc.codeBlock.label}>
              <code>{doc.codeBlock.content}</code>
            </pre>
          )}
        </div>
        <nav className="folio-pager" aria-label="More docs">
          {prev ? <Link href={docPath(prev.id)}>← {prev.title}</Link> : <span />}
          {next && <Link href={docPath(next.id)}>{next.title} →</Link>}
        </nav>
      </article>
    </div>
  );
}
