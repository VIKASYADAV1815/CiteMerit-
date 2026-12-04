import * as Sentry from "@sentry/nextjs";

/*
 * Server and edge error tracking. A no-op until NEXT_PUBLIC_SENTRY_DSN is set (see
 * .env.example) — until then this changes nothing. Sentry DSNs are not secret (they only accept
 * events, like a webhook address), so it is safe to read from a public env var here too.
 */
export async function register() {
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
    tracesSampleRate: 0.1,
    enabled: process.env.NODE_ENV === "production",
  });
}

export const onRequestError = Sentry.captureRequestError;
