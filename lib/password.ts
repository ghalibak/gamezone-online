import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
export function hash(pw: string, salt = randomBytes(16).toString("hex")) {
  return `${salt}:${scryptSync(pw, salt, 64).toString("hex")}`;
}
export const verify = (pw: string, stored: string) =>
  timingSafeEqual(Buffer.from(hash(pw, stored.split(":")[0])), Buffer.from(stored));
