export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event);
  const origin = (
    config.public.siteUrl ||
    getRequestURL(event).origin ||
    "https://assetar.co"
  ).replace(/\/+$/, "");

  setHeader(event, "Content-Type", "text/plain; charset=utf-8");

  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /affiliate-admin",
    "Disallow: /lead",
    "Disallow: /api/",
    "",
    `Sitemap: ${origin}/sitemap.xml`,
    "",
  ].join("\n");
});
