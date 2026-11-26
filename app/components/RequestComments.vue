<script setup lang="ts">
import type { RequestComment } from '~/utils/types'

defineProps<{
  comments: RequestComment[]
}>()

const emit = defineEmits<{
  submit: [text: string]
}>()

const newText = ref('')

function sendComment() {
  if (!newText.value.trim()) return
  emit('submit', newText.value)
  newText.value = ''
}
</script>

<template>
  <div class="card comments-card">
    <h3 class="block-title">Комментарии ({{ comments.length }})</h3>

    <div v-if="comments.length === 0" class="empty-comments">
      Комментариев пока нет. Напишите первым.
    </div>

    <div v-else class="comments-list">
      <div v-for="comment in comments" :key="comment.id" class="comment-item">
        <div class="comment-head">
          <div>
            <strong>{{ comment.author }}</strong>
            <span class="comment-role">· {{ comment.role }}</span>
          </div>
          <span class="comment-time">{{ comment.createdAt }}</span>
        </div>
        <p class="comment-body">{{ comment.text }}</p>
      </div>
    </div>

    <form class="comment-form" @submit.prevent="sendComment">
      <textarea
        v-model="newText"
        rows="3"
        class="textarea"
        placeholder="Написать ответ клиенту или заметку..."
      />
      <button type="submit" class="btn btn-primary" :disabled="!newText.trim()">
        Отправить комментарий
      </button>
    </form>
  </div>
</template>

<style scoped>
.block-title {
  font-size: 16px;
  margin-bottom: 16px;
}

.empty-comments {
  color: var(--text-secondary);
  font-size: 14px;
  padding: 16px;
  background: var(--bg-input);
  border-radius: 8px;
  margin-bottom: 16px;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 18px;
}

.comment-item {
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 14px;
}

.comment-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  margin-bottom: 6px;
  flex-wrap: wrap;
}

.comment-role, .comment-time {
  color: var(--text-secondary);
  margin-left: 6px;
}

.comment-body {
  font-size: 14px;
}

.comment-form {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}
</style>
