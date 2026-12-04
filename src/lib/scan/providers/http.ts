/* Shared request helper for AI providers: JSON in, JSON out, short readable errors, no keys in messages. */

export class ProviderError extends Error {
  constructor(
    message: string,
    /* 429 and 5xx are worth retrying later; 4xx usually means a bad key or request */
    readonly retryable: boolean
  ) {
    super(message);
    this.name = "ProviderError";
  }
}

export async function postJson<T>(
  provider: string,
  url: string,
  headers: Record<string, string>,
  body: unknown,
  { send = fetch, signal }: { send?: typeof fetch; signal?: AbortSignal } = {}
): Promise<T> {
  let response: Response;
  try {
    response = await send(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ProviderError(`${provider}: request failed (${reason})`, true);
  }
  if (!response.ok) {
    const detail = (await response.text().catch(() => "")).slice(0, 200);
    throw new ProviderError(
      `${provider} ${response.status}: ${detail}`,
      response.status === 429 || response.status >= 500
    );
  }
  return (await response.json()) as T;
}

export function uniqueSources<T extends { url: string }>(list: T[]): T[] {
  const seen = new Set<string>();
  return list.filter((item) => {
    if (!item.url || seen.has(item.url)) return false;
    seen.add(item.url);
    return true;
  });
}
