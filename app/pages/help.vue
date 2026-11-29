<script setup lang="ts">
import { helpCategories, helpArticles } from '~/utils/helpArticles'

definePageMeta({ layout: 'public' })

useSeoMeta({
  title: 'Центр помощи',
  description: 'База знаний WorkFlow: инструкции по началу работы, отслеживанию статусов заявок, комментариям и срокам SLA.',
  ogTitle: 'Центр помощи — WorkFlow',
  ogDescription: 'Найдите ответ в базе знаний или отправьте обращение в службу поддержки WorkFlow.',
  ogType: 'website',
  ogUrl: 'http://localhost:3000/help'
})

useHead({
  link: [{ rel: 'canonical', href: 'http://localhost:3000/help' }]
})

const searchQuery = ref('')

const filteredArticles = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return helpArticles
  return helpArticles.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      a.categoryTitle.toLowerCase().includes(q)
  )
})
</script>

<template>
  <div class="public-page container">
    <div class="page-head">
      <h1 class="page-title">Центр помощи</h1>
      <p class="page-sub">Найдите ответ или отправьте обращение</p>
    </div>

    <div class="card search-card">
      <label class="field-label" for="help-search">Поиск</label>
      <input
        id="help-search"
        v-model="searchQuery"
        type="text"
        class="input"
        placeholder="Поиск по базе знаний"
      />
    </div>

    <section class="categories-grid">
      <div v-for="cat in helpCategories" :key="cat.id" class="card cat-card">
        <h2 class="cat-title">{{ cat.title }}</h2>
        <p class="cat-desc">{{ cat.description }}</p>
        <NuxtLink :to="`/articles?category=${cat.id}`" class="cat-link">
          Открыть
        </NuxtLink>
      </div>
    </section>

    <section class="articles-section">
      <h2 class="section-title">Популярные инструкции</h2>

      <div class="articles-list">
        <NuxtLink
          v-for="article in filteredArticles"
          :key="article.slug"
          :to="`/articles/${article.slug}`"
          class="card article-row"
        >
          <h3 class="article-title">{{ article.title }}</h3>
          <span class="article-meta">{{ article.categoryTitle }} · {{ article.readTime }}</span>
        </NuxtLink>
      </div>
    </section>

    <div>
      <NuxtLink to="/requests?create=1" class="btn btn-primary">Создать заявку</NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.public-page {
  padding-top: 40px;
  padding-bottom: 64px;
  display: flex;
  flex-direction: column;
  gap: 24px;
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

.categories-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.cat-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cat-title {
  font-size: 17px;
}

.cat-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.cat-link {
  font-size: 13px;
  color: #B49EFF;
  font-weight: 500;
}

.section-title {
  font-size: 18px;
  margin-bottom: 14px;
}

.articles-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.article-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px 20px;
  transition: border-color 0.2s, transform 0.15s;
}

.article-row:hover {
  border-color: var(--border-focus);
  transform: translateY(-1px);
}

.article-title {
  font-size: 16px;
}

.article-meta {
  font-size: 13px;
  color: var(--text-secondary);
}

@media (max-width: 850px) {
  .categories-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .categories-grid {
    grid-template-columns: 1fr;
  }
}
</style>
