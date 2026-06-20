"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body className="flex min-h-screen items-center justify-center bg-background p-4">
        <div className="text-center">
          <h1 className="mb-4 text-6xl font-bold text-muted-foreground/20">500</h1>
          <h2 className="mb-2 text-2xl font-semibold">Critical error</h2>
          <p className="mb-8 text-muted-foreground">
            A critical error occurred. Please refresh the page.
          </p>
          <button
            onClick={reset}
            className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
          >
            Refresh page
          </button>
        </div>
      </body>
    </html>
  );
}
