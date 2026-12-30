export interface RuleResult {
  number: string;
  heading: string;
  text: string;
  citation: string;
  score: number;
}

export interface SearchResponse {
  question: string;
  source_url: string;
  results: RuleResult[];
}

export interface ApiValidationError {
  status: 422;
  message: string;
}

const API_BASE =
  import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

export async function searchRules(
  query: string,
  signal?: AbortSignal
): Promise<SearchResponse> {
  const url = `${API_BASE}/search?q=${encodeURIComponent(query)}`;
  const res = await fetch(url, { signal });

  if (res.status === 422) {
    let detailMessage = "Query must be between 3 and 300 characters.";
    try {
      const body = await res.json();
      if (Array.isArray(body?.detail) && body.detail[0]?.msg) {
        detailMessage = body.detail[0].msg;
      }
    } catch {
      // Keep fallback message
    }
    const err: ApiValidationError = { status: 422, message: detailMessage };
    throw err;
  }

  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }

  return res.json();
}