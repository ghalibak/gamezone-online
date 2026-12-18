type T = { startedAt: Date | string; pausedAt: Date | string | null; pausedMs: number; ratePaise: number };
export function activeMs(s: T, now = Date.now()) {
  const end = s.pausedAt ? +new Date(s.pausedAt) : now;
  return Math.max(0, end - +new Date(s.startedAt) - s.pausedMs);
}
// Billed per started minute, minimum one minute
export const charge = (s: T, now = Date.now()) =>
  Math.round((Math.max(1, Math.ceil(activeMs(s, now) / 60000)) * s.ratePaise) / 60);
export const inr = (paise: number) => (paise / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" });
