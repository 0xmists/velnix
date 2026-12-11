/**
 * Shared fetch helpers for Pages Functions (Workers runtime).
 * No secrets here — provider keys are read from env in provider-specific modules (Phase 4).
 */

export interface FetchOptions {
  timeoutMs?: number;
  headers?: Record<string, string>;
}

/** fetch with timeout; throws on !ok or timeout. */
export async function fetchJson<T>(
  url: string,
  opts: FetchOptions = {},
  fetchFn: typeof fetch = fetch,
): Promise<T> {
  const { timeoutMs = 6000, headers = {} } = opts;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetchFn(url, {
      headers: { "User-Agent": "VelnixBot/1.0 (https://github.com/0xmists/velnix)", ...headers },
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(t);
  }
}

export function jsonResponse(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...extraHeaders },
  });
}

export function errorResponse(status: number, message: string): Response {
  return jsonResponse({ error: message }, status);
}

/** Read client IP from Cloudflare headers. */
export function clientIp(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
