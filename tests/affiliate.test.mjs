import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAppsScriptUrl,
  buildReferralLink,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  generatePromoCode,
  normalizePromoCode,
  validatePromoCode,
} from "../shared/affiliate.mjs";
import { resources } from "../shared/resources.mjs";

test("promo codes are normalised and validated", () => {
  assert.equal(normalizePromoCode(" geh-geh 1 "), "GEHGEH1");
  assert.match(validatePromoCode("A"), /at least 2/);
  assert.match(validatePromoCode("A".repeat(25)), /24 characters/);
  assert.equal(validatePromoCode("GEHGEH"), null);
});

test("generated codes avoid taken codes", () => {
  let n = 0;
  const random = () => [0, 0, 0, 0, 0.99, 0.99, 0.99, 0.99][n++ % 8];
  assert.equal(generatePromoCode("Ada Obi", ["ADAOBIAAAA"], random), "ADAOBI9999");
  assert.match(generatePromoCode(""), /^AFF[A-Z0-9]{4}$/);
});

test("WhatsApp message always ends with the referral code", () => {
  const text = buildWhatsAppMessage({
    messageBody: "Hi, I'm {name} ({phone})",
    leadName: "Tobi",
    leadPhone: "0800",
    affiliateCode: "gehgeh",
  });
  assert.equal(text, "Hi, I'm Tobi (0800)\nReferral code: GEHGEH");
  const url = new URL(buildWhatsAppUrl({ phone: "+234 806 240 4114", leadName: "T", affiliateCode: "X1" }));
  assert.equal(url.pathname, "/2348062404114");
  assert.match(url.searchParams.get("text"), /Referral code: X1$/);
});

test("referral links point at /lead", () => {
  assert.equal(buildReferralLink("https://assetar.co/", "ab c"), "https://assetar.co/lead?ref=ABC");
});

test("Apps Script URLs only forward known actions and fields", () => {
  const url = new URL(
    buildAppsScriptUrl("https://script.google.com/macros/s/x/exec", "s3", {
      action: "LEAD",
      affiliate_code: "ab-1",
      lead_name: "Tobi",
      evil: "1",
    })
  );
  assert.equal(url.searchParams.get("action"), "lead");
  assert.equal(url.searchParams.get("affiliate_code"), "AB1");
  assert.equal(url.searchParams.get("secret"), "s3");
  assert.equal(url.searchParams.get("evil"), null);
  assert.throws(() => buildAppsScriptUrl("https://x.y/", "", { action: "delete" }));
});

test("every resource links to an https page", () => {
  assert.ok(resources.length >= 2);
  for (const r of resources) {
    assert.ok(r.title && r.description && r.cta);
    assert.equal(new URL(r.href).protocol, "https:");
  }
});

test("dead wa.link links become direct WhatsApp links", async () => {
  const { fixDeadWhatsAppLinks, replaceDeadWhatsAppLink, WHATSAPP_TRADE_URL, WHATSAPP_CONSULTATION_URL } =
    await import("../shared/whatsapp.mjs");
  assert.equal(replaceDeadWhatsAppLink("https://wa.link/assetartrade"), WHATSAPP_TRADE_URL);
  assert.equal(replaceDeadWhatsAppLink("http://www.WA.link/AssetarConsultation/"), WHATSAPP_CONSULTATION_URL);
  assert.equal(replaceDeadWhatsAppLink("https://wa.link/other"), "https://wa.link/other");
  assert.equal(replaceDeadWhatsAppLink("/about"), "/about");
  const input = { site: { tradeLink: { label: "Go", href: "https://wa.link/assetartrade" } }, list: [{ href: "https://wa.link/assetarconsultation" }] };
  const out = fixDeadWhatsAppLinks(input);
  assert.equal(out.site.tradeLink.href, WHATSAPP_TRADE_URL);
  assert.equal(out.list[0].href, WHATSAPP_CONSULTATION_URL);
  assert.equal(input.site.tradeLink.href, "https://wa.link/assetartrade");
  assert.equal(new URL(WHATSAPP_TRADE_URL).searchParams.get("text"), "Hi Assetar. I just came from your site and I want to trade.");
  const snapshot = (await import("../shared/content.json", { with: { type: "json" } })).default;
  assert.ok(!JSON.stringify(snapshot).includes("wa.link"));
});

test("the old Gmail contact becomes Support@assetar.co", async () => {
  const { fixContent } = await import("../shared/content-fixes.mjs");
  const out = fixContent({
    site: { contacts: [{ label: "assetar.co@gmail.com", href: "mailto:assetar.co@gmail.com" }, { label: "+234", href: "tel:+234" }] },
  });
  assert.deepEqual(out.site.contacts[0], { label: "Support@assetar.co", href: "mailto:Support@assetar.co" });
  assert.deepEqual(out.site.contacts[1], { label: "+234", href: "tel:+234" });
});
