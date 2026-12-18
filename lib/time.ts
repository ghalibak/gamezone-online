// The server runs in UTC, so "today" and clock times are worked out in the cafe's own time zone
export const TZ = process.env.APP_TZ || "Asia/Kolkata";

const parts = (d: Date) => Object.fromEntries(new Intl.DateTimeFormat("en-US", {
  timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
}).formatToParts(d).map(p => [p.type, p.value]));

const offset = (d: Date) => {
  const p = parts(d);
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(+d / 1000) * 1000;
};
/** Start of a "YYYY-MM-DD" day in the cafe time zone */
export function zonedMidnight(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  const guess = Date.UTC(y, m - 1, d);
  return new Date(guess - offset(new Date(guess - offset(new Date(guess)))));
}
export const ymd = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
