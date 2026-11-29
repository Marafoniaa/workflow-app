<script setup lang="ts">
import { helpArticles } from '~/utils/helpArticles'

definePageMeta({ layout: 'public' })

const route = useRoute()
const slug = String(route.params.slug || '')
const article = helpArticles.find((a) => a.slug === slug)

if (!article) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Статья не найдена'
  })
}

const canonicalUrl = `http://localhost:3000/articles/${article.slug}`

useSeoMeta({
  title: article.title,
  description: article.summary,
  ogTitle: `${article.title} — WorkFlow`,
  ogDescription: article.summary,
  ogType: 'article',
  ogUrl: canonicalUrl
})

useHead({
  link: [{ rel: 'canonical', href: canonicalUrl }]
})

const helpfulVote = ref<'yes' | 'no' | null>(null)
</script>

<template>
  <article v-if="article" class="article-page container">
    <div class="article-head">
      <h1 class="article-title">{{ article.title }}</h1>
      <p class="article-meta">{{ article.categoryTitle }} · {{ article.updatedAt }}</p>
    </div>

    <div class="card article-body">
      <section v-for="step in article.steps" :key="step.heading" class="step-block">
        <h2 class="step-title">{{ step.heading }}</h2>
        <p class="step-text">{{ step.body }}</p>
      </section>

      <div class="feedback-box">
        <p class="feedback-label">Была ли статья полезна?</p>
        <div class="feedback-btns">
          <button
            type="button"
            class="btn btn-sm"
            :class="helpfulVote === 'yes' ? 'btn-primary' : 'btn-secondary'"
            @click="helpfulVote = 'yes'"
          >
            Да
          </button>
          <button
            type="button"
            class="btn btn-sm"
            :class="helpfulVote === 'no' ? 'btn-primary' : 'btn-secondary'"
            @click="helpfulVote = 'no'"
          >
            Нет
          </button>
          <span v-if="helpfulVote" class="thanks-text">Спасибо за отзыв!</span>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.article-page {
  padding-top: 40px;
  padding-bottom: 64px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.article-title {
  font-size: 32px;
  margin-bottom: 8px;
}

.article-meta {
  font-size: 14px;
  color: var(--text-secondary);
}

.article-body {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 28px;
}

.step-title {
  font-size: 17px;
  margin-bottom: 6px;
}

.step-text {
  font-size: 14px;
  color: var(--text-secondary);
}

.feedback-box {
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.feedback-label {
  font-size: 14px;
  font-weight: 500;
}

.feedback-btns {
  display: flex;
  align-items: center;
  gap: 10px;
}

.thanks-text {
  font-size: 13px;
  color: #86EFAC;
}
</style>
