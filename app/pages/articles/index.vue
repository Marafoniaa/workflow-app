<script setup lang="ts">
import { helpCategories, helpArticles } from '~/utils/helpArticles'

definePageMeta({ layout: 'public' })

useSeoMeta({
  title: 'Статьи и инструкции',
  description: 'Полный каталог инструкций и руководств по работе в системе WorkFlow.',
  ogTitle: 'Статьи и инструкции — WorkFlow',
  ogDescription: 'Пошаговые руководства по созданию, отслеживанию и закрытию заявок в WorkFlow.',
  ogType: 'website',
  ogUrl: 'http://localhost:3000/articles'
})

useHead({
  link: [{ rel: 'canonical', href: 'http://localhost:3000/articles' }]
})

const route = useRoute()
const searchQuery = ref('')
const selectedCategory = ref<string>(String(route.query.category || ''))

const filteredArticles = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return helpArticles.filter((a) => {
    const matchesCat = !selectedCategory.value || a.categoryId === selectedCategory.value
    const matchesQuery =
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q)
    return matchesCat && matchesQuery
  })
})
</script>

<template>
  <div class="public-page container">
    <div class="page-head">
      <h1 class="page-title">Статьи и инструкции</h1>
      <p class="page-sub">Найдите ответ или отправьте обращение</p>
    </div>

    <div class="card search-card">
      <label class="field-label" for="articles-search">Поиск</label>
      <input
        id="articles-search"
        v-model="searchQuery"
        type="text"
        class="input"
        placeholder="Поиск по базе знаний"
      />
    </div>

    <section class="categories-grid">
      <div
        v-for="cat in helpCategories"
        :key="cat.id"
        class="card cat-card"
        :class="{ 'cat-active': selectedCategory === cat.id }"
      >
        <h2 class="cat-title">{{ cat.title }}</h2>
        <p class="cat-desc">{{ cat.description }}</p>
        <button
          type="button"
          class="cat-btn"
          @click="selectedCategory = selectedCategory === cat.id ? '' : cat.id"
        >
          {{ selectedCategory === cat.id ? 'Показать все' : 'Открыть' }}
        </button>
      </div>
    </section>

    <section class="articles-section">
      <h2 class="section-title">Все статьи</h2>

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

.cat-active {
  border-color: var(--border-focus);
}

.cat-title {
  font-size: 17px;
}

.cat-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.cat-btn {
  background: transparent;
  border: none;
  color: #B49EFF;
  font-size: 13px;
  font-weight: 500;
  padding: 0;
  text-align: left;
  cursor: pointer;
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
