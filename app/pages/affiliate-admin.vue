<script setup>
import {
  DEFAULT_WHATSAPP_MESSAGE_BODY,
  buildReferralLink,
  buildWhatsAppMessage,
  generatePromoCode,
  normalizePromoCode,
  validatePromoCode,
} from "#shared/affiliate.mjs";
import { loadStoredAffiliates, saveStoredAffiliates } from "~/utils/affiliates";

definePageMeta({ hideWhatsApp: true });
useSeoMeta({ title: "Affiliate dashboard | Assetar", robots: "noindex, nofollow" });

const PIN_STORAGE = "assetar_affiliate_admin_pin";

const pin = ref("");
const pinInput = ref("");
const lockError = ref("");
const unlocking = ref(false);
const affiliates = ref([]);
const origin = ref("");

const name = ref("");
const phone = ref("");
const customCode = ref("");
const messageBody = ref(DEFAULT_WHATSAPP_MESSAGE_BODY);
const formError = ref("");
const formNotice = ref("");
const saving = ref(false);
const copiedId = ref("");

async function unlock(candidate = pinInput.value) {
  lockError.value = "";
  unlocking.value = true;
  try {
    await $fetch("/api/affiliate-admin/unlock", { method: "POST", body: { pin: candidate } });
    pin.value = candidate;
    try {
      sessionStorage.setItem(PIN_STORAGE, candidate);
    } catch {}
  } catch (error) {
    lockError.value = error?.statusMessage || error?.data?.statusMessage || "Could not unlock.";
    try {
      sessionStorage.removeItem(PIN_STORAGE);
    } catch {}
  } finally {
    unlocking.value = false;
  }
}

onMounted(() => {
  origin.value = window.location.origin;
  affiliates.value = loadStoredAffiliates();
  let saved = "";
  try {
    saved = sessionStorage.getItem(PIN_STORAGE) || "";
  } catch {}
  if (saved) unlock(saved);
});

const sortedAffiliates = computed(() =>
  [...affiliates.value].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
);
const messagePreview = computed(() =>
  buildWhatsAppMessage({
    messageBody: messageBody.value,
    leadName: "Jane Doe",
    leadPhone: "+234 800 000 0000",
    affiliateCode: normalizePromoCode(customCode.value) || "SAMPLECODE",
  })
);
const linkPreview = computed(() => {
  const code = normalizePromoCode(customCode.value);
  return code ? buildReferralLink(origin.value, code) : "";
});

async function addAffiliate() {
  formError.value = "";
  formNotice.value = "";
  const trimmedName = name.value.trim();
  const body = messageBody.value.trim();
  if (!trimmedName) return (formError.value = "Name is required.");
  if (!body) return (formError.value = "WhatsApp message cannot be empty.");
  const taken = affiliates.value.map((a) => a.code);
  let code = normalizePromoCode(customCode.value);
  if (code) {
    const problem = validatePromoCode(code);
    if (problem) return (formError.value = problem);
    if (taken.includes(code)) return (formError.value = `Promo code "${code}" is already in use.`);
  } else {
    code = generatePromoCode(trimmedName, taken);
  }

  saving.value = true;
  try {
    await $fetch("/api/affiliate", {
      headers: { "x-admin-pin": pin.value },
      query: {
        action: "save_affiliate",
        affiliate_code: code,
        affiliate_name: trimmedName,
        affiliate_phone: phone.value.trim(),
        whatsapp_message_body: body,
      },
    });
  } catch (error) {
    formError.value = `Not saved: ${
      error?.statusMessage || error?.data?.statusMessage || "Google Sheets did not respond."
    } Please try again.`;
    return;
  } finally {
    saving.value = false;
  }

  affiliates.value = [
    ...affiliates.value,
    {
      id: crypto.randomUUID ? crypto.randomUUID() : `id_${Date.now()}`,
      name: trimmedName,
      phone: phone.value.trim(),
      code,
      whatsappMessageBody: body,
      createdAt: new Date().toISOString(),
    },
  ];
  saveStoredAffiliates(affiliates.value);
  formNotice.value = `Saved ${trimmedName} with code ${code}.`;
  name.value = "";
  phone.value = "";
  customCode.value = "";
  messageBody.value = DEFAULT_WHATSAPP_MESSAGE_BODY;
}

function copy(text, id) {
  navigator.clipboard.writeText(text).then(() => {
    copiedId.value = id;
    setTimeout(() => (copiedId.value = ""), 1500);
  });
}

function remove(id) {
  if (!window.confirm("Remove this affiliate from this browser's list? Their link keeps working.")) return;
  affiliates.value = affiliates.value.filter((a) => a.id !== id);
  saveStoredAffiliates(affiliates.value);
}
</script>

<template>
  <div class="admin-page">
    <form v-if="!pin" class="card lock" @submit.prevent="unlock()">
      <h1>Affiliate dashboard</h1>
      <p class="sub">Enter the PIN to create referral links.</p>
      <label class="field">
        <span>PIN</span>
        <input v-model="pinInput" type="password" autocomplete="current-password" required />
      </label>
      <p v-if="lockError" class="banner error" role="alert">{{ lockError }}</p>
      <button class="main-button" type="submit" :disabled="unlocking">
        {{ unlocking ? "Checking…" : "Unlock" }}
      </button>
    </form>

    <div v-else class="layout">
      <div class="card">
        <h1>Create affiliate</h1>
        <p class="sub">
          Each affiliate is saved to the Affiliates sheet in Google Sheets. Leads from their link go to the Leads sheet.
        </p>
        <form class="form" @submit.prevent="addAffiliate">
          <label class="field">
            <span>Name</span>
            <input v-model="name" type="text" autocomplete="off" required />
          </label>
          <label class="field">
            <span>Phone number</span>
            <input v-model="phone" type="tel" autocomplete="off" />
          </label>
          <label class="field">
            <span>Promo code <span class="optional">(optional)</span></span>
            <input v-model="customCode" type="text" autocomplete="off" spellcheck="false" placeholder="e.g. GEHGEH" />
            <small class="hint">Leave blank to generate one. Letters and numbers only.</small>
            <p v-if="linkPreview" class="link-preview"><code>{{ linkPreview }}</code></p>
          </label>
          <label class="field">
            <span>WhatsApp message</span>
            <textarea v-model="messageBody" rows="5" spellcheck="false" required />
            <small class="hint">
              Use <code>{name}</code> and <code>{phone}</code> for the lead's details. The line
              <code>Referral code: …</code> is always added at the end.
            </small>
          </label>
          <div class="preview">
            <span class="preview-label">Preview</span>
            <pre class="preview-text">{{ messagePreview }}</pre>
          </div>
          <p v-if="formError" class="banner error" role="alert">{{ formError }}</p>
          <p v-if="formNotice" class="banner ok">{{ formNotice }}</p>
          <button class="main-button" type="submit" :disabled="saving">
            {{ saving ? "Saving…" : customCode.trim() ? "Save affiliate" : "Generate code & save" }}
          </button>
        </form>
      </div>

      <div class="card wide">
        <div class="head">
          <h2>Affiliates</h2>
          <p class="sub tight">{{ sortedAffiliates.length }} on this device</p>
        </div>
        <p v-if="sortedAffiliates.length === 0" class="empty">
          No affiliates on this device yet. Affiliates created on another device are in the Affiliates sheet.
        </p>
        <div v-else class="table">
          <div class="row header">
            <div>Name</div>
            <div>Phone</div>
            <div>Code</div>
            <div>Link</div>
            <div />
          </div>
          <div v-for="a in sortedAffiliates" :key="a.id" class="row">
            <div>{{ a.name }}</div>
            <div class="mono">{{ a.phone || "—" }}</div>
            <div class="mono strong">{{ a.code }}</div>
            <div class="actions">
              <button class="outline-button small" type="button" @click="copy(buildReferralLink(origin, a.code), `link-${a.id}`)">
                {{ copiedId === `link-${a.id}` ? "Copied" : "Copy link" }}
              </button>
              <button class="outline-button small" type="button" @click="copy(a.code, `code-${a.id}`)">
                {{ copiedId === `code-${a.id}` ? "Copied" : "Copy code" }}
              </button>
            </div>
            <div class="end">
              <button class="text-btn" type="button" @click="remove(a.id)">Remove</button>
            </div>
          </div>
        </div>
        <p class="fineprint">Referral link format: <code>{{ origin }}/lead?ref=CODE</code></p>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.admin-page {
  min-height: 100vh;
  padding: 28px 16px 96px;
  background: linear-gradient(180deg, #f6fafc 0%, #ffffff 60%);
}
.layout {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(300px, 420px) 1fr;
  gap: 20px;
  align-items: start;
  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
}
.card {
  background: #fff;
  border: 1px solid #e6eef3;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 18px 40px rgba(4, 113, 166, 0.06);
  min-width: 0;
}
.lock {
  max-width: 420px;
  margin: 10vh auto 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
h1,
h2 {
  font-family: "Clash Display";
  margin: 0 0 8px;
}
h1 {
  font-size: 26px;
}
.sub {
  margin: 0 0 16px;
  color: #4b5563;
  line-height: 1.5;
  &.tight {
    margin: 0;
  }
}
.form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.field span {
  display: block;
  font-weight: 700;
  margin-bottom: 6px;
  color: #111827;
}
.optional {
  display: inline !important;
  font-weight: 400;
  color: #6b7280;
}
.field input,
.field textarea {
  width: 100%;
  box-sizing: border-box;
  border-radius: 12px;
  border: 1px solid #d7dee4;
  padding: 12px;
  font-size: 16px;
  font-family: inherit;
  outline: none;
  &:focus {
    border-color: #0471a6;
    box-shadow: 0 0 0 3px rgba(4, 113, 166, 0.15);
  }
}
.hint {
  display: block;
  margin-top: 6px;
  color: #6b7280;
  line-height: 1.45;
}
.link-preview {
  margin: 8px 0 0;
  word-break: break-all;
}
.preview {
  background: #f3f7fa;
  border-radius: 12px;
  padding: 12px;
  .preview-label {
    font-size: 12px;
    font-weight: 700;
    color: #6b7280;
    text-transform: uppercase;
  }
  .preview-text {
    margin: 6px 0 0;
    white-space: pre-wrap;
    font-family: inherit;
  }
}
.main-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 12px;
}
.empty {
  color: #6b7280;
  padding: 24px 0;
}
.table {
  display: flex;
  flex-direction: column;
  overflow-x: auto;
}
.row {
  display: grid;
  grid-template-columns: 1.2fr 1fr 1fr 1.6fr auto;
  gap: 12px;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #eef2f5;
  min-width: 640px;
  &.header {
    font-weight: 700;
    color: #6b7280;
    font-size: 13px;
  }
}
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 14px;
}
.strong {
  font-weight: 700;
}
.actions {
  display: flex;
  gap: 8px;
}
.outline-button.small {
  padding: 6px 12px;
  font-size: 13px;
  border-radius: 8px;
}
.text-btn {
  background: none;
  border: none;
  color: #b91c1c;
  font-weight: 600;
}
.fineprint {
  margin: 16px 0 0;
  color: #6b7280;
  font-size: 13px;
}
.banner {
  border-radius: 12px;
  padding: 12px;
  font-size: 14px;
  line-height: 1.45;
  margin: 0;
  &.error {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #7f1d1d;
  }
  &.ok {
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    color: #14532d;
  }
}
</style>
