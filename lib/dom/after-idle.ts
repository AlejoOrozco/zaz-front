const DEFAULT_IDLE_TIMEOUT_MS = 1200;

export function afterIdle(
  callback: () => void,
  timeoutMs = DEFAULT_IDLE_TIMEOUT_MS,
): () => void {
  if (typeof window === "undefined") return () => undefined;

  if (typeof window.requestIdleCallback === "function") {
    const idleId = window.requestIdleCallback(() => callback(), {
      timeout: timeoutMs,
    });
    return () => window.cancelIdleCallback(idleId);
  }

  const timeoutId = window.setTimeout(callback, 1);
  return () => window.clearTimeout(timeoutId);
}
