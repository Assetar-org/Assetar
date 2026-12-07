export default defineNuxtConfig({
  compatibilityDate: "2026-11-12",
  devtools: { enabled: false },
  css: [
    "~/assets/main.css",
    "~/assets/styles/global.scss",
    "~/assets/styles/hamburgers.css",
    "~/assets/styles/pages.scss",
  ],
  nitro: { preset: "node-server" },
  runtimeConfig: {
    strapiUrl: "",
    strapiToken: "",
    // Local previews use the migrated snapshot; production requires published CMS content.
    contentSource: "cms",
    // Affiliate referrals (/lead, /affiliate-admin) log to this Google Apps Script web app.
    appsScriptLeadUrl:
      "https://script.google.com/macros/s/AKfycbyExYvfkXJAwQZFDgwBo14kxWy4fROVO_mlfwsCoFEniiFe2O-P7BhMVJaZ91-1_m0h/exec",
    appsScriptSecret: "",
    // /affiliate-admin stays locked until this is set (NUXT_AFFILIATE_ADMIN_PIN).
    affiliateAdminPin: "",
    public: { siteUrl: "", strapiMediaUrl: "", whatsappPhone: "2348062404114" },
  },
  app: {
    head: {
      htmlAttrs: { lang: "en" },
      link: [{ rel: "icon", href: "/favicon.ico" }],
      meta: [{ name: "format-detection", content: "telephone=no" }],
    },
  },
});
