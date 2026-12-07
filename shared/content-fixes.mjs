import { fixDeadWhatsAppLinks } from "./whatsapp.mjs";

// The contact email moved from the Gmail address to Support@assetar.co.
const OLD_EMAIL = "assetar.co@gmail.com";
export const CONTACT_EMAIL = "Support@assetar.co";

function swapEmail(value) {
  if (Array.isArray(value)) return value.map(swapEmail);
  if (value && typeof value === "object")
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, swapEmail(v)]));
  if (typeof value !== "string") return value;
  if (value.toLowerCase() === OLD_EMAIL) return CONTACT_EMAIL;
  if (value.toLowerCase() === `mailto:${OLD_EMAIL}`) return `mailto:${CONTACT_EMAIL}`;
  return value;
}

/** Corrections applied to CMS content before it is rendered; returns a copy. */
export function fixContent(content) {
  return swapEmail(fixDeadWhatsAppLinks(content));
}
