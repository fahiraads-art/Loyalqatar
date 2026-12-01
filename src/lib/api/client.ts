import type { ApiErrorPayload } from "./errors";

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields?: Record<string, string>;
  readonly isNetworkError: boolean;
  readonly isTimeout: boolean;

  constructor(opts: {
    message: string;
    status?: number;
    code?: string;
    fields?: Record<string, string>;
    isNetworkError?: boolean;
    isTimeout?: boolean;
  }) {
    super(opts.message);
    this.name = "ApiClientError";
    this.status = opts.status ?? 0;
    this.code = opts.code ?? "UNKNOWN_ERROR";
    this.fields = opts.fields;
    this.isNetworkError = Boolean(opts.isNetworkError);
    this.isTimeout = Boolean(opts.isTimeout);
  }
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  timeoutMs?: number;
  retries?: number;
  signal?: AbortSignal;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function apiFetch<T>(
  url: string,
  options: RequestOptions = {}
): Promise<T> {
  const method = options.method ?? "GET";
  const timeoutMs = options.timeoutMs ?? 8000;
  const maxRetries = method === "GET" ? (options.retries ?? 2) : 0;

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new ApiClientError({
      code: "NETWORK_OFFLINE",
      message: "You appear to be offline. Check your internet connection.",
      isNetworkError: true,
    });
  }

  let attempt = 0;
  while (true) {
    attempt += 1;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const onExternalAbort = () => controller.abort();
    options.signal?.addEventListener("abort", onExternalAbort, { once: true });

    try {
      const response = await fetch(url, {
        method,
        headers:
          options.body !== undefined
            ? { "Content-Type": "application/json" }
            : undefined,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
        cache: "no-store",
      });

      clearTimeout(timer);
      options.signal?.removeEventListener("abort", onExternalAbort);

      let parsed: unknown = null;
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        parsed = await response.json().catch(() => null);
      }

      if (!response.ok) {
        const errShape = parsed as Partial<ApiErrorPayload> | null;
        const code = errShape?.error?.code || `HTTP_${response.status}`;
        const message =
          errShape?.error?.message ||
          `Request failed with status ${response.status}.`;
        const fields = errShape?.error?.fields;

        // Only retry transient 5xx on GET
        if (method === "GET" && response.status >= 500 && attempt <= maxRetries) {
          await sleep(250 * attempt);
          continue;
        }

        throw new ApiClientError({
          status: response.status,
          code,
          message,
          fields,
        });
      }

      return parsed as T;
    } catch (err) {
      clearTimeout(timer);
      options.signal?.removeEventListener("abort", onExternalAbort);

      if (err instanceof ApiClientError) {
        throw err;
      }

      const isAbort =
        err instanceof DOMException && err.name === "AbortError";

      if (options.signal?.aborted) {
        throw new ApiClientError({
          code: "ABORTED",
          message: "Request was cancelled.",
        });
      }

      if (method === "GET" && attempt <= maxRetries) {
        await sleep(250 * attempt);
        continue;
      }

      if (isAbort) {
        throw new ApiClientError({
          code: "TIMEOUT",
          message: "The request timed out. Please try again.",
          isTimeout: true,
        });
      }

      throw new ApiClientError({
        code: "NETWORK_ERROR",
        message: "Unable to reach the server. Check your connection and try again.",
        isNetworkError: true,
      });
    }
  }
}
