import { useState } from "react";
import { PUBLIC_DOCS } from "../data/publicDocs";

export function DocsView() {
  const [activeId, setActiveId] = useState(PUBLIC_DOCS[0].id);
  const current = PUBLIC_DOCS.find((doc) => doc.id === activeId) ?? PUBLIC_DOCS[0];

  return (
    <section aria-labelledby="docs-heading">
      <div className="edition-hero" style={{ gridTemplateColumns: "1fr" }}>
        <div>
          <p className="kicker">
            <span>Public Documentation · Allowlist Only</span>
          </p>
          <h1 id="docs-heading" className="page-title">
            How Solicon works
          </h1>
          <p className="page-lead">
            Public reference covering the Dictionary, Encyclopedia, client-side Slang Decoder,
            community moderation rules, caching policy, and API boundaries.
          </p>
        </div>
      </div>

      <div className="docs-layout">
        <nav className="docs-nav" aria-label="Documentation sections">
          {PUBLIC_DOCS.map((section) => (
            <button
              key={section.id}
              type="button"
              className={`docs-nav-btn ${section.id === current.id ? "is-active" : ""}`}
              aria-current={section.id === current.id ? "page" : undefined}
              onClick={() => setActiveId(section.id)}
            >
              {section.title}
            </button>
          ))}
        </nav>

        <article className="docs-article">
          <h2>{current.title}</h2>
          <p className="docs-summary">{current.summary}</p>
          {current.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
          {current.bullets && (
            <ul className="docs-bullets">
              {current.bullets.map((b, idx) => (
                <li key={idx}>{b}</li>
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
        </article>
      </div>
    </section>
  );
}
