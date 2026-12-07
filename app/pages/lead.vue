<script setup>
import {
  buildWhatsAppUrl,
  normalizePromoCode,
} from "#shared/affiliate.mjs";
import { findStoredAffiliate } from "~/utils/affiliates";

definePageMeta({ hideWhatsApp: true });
useSeoMeta({
  title: "Continue on WhatsApp | Assetar Exchange",
  robots: "noindex",
});

const REF_STORAGE = "assetar_pending_ref";
const route = useRoute();
const config = useRuntimeConfig();

const leadName = ref("");
const leadPhone = ref("");
const affiliateCode = ref("");
const affiliateName = ref("");
const messageBody = ref("");
const status = ref("idle");
const errorMessage = ref("");

async function loadAffiliate(code) {
  const local = findStoredAffiliate(code);
  affiliateName.value = local?.name || "";
  messageBody.value = local?.whatsappMessageBody || "";
  if (messageBody.value) return;
  try {
    const data = await $fetch("/api/affiliate", {
      query: { action: "get_affiliate", affiliate_code: code },
    });
    if (data?.whatsapp_message_body) messageBody.value = String(data.whatsapp_message_body);
    if (data?.affiliate_name && !affiliateName.value) affiliateName.value = String(data.affiliate_name);
  } catch {
    // The default message is used on submit.
  }
}

function applyRef() {
  const raw = Array.isArray(route.query.ref) ? route.query.ref[0] : route.query.ref;
  let code = normalizePromoCode(raw);
  try {
    if (code) sessionStorage.setItem(REF_STORAGE, code);
    else code = normalizePromoCode(sessionStorage.getItem(REF_STORAGE));
  } catch {
    // Storage can be blocked; the code from the URL still works.
  }
  affiliateCode.value = code;
  if (code) loadAffiliate(code);
}

onMounted(applyRef);
watch(() => route.query.ref, applyRef);

const canSubmit = computed(
  () =>
    status.value !== "submitting" &&
    leadName.value.trim().length > 1 &&
    leadPhone.value.replace(/\D/g, "").length > 5 &&
    normalizePromoCode(affiliateCode.value).length > 0
);

async function onSubmit() {
  errorMessage.value = "";
  const code = normalizePromoCode(affiliateCode.value);
  if (!code) {
    errorMessage.value = "Missing referral code. Open the link your referrer shared with you.";
    return;
  }
  status.value = "submitting";
  try {
    await $fetch("/api/affiliate", {
      query: {
        action: "lead",
        affiliate_code: code,
        affiliate_name: affiliateName.value.trim(),
        lead_name: leadName.value.trim(),
        lead_phone: leadPhone.value.trim(),
        landing_page: window.location.href,
      },
    });
  } catch (error) {
    status.value = "idle";
    errorMessage.value =
      error?.statusMessage || error?.data?.statusMessage || "Something went wrong. Please try again.";
    return;
  }
  window.location.assign(
    buildWhatsAppUrl({
      phone: config.public.whatsappPhone,
      messageBody: messageBody.value,
      leadName: leadName.value.trim(),
      leadPhone: leadPhone.value.trim(),
      affiliateCode: code,
    })
  );
}
</script>

<template>
  <div class="lead-page">
    <div class="card">
      <NuxtLink to="/" class="home">Assetar</NuxtLink>
      <h1>Continue on WhatsApp</h1>
      <p class="sub">
        Add your details so we can match this conversation to the right referral.
      </p>
      <form class="form" @submit.prevent="onSubmit">
        <label class="field">
          <span>Your name</span>
          <input v-model="leadName" type="text" autocomplete="name" required />
        </label>
        <label class="field">
          <span>Your phone number</span>
          <input v-model="leadPhone" type="tel" autocomplete="tel" inputmode="tel" required />
        </label>
        <label class="field">
          <span>Referral code</span>
          <input v-model="affiliateCode" type="text" autocomplete="off" spellcheck="false" required />
          <small class="hint">Filled in automatically when you use a referral link.</small>
        </label>
        <p v-if="affiliateName" class="meta">
          Referred by <strong>{{ affiliateName }}</strong>
        </p>
        <p v-if="errorMessage" class="banner error" role="alert">{{ errorMessage }}</p>
        <button class="main-button submit" type="submit" :disabled="!canSubmit">
          {{ status === "submitting" ? "Sending…" : "Submit & open WhatsApp" }}
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped lang="scss">
.lead-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px 80px;
  background: linear-gradient(180deg, #f6fafc 0%, #ffffff 55%);
}
.card {
  width: 100%;
  max-width: 520px;
  background: #fff;
  border: 1px solid #e6eef3;
  border-radius: 16px;
  padding: 28px 24px;
  box-shadow: 0 18px 40px rgba(4, 113, 166, 0.08);
}
.home {
  font-family: "Clash Display";
  font-weight: 600;
  color: #0471a6;
  text-decoration: none;
}
h1 {
  font-family: "Clash Display";
  font-size: 28px;
  margin: 12px 0 8px;
}
.sub {
  margin: 0 0 18px;
  color: #4b5563;
  line-height: 1.5;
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
.field input {
  width: 100%;
  box-sizing: border-box;
  border-radius: 12px;
  border: 1px solid #d7dee4;
  padding: 12px;
  font-size: 16px;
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
}
.meta {
  margin: 0;
  color: #374151;
}
.submit {
  width: 100%;
  margin-top: 6px;
  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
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
}
</style>
