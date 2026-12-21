import { PUBLIC_DOCS, getDocById } from "../data/publicDocs";

interface DocsViewProps {
  activeDocSlug: string | null;
  onSelectDoc: (slug: string | null) => void;
}

const GROUPS: ("Start Here" | "Guides" | "Platform")[] = [
  "Start Here",
  "Guides",
  "Platform",
];

export function DocsView({ activeDocSlug, onSelectDoc }: DocsViewProps) {
  const current = activeDocSlug ? getDocById(activeDocSlug) : undefined;

  if (current) {
    const idx = PUBLIC_DOCS.findIndex((d) => d.id === current.id);
    const prev = idx > 0 ? PUBLIC_DOCS[idx - 1] : null;
    const next = idx < PUBLIC_DOCS.length - 1 ? PUBLIC_DOCS[idx + 1] : null;

    return (
      <section aria-labelledby="docs-page-title">
        <div className="subpage-breadcrumb">
          <button
            type="button"
            className="breadcrumb-link"
            onClick={() => onSelectDoc(null)}
          >
            Docs
          </button>
          <span aria-hidden="true">/</span>
          <span>{current.title}</span>
        </div>

        <div className="docs-layout">
          <nav className="docs-nav" aria-label="Documentation subpages">
            {GROUPS.map((group) => (
              <div key={group} className="docs-nav-group">
                <p className="docs-nav-group-label">{group}</p>
                {PUBLIC_DOCS.filter((d) => d.group === group).map((section) => (
                  <button
                    key={section.id}
                    type="button"
                    className={`docs-nav-btn ${section.id === current.id ? "is-active" : ""}`}
                    aria-current={section.id === current.id ? "page" : undefined}
                    onClick={() => {
                      onSelectDoc(section.id);
                      window.scrollTo({ top: 0, behavior: "auto" });
                    }}
                  >
                    {section.title}
                  </button>
                ))}
              </div>
            ))}
          </nav>

          <article className="docs-article">
            <p className="kicker" style={{ marginBottom: "0.45rem" }}>
              <span>{current.group}</span>
              <span aria-hidden="true">·</span>
              <span>/docs/{current.id}</span>
            </p>
            <h1 id="docs-page-title" className="docs-article-title">
              {current.title}
            </h1>
            <p className="docs-summary">{current.summary}</p>
            {current.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {current.bullets && (
              <ul className="docs-bullets">
                {current.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
            {current.codeBlock && (
              <div className="code-block">
                <div className="code-block-head">{current.codeBlock.label}</div>
                <pre>
                  <code>{current.codeBlock.content}</code>
                </pre>
              </div>
            )}

            <nav className="docs-pager" aria-label="Previous and next documentation pages">
              {prev ? (
                <button
                  type="button"
                  className="btn-secondary btn-compact"
                  onClick={() => {
                    onSelectDoc(prev.id);
                    window.scrollTo({ top: 0, behavior: "auto" });
                  }}
                >
                  ← {prev.title}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-secondary btn-compact"
                  onClick={() => onSelectDoc(null)}
                >
                  ← All Docs
                </button>
              )}
              {next && (
                <button
                  type="button"
                  className="btn-secondary btn-compact"
                  onClick={() => {
                    onSelectDoc(next.id);
                    window.scrollTo({ top: 0, behavior: "auto" });
                  }}
                >
                  {next.title} →
                </button>
              )}
            </nav>
          </article>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="docs-heading">
      <div className="page-header-compact">
        <p className="kicker">
          <span>Public Documentation Hub</span>
          <span aria-hidden="true">·</span>
          <span>{PUBLIC_DOCS.length} dedicated subpages</span>
        </p>
        <h1 id="docs-heading" className="page-title">
          Documentation
        </h1>
        <p className="page-lead">
          Each topic lives on its own shareable URL subpage under <code>/docs/&lt;slug&gt;</code>.
          Built strictly from our public documentation allowlist.
        </p>
      </div>

      {GROUPS.map((group) => (
        <div key={group} className="docs-hub-group">
          <h2 className="docs-hub-group-title">{group}</h2>
          <div className="docs-hub-grid">
            {PUBLIC_DOCS.filter((d) => d.group === group).map((doc) => (
              <button
                key={doc.id}
                type="button"
                className="docs-hub-card"
                onClick={() => {
                  onSelectDoc(doc.id);
                  window.scrollTo({ top: 0, behavior: "auto" });
                }}
              >
                <span className="docs-hub-route">/docs/{doc.id}</span>
                <h3 className="docs-hub-title">{doc.title}</h3>
                <p className="docs-hub-summary">{doc.summary}</p>
                <span className="docs-hub-cta">Open subpage →</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
