"use client";

import * as Sentry from "@sentry/nextjs";
import NextError from "next/error";
import { useEffect } from "react";

/* Next's root error boundary: catches a crash the layout itself cannot render past. Reports it
   to Sentry (a no-op without NEXT_PUBLIC_SENTRY_DSN) and shows Next's own minimal error page. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
