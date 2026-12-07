import { buildAppsScriptUrl, APPS_SCRIPT_ACTIONS } from "#shared/affiliate.mjs";

// Proxies affiliate actions to the Google Apps Script that writes the Leads and Affiliates sheets.
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  const query = getQuery(event);
  const action = String(query.action || "").toLowerCase();
  if (!APPS_SCRIPT_ACTIONS.includes(action))
    throw createError({ statusCode: 400, statusMessage: "Unsupported action." });
  if (!config.appsScriptLeadUrl)
    throw createError({ statusCode: 503, statusMessage: "Lead sheet is not connected." });
  if (action === "save_affiliate" && !pinMatches(config.affiliateAdminPin, getHeader(event, "x-admin-pin")))
    throw createError({ statusCode: 401, statusMessage: "Admin PIN required." });

  const url = buildAppsScriptUrl(config.appsScriptLeadUrl, config.appsScriptSecret, { ...query, action });
  let text;
  try {
    text = await $fetch(url, { responseType: "text", timeout: 20000, retry: 1 });
  } catch {
    throw createError({ statusCode: 502, statusMessage: "Google Sheets did not respond." });
  }
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw createError({ statusCode: 502, statusMessage: "Google Sheets returned an unexpected response." });
  }
  setHeader(event, "cache-control", "no-store");
  return json;
});
