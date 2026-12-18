export const CATEGORIES = ["Snooker", "8-Ball Pool", "PS5", "Other Games"];
export const STATUSES = ["Available", "Occupied", "Reserved", "Maintenance"];
export type Station = { id: number; name: string; category: string; ratePaise: number; status: string; reservedFor?: number | null };

export function parseStation(b: any) {
  const name = String(b?.name ?? "").trim();
  const { category, status, ratePaise } = b ?? {};
  if (!name || name.length > 50 || !CATEGORIES.includes(category) || !STATUSES.includes(status) ||
      !Number.isInteger(ratePaise) || ratePaise <= 0 || ratePaise > 10_000_000) return null;
  return { name, category, status, ratePaise };
}
