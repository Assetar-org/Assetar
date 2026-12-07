export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  if (!config.affiliateAdminPin)
    throw createError({
      statusCode: 503,
      statusMessage: "The affiliate dashboard is locked until AFFILIATE_ADMIN_PIN is set on the server.",
    });
  const body = await readBody(event).catch(() => ({}));
  if (!pinMatches(config.affiliateAdminPin, body?.pin))
    throw createError({ statusCode: 401, statusMessage: "Incorrect PIN." });
  return { ok: true };
});
