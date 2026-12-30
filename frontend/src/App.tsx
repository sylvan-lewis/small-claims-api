import { FormEvent, useRef, useState } from "react";
import { ApiValidationError, SearchResponse, searchRules } from "./api";

const SAMPLE_QUERIES = [
  "substituted service",
  "how many days to file a defence",
  "how long do I have to respond to a claim",
  "someone sued me what is the deadline",
];

function isValidationError(err: unknown): err is ApiValidationError {
  return (
    typeof err === "object" &&
    err !== null &&
    "status" in err &&
    (err as ApiValidationError).status === 422
  );
}

function getMatchStyle(score: number, maxScore: number) {
  const ratio = maxScore > 0 ? Math.min(1, score / maxScore) : 0;

  if (score >= 3 || (score >= 2 && ratio >= 0.8)) {
    return {
      label: "Strong match",
      color: "#166534", // dark green
      bg: "#dcfce7",
      percent: Math.round(Math.max(70, ratio * 100)),
    };
  }

  if (score >= 2 || ratio >= 0.5) {
    return {
      label: "Good match",
      color: "#15803d", // medium-dark green
      bg: "#e9f9ee",
      percent: Math.round(Math.max(55, ratio * 100)),
    };
  }

  return {
    label: "Partial match",
    color: "#65a30d", // light green
    bg: "#f2f9e1",
    percent: Math.round(Math.max(35, ratio * 100)),
  };
}

export default function App() {
  const [query, setQuery] = useState("substituted service");
  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function runSearch(q: string) {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setValidationError(null);
    setError(null);

    try {
      const result = await searchRules(q, controller.signal);
      setData(result);
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setData(null);
      if (isValidationError(err)) {
        setValidationError(err.message);
      } else {
        setError((err as Error)?.message || "Unexpected error.");
      }
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    runSearch(query.trim());
  }

  const maxScore = data?.results.length
    ? Math.max(...data.results.map((r) => r.score))
    : 1;

  return (
    <main
      style={{
        maxWidth: 780,
        margin: "0 auto",
        padding: "2.5rem 1.25rem 4rem",
      }}
    >
      <header style={{ marginBottom: "1.5rem" }}>
        <h1 style={{ margin: 0, fontSize: "2rem", letterSpacing: "-0.02em" }}>
          Ontario Small Claims Rules Search
        </h1>
        <p style={{ margin: "0.35rem 0 0", color: "#52524c" }}>
          Search O. Reg. 258/98 in plain language · FastAPI + React + TypeScript
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", gap: 10, marginBottom: 12 }}
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask a Small Claims rule question..."
          aria-label="Search query"
          style={{
            flex: 1,
            padding: "0.75rem 0.9rem",
            borderRadius: 10,
            border: "1px solid #d6d3c4",
            backgroundColor: "#ffffff",
            color: "#1f2421",
            fontSize: "0.95rem",
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "0.75rem 1.25rem",
            borderRadius: 10,
            border: "none",
            backgroundColor: "#166534",
            color: "#ffffff",
            fontWeight: 600,
            fontSize: "0.95rem",
          }}
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: "1.75rem",
        }}
      >
        {SAMPLE_QUERIES.map((sample) => (
          <button
            key={sample}
            type="button"
            disabled={loading}
            onClick={() => {
              setQuery(sample);
              runSearch(sample);
            }}
            style={{
              padding: "0.4rem 0.8rem",
              borderRadius: 999,
              border: "1px solid #d6d3c4",
              backgroundColor: "#f3f0e4",
              color: "#33372f",
              fontSize: "0.85rem",
            }}
          >
            {sample}
          </button>
        ))}
      </div>

      {loading && <p role="status">Searching rules...</p>}

      {validationError && (
        <div
          role="alert"
          style={{
            padding: "0.85rem 1rem",
            borderRadius: 10,
            backgroundColor: "#fef3c7",
            border: "1px solid #f59e0b",
            color: "#92400e",
          }}
        >
          <strong>Input validation (422):</strong> {validationError}
        </div>
      )}

      {error && (
        <div
          role="alert"
          style={{
            padding: "0.85rem 1rem",
            borderRadius: 10,
            backgroundColor: "#fee2e2",
            border: "1px solid #ef4444",
            color: "#991b1b",
          }}
        >
          <strong>Error:</strong> {error}
        </div>
      )}

      {!loading && !validationError && !error && data && (
        <section>
          {data.results.length === 0 ? (
            <div
              style={{
                padding: "1.25rem",
                borderRadius: 12,
                backgroundColor: "#ffffff",
                border: "1px solid #e5e1d0",
                color: "#52524c",
              }}
            >
              No matching rules found for{" "}
              <strong>&ldquo;{data.question}&rdquo;</strong>. Try rephrasing
              with terms like &ldquo;defence&rdquo;, &ldquo;claim&rdquo;, or
              &ldquo;service&rdquo;.
            </div>
          ) : (
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "grid",
                gap: 14,
              }}
            >
              {data.results.map((item) => {
                const match = getMatchStyle(item.score, maxScore);
                return (
                  <li
                    key={item.number}
                    style={{
                      border: "1px solid #e5e1d0",
                      backgroundColor: "#ffffff",
                      borderRadius: 12,
                      padding: "1.15rem 1.25rem",
                      boxShadow: "0 1px 3px rgba(31, 36, 33, 0.05)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 8,
                      }}
                    >
                      <div style={{ fontSize: "1.05rem" }}>
                        <strong>Rule {item.number}</strong> — {item.heading}
                      </div>

                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                          padding: "0.25rem 0.65rem",
                          borderRadius: 999,
                          backgroundColor: match.bg,
                          color: match.color,
                          fontSize: "0.8rem",
                          fontWeight: 600,
                        }}
                        title={`Match score: ${item.score}`}
                      >
                        <span>{match.label}</span>
                        <span
                          style={{
                            width: 48,
                            height: 6,
                            borderRadius: 999,
                            backgroundColor: "#d1d5db",
                            overflow: "hidden",
                            display: "inline-block",
                          }}
                        >
                          <span
                            style={{
                              display: "block",
                              height: "100%",
                              width: `${match.percent}%`,
                              backgroundColor: match.color,
                              borderRadius: 999,
                            }}
                          />
                        </span>
                      </div>
                    </div>

                    <p style={{ margin: "0.65rem 0 0.75rem", color: "#2d322e" }}>
                      {item.text}
                    </p>
                    <small style={{ color: "#66665f" }}>
                      {item.citation} ·{" "}
                      <a
                        href={data.source_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        O. Reg. 258/98
                      </a>
                    </small>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </main>
  );
}