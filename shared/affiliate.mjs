// Affiliate referral helpers shared by the /lead and /affiliate-admin pages and the server proxy.

export const DEFAULT_WHATSAPP_MESSAGE_BODY = `Hi, I'd like to continue on WhatsApp.
Name: {name}
Phone: {phone}`;

export const APPS_SCRIPT_ACTIONS = ["lead", "get_affiliate", "save_affiliate"];

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function normalizePromoCode(raw) {
  return String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

export function validatePromoCode(code) {
  if (code.length < 2)
    return "Promo code must be at least 2 characters (letters and numbers only).";
  if (code.length > 24) return "Promo code must be 24 characters or fewer.";
  return null;
}

export function generatePromoCode(name, taken = [], random = Math.random) {
  const base =
    String(name || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "")
      .slice(0, 6) || "AFF";
  let code;
  let guard = 0;
  do {
    let suffix = "";
    for (let i = 0; i < 4; i++)
      suffix += CODE_CHARS[Math.floor(random() * CODE_CHARS.length)];
    code = `${base}${suffix}`;
    guard++;
  } while (taken.includes(code) && guard < 50);
  return code;
}

/** Editable body plus a fixed referral line that is always appended. */
export function buildWhatsAppMessage({ messageBody, leadName, leadPhone, affiliateCode }) {
  const body = String(messageBody || DEFAULT_WHATSAPP_MESSAGE_BODY).trim();
  const filled = body
    .replace(/\{name\}/gi, leadName || "")
    .replace(/\{phone\}/gi, leadPhone || "");
  const code = normalizePromoCode(affiliateCode);
  return code ? `${filled}\nReferral code: ${code}` : filled;
}

export function buildWhatsAppUrl({ phone, fallbackUrl, ...message }) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits) {
    const url = new URL(`https://wa.me/${digits}`);
    url.searchParams.set("text", buildWhatsAppMessage(message));
    return url.toString();
  }
  return fallbackUrl || "https://wa.link/assetartrade";
}

export function buildReferralLink(origin, code) {
  return `${String(origin || "").replace(/\/$/, "")}/lead?ref=${encodeURIComponent(
    normalizePromoCode(code)
  )}`;
}

/** Builds the Apps Script GET URL, keeping only the fields each action uses. */
export function buildAppsScriptUrl(webAppUrl, secret, params) {
  const action = String(params?.action || "").toLowerCase();
  if (!APPS_SCRIPT_ACTIONS.includes(action)) throw new Error("Unsupported action.");
  const fields = {
    lead: ["affiliate_code", "affiliate_name", "lead_name", "lead_phone", "landing_page", "notes"],
    get_affiliate: ["affiliate_code"],
    save_affiliate: ["affiliate_code", "affiliate_name", "affiliate_phone", "whatsapp_message_body"],
  }[action];
  const url = new URL(webAppUrl);
  url.searchParams.set("action", action);
  for (const key of fields) {
    const value = String(params[key] ?? "").slice(0, 2000);
    url.searchParams.set(key, key === "affiliate_code" ? normalizePromoCode(value) : value);
  }
  if (secret) url.searchParams.set("secret", secret);
  return url.toString();
}
