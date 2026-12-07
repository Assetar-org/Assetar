// The wa.link short links the site was built with no longer exist ("Link not found").
// Any CMS link still pointing at one is swapped for a direct wa.me link before the page renders.
const PHONE = "2348062404114";
const wa = (text) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;

export const WHATSAPP_TRADE_URL = wa("Hi Assetar. I just came from your site and I want to trade.");
export const WHATSAPP_CONSULTATION_URL = wa("Hi Assetar. I want a Free Crypto Privacy Consultation.");

const DEAD_LINKS = {
  "wa.link/assetartrade": WHATSAPP_TRADE_URL,
  "wa.link/assetarconsultation": WHATSAPP_CONSULTATION_URL,
};

export function replaceDeadWhatsAppLink(href) {
  if (typeof href !== "string") return href;
  try {
    const url = new URL(href.trim());
    const key = `${url.hostname.replace(/^www\./, "")}${url.pathname.replace(/\/+$/, "")}`.toLowerCase();
    return DEAD_LINKS[key] || href;
  } catch {
    return href;
  }
}

/** Returns a copy of the content with every dead wa.link href replaced. */
export function fixDeadWhatsAppLinks(value) {
  if (Array.isArray(value)) return value.map(fixDeadWhatsAppLinks);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, k === "href" ? replaceDeadWhatsAppLink(v) : fixDeadWhatsAppLinks(v)])
    );
  return value;
}
