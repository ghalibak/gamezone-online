import { db } from "./db";

// Adds the starting stations once, so stations you delete later stay deleted
export async function ensureSeed() {
  const s = await db.setting.upsert({ where: { id: 1 }, update: {}, create: {} });
  if (s.seeded) return;
  if (!(await db.setting.updateMany({ where: { id: 1, seeded: false }, data: { seeded: true } })).count) return;
  const defaults: [string, string, number][] = [
    ["Pool Table 1", "8-Ball Pool", 20000], ["Pool Table 2", "8-Ball Pool", 20000], ["Snooker Table 1", "Snooker", 30000],
    ...[1, 2, 3, 4].map(n => [`PS5 0${n}`, "PS5", 15000] as [string, string, number]),
  ];
  for (const [name, category, ratePaise] of defaults)
    await db.station.upsert({ where: { name }, update: {}, create: { name, category, ratePaise } });
}
