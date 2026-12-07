<script setup>
import { resources } from "#shared/resources.mjs";

useSeoMeta({
  title: "Crypto Resources | Assetar Exchange",
  description:
    "Free crypto privacy and safety guides from Assetar: protect your identity, your wallets and your funds.",
});
</script>
<template>
  <div>
    <NavBar />
    <main class="resources-page">
      <header class="intro">
        <h5>Crypto Resources</h5>
        <h1>Free guides to keep your crypto private and safe</h1>
        <p>
          Practical PDFs from the Assetar team. Pick a guide, enter your details
          and we'll send it to you.
        </p>
      </header>
      <section class="grid" aria-label="Free guides">
        <article v-for="item in resources" :id="item.id" :key="item.id" class="card">
          <span class="tag">{{ item.tag }}</span>
          <h2>{{ item.title }}</h2>
          <p>{{ item.description }}</p>
          <a class="main-button" :href="item.href" target="_blank" rel="noopener">
            {{ item.cta }}
          </a>
        </article>
      </section>
    </main>
    <FooterSect />
  </div>
</template>
<style lang="scss" scoped>
@use "~/assets/styles/partials/variables" as v;
.resources-page {
  width: 90%;
  max-width: 1100px;
  margin: 0 auto;
  padding: 4rem 0 5rem;
}
.intro {
  max-width: 720px;
  margin-bottom: 2.5rem;
  h5 {
    color: #0471a6;
    margin: 0 0 0.75rem;
    font-size: 1rem;
  }
  h1 {
    font-family: "Clash Display";
    color: #2e2f35;
    font-size: 2.75rem;
    line-height: 1.15;
    margin: 0 0 1rem;
  }
  p {
    color: #5d6162;
    font-size: 1.125rem;
    line-height: 1.6;
    margin: 0;
  }
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}
.card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1.75rem;
  border: 1px solid #dfe7f2;
  border-radius: 1rem;
  background: #f9fbfc;
  .tag {
    align-self: flex-start;
    font-size: 0.8rem;
    font-weight: 700;
    color: #0471a6;
    background: #e6f2f8;
    padding: 0.3rem 0.7rem;
    border-radius: 999px;
  }
  h2 {
    font-family: "Clash Display";
    font-size: 1.5rem;
    margin: 0;
    color: #2e2f35;
  }
  p {
    color: #5d6162;
    line-height: 1.6;
    margin: 0 0 0.5rem;
    flex: 1;
  }
  .main-button {
    text-decoration: none;
    align-self: flex-start;
  }
}
@media #{v.$media-mobile} {
  .resources-page {
    padding: 2.5rem 0 4rem;
  }
  .intro h1 {
    font-size: 2rem;
  }
  .card .main-button {
    align-self: stretch;
  }
}
</style>
