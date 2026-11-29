<script setup lang="ts">
import type { RequestComment } from '~/utils/types'

const props = defineProps<{
  comments: RequestComment[]
  isSubmitting?: boolean
  submitSuccess?: boolean
  submitError?: string
}>()

const emit = defineEmits<{
  submit: [text: string]
}>()

const newText = ref('')
const localLock = ref(false)

watch(
  () => props.isSubmitting,
  (submitting) => {
    if (!submitting) {
      localLock.value = false
    }
  }
)

watch(
  () => props.submitSuccess,
  (ok) => {
    if (ok) newText.value = ''
  }
)

function sendComment() {
  const trimmed = newText.value.trim()
  if (!trimmed || props.isSubmitting || localLock.value) return
  localLock.value = true
  emit('submit', trimmed)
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

    <div v-if="submitSuccess" class="status-banner success-banner">
      Комментарий отправлен
    </div>

    <div v-if="submitError" class="status-banner error-banner">
      <div>
        <strong>Не удалось отправить комментарий</strong>
        <p class="err-sub">{{ submitError }}</p>
      </div>
      <button
        type="button"
        class="btn btn-secondary btn-sm"
        :disabled="isSubmitting"
        @click="sendComment"
      >
        Повторить отправку
      </button>
    </div>

    <form class="comment-form" @submit.prevent="sendComment">
      <textarea
        v-model="newText"
        rows="3"
        class="textarea"
        :disabled="isSubmitting"
        placeholder="Напишите ответ клиенту или уточнение..."
      ></textarea>
      <button
        type="submit"
        class="btn btn-primary"
        :disabled="!newText.trim() || isSubmitting || localLock"
      >
        {{ isSubmitting ? 'Отправляем...' : 'Отправить комментарий' }}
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

.status-banner {
  padding: 12px 14px;
  border-radius: 8px;
  font-size: 13px;
  margin-bottom: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.success-banner {
  background: rgba(34, 197, 94, 0.15);
  border: 1px solid rgba(34, 197, 94, 0.45);
  color: #86EFAC;
}

.error-banner {
  background: rgba(255, 92, 124, 0.15);
  border: 1px solid var(--danger);
  color: #FF8FA3;
}

.err-sub {
  font-size: 12px;
  margin-top: 2px;
  opacity: 0.9;
}

.comment-form {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}
</style>
