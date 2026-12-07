import { timingSafeEqual } from "node:crypto";

export function pinMatches(expected, given) {
  const a = Buffer.from(String(expected || ""));
  const b = Buffer.from(String(given || ""));
  return a.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}
