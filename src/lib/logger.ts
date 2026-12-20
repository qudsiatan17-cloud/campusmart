import "server-only";

/**
 * Structured server logging (M4.4): one JSON line per event so logs can be
 * shipped to any collector. Never log secrets, passwords or session tokens.
 */
export function logEvent(
  event: string,
  fields: Record<string, string | number | boolean | null> = {}
): void {
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      level: "info",
      event,
      ...fields,
    })
  );
}

/** Run an async operation, log its duration, and flag slow operations. */
export async function timed<T>(
  event: string,
  operation: () => Promise<T>,
  slowMs = 500
): Promise<T> {
  const started = performance.now();
  try {
    return await operation();
  } finally {
    const durationMs = Math.round(performance.now() - started);
    logEvent(event, { durationMs, slow: durationMs >= slowMs });
  }
}
