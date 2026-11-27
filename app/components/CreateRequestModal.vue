<script setup lang="ts">
import type { RequestPriority } from '#shared/types/workflow'

const emit = defineEmits<{
  close: []
  created: []
}>()

const { user } = useAuth()
const { customers, categories, createRequest } = useRequests()

const title = ref('')
const customerId = ref<number>(customers.value.at(0)?.id ?? 1)
const categoryId = ref<number>(categories.value.at(0)?.id ?? 1)
const priority = ref<RequestPriority>('Обычный')
const description = ref('')
const errorMsg = ref('')
const isSubmitting = ref(false)

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))

async function submitForm() {
  if (!title.value.trim()) {
    errorMsg.value = 'Укажите тему заявки.'
    return
  }
  isSubmitting.value = true
  errorMsg.value = ''
  try {
    await createRequest({
      title: title.value.trim(),
      customerId: user.value?.role === 'Client' ? undefined : customerId.value,
      categoryId: categoryId.value,
      priority: priority.value,
      description: description.value.trim() || 'Описание не указано.'
    })
    emit('created')
    emit('close')
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'Ошибка при создании заявки.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="modal-backdrop" role="dialog" aria-modal="true" @click.self="emit('close')">
    <div class="modal-box card">
      <div class="modal-head">
        <h2>Новая заявка</h2>
        <button type="button" class="close-btn" aria-label="Закрыть" @click="emit('close')">
          ✕
        </button>
      </div>

      <form class="modal-form" @submit.prevent="submitForm">
        <div v-if="errorMsg" class="err-msg">{{ errorMsg }}</div>

        <div class="field">
          <label class="field-label" for="m-title">Тема обращения *</label>
          <input
            id="m-title"
            v-model="title"
            type="text"
            class="input"
            placeholder="Например: Не открывается отчёт"
          />
        </div>

        <div class="modal-row">
          <div v-if="user?.role !== 'Client'" class="field">
            <label class="field-label" for="m-client">Клиент</label>
            <select id="m-client" v-model.number="customerId" class="select">
              <option v-for="c in customers" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>

          <div class="field">
            <label class="field-label" for="m-prio">Приоритет</label>
            <select id="m-prio" v-model="priority" class="select">
              <option>Критический</option>
              <option>Высокий</option>
              <option>Обычный</option>
              <option>Низкий</option>
            </select>
          </div>
        </div>

        <div class="field">
          <label class="field-label" for="m-cat">Категория</label>
          <select id="m-cat" v-model.number="categoryId" class="select">
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
          </select>
        </div>

        <div class="field">
          <label class="field-label" for="m-desc">Описание *</label>
          <textarea
            id="m-desc"
            v-model="description"
            rows="3"
            class="textarea"
            placeholder="Подробно опишите проблему..."
          />
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" :disabled="isSubmitting" @click="emit('close')">
            Отмена
          </button>
          <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
            {{ isSubmitting ? 'Сохранение...' : 'Создать заявку' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(10, 8, 26, 0.75);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 50;
}

.modal-box {
  width: 100%;
  max-width: 500px;
}

.modal-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}

.modal-head h2 {
  font-size: 20px;
}

.close-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-size: 18px;
  cursor: pointer;
  padding: 4px 8px;
}

.close-btn:hover {
  color: #fff;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.modal-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.err-msg {
  background: rgba(255, 92, 124, 0.15);
  border: 1px solid var(--danger);
  color: #FF8FA3;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 13px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 6px;
}

@media (max-width: 500px) {
  .modal-row {
    grid-template-columns: 1fr;
  }
}
</style>
