<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const is404 = computed(() => props.error?.statusCode === 404)

function handleBack() {
  clearError({ redirect: '/articles' })
}
</script>

<template>
  <NuxtLayout name="public">
    <div class="error-page container">
      <span class="error-code">{{ error?.statusCode || 404 }}</span>
      <h1 class="error-title">
        {{ is404 ? 'Статья не найдена' : 'Произошла ошибка' }}
      </h1>
      <p class="error-desc">
        {{
          is404
            ? 'Возможно, статья удалена или её адрес изменился.'
            : error?.statusMessage || 'Не удалось загрузить страницу.'
        }}
      </p>
      <button type="button" class="btn btn-primary" @click="handleBack">
        К списку статей
      </button>
    </div>
  </NuxtLayout>
</template>

<style scoped>
.error-page {
  min-height: calc(100vh - 64px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 14px;
  padding: 24px 16px;
}

.error-code {
  font-size: 40px;
  font-weight: 700;
  color: #60A5FA;
}

.error-title {
  font-size: 24px;
}

.error-desc {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}
</style>
