import { normalizePromoCode } from "#shared/affiliate.mjs";

// The admin dashboard keeps its list of affiliates in this browser; the Affiliates
// sheet in Google Sheets is the shared copy the /lead page reads from.
const STORAGE_KEY = "assetar_affiliates_v1";

export function loadStoredAffiliates() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredAffiliates(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Storage full or blocked: the sheet still has the affiliate.
  }
}

export function findStoredAffiliate(code) {
  const normalized = normalizePromoCode(code);
  return loadStoredAffiliates().find((a) => a.code === normalized);
}
