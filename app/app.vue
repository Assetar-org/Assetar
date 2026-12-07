<script setup>
import { buildMarketingHead, buildTrackingHead } from "#shared/head.mjs";
const { data, error } = await useAsyncData("site-content", () =>
  $fetch("/api/content")
);
if (error.value)
  throw createError({
    statusCode: 503,
    statusMessage:
      "Content is temporarily unavailable. Please try again shortly.",
  });
const content = useState("site-content", () => data.value);
const tracking = useRuntimeConfig().public.tracking;
useHead(() =>
  buildMarketingHead(content.value.site.marketing, tracking.snapchatPixelIds)
);
useHead(() => buildTrackingHead(tracking, content.value.site.marketing));
const route = useRoute();
</script>
<template>
  <NuxtPage />
  <WhatsAppButton v-if="!route.meta.hideWhatsApp" />
</template>
