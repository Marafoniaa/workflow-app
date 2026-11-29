<script setup lang="ts">
import { faqItems } from '~/utils/helpArticles'

definePageMeta({ layout: 'public' })

useSeoMeta({
  title: 'Частые вопросы (FAQ)',
  description: 'Ответы на популярные вопросы о создании заявок, статусах обращений, SLA и подтверждении решений в WorkFlow.',
  ogTitle: 'Частые вопросы (FAQ) — WorkFlow',
  ogDescription: 'Ответы на популярные вопросы о работе с сервисными заявками в WorkFlow.',
  ogType: 'website',
  ogUrl: 'http://localhost:3000/faq'
})

useHead({
  link: [{ rel: 'canonical', href: 'http://localhost:3000/faq' }]
})

const searchQuery = ref('')

const filteredFaq = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return faqItems
  return faqItems.filter(
    (item) =>
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q)
  )
})
</script>

<template>
  <div class="public-page container">
    <div class="page-head">
      <h1 class="page-title">Частые вопросы</h1>
      <p class="page-sub">Ответы о работе с сервисными заявками</p>
    </div>

    <div class="card search-card">
      <label class="field-label" for="faq-search">Поиск по вопросам</label>
      <input
        id="faq-search"
        v-model="searchQuery"
        type="text"
        class="input"
        placeholder="Что вы хотите узнать?"
      />
    </div>

    <div v-if="filteredFaq.length === 0" class="card empty-box">
      По вашему запросу ничего не найдено.
    </div>

    <div v-else class="faq-list">
      <article v-for="item in filteredFaq" :key="item.id" class="card faq-card">
        <h2 class="faq-q">{{ item.question }}</h2>
        <p class="faq-a">{{ item.answer }}</p>
      </article>
    </div>
  </div>
</template>

<style scoped>
.public-page {
  padding-top: 40px;
  padding-bottom: 64px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-title {
  font-size: 32px;
  margin-bottom: 6px;
}

.page-sub {
  color: var(--text-secondary);
  font-size: 15px;
}

.search-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.faq-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.faq-card {
  padding: 20px 24px;
}

.faq-q {
  font-size: 17px;
  margin-bottom: 8px;
}

.faq-a {
  font-size: 14px;
  color: var(--text-secondary);
}

.empty-box {
  text-align: center;
  color: var(--text-secondary);
  padding: 32px;
}
</style>
