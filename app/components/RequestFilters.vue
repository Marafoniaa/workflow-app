<script setup lang="ts">
import type { RequestStatus, RequestPriority } from '~/utils/types'

const search = defineModel<string>('search', { required: true })
const status = defineModel<RequestStatus | 'Все'>('status', { required: true })
const priority = defineModel<RequestPriority | 'Все'>('priority', { required: true })

const emit = defineEmits<{
  reset: []
}>()

const statuses: Array<RequestStatus | 'Все'> = [
  'Все',
  'Новая',
  'Назначена',
  'В работе',
  'Ожидание',
  'Эскалирована',
  'Решена',
  'Закрыта'
]

const priorities: Array<RequestPriority | 'Все'> = [
  'Все',
  'Критический',
  'Высокий',
  'Обычный',
  'Низкий'
]
</script>

<template>
  <div class="filters card">
    <div class="field filter-search">
      <label class="field-label" for="req-search">Поиск</label>
      <input
        id="req-search"
        v-model="search"
        type="text"
        class="input"
        placeholder="Номер, тема или клиент..."
      />
    </div>

    <div class="field">
      <label class="field-label" for="req-status">Статус</label>
      <select id="req-status" v-model="status" class="select">
        <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
      </select>
    </div>

    <div class="field">
      <label class="field-label" for="req-priority">Приоритет</label>
      <select id="req-priority" v-model="priority" class="select">
        <option v-for="p in priorities" :key="p" :value="p">{{ p }}</option>
      </select>
    </div>

    <button type="button" class="btn btn-secondary reset-btn" @click="emit('reset')">
      Сбросить
    </button>
  </div>
</template>

<style scoped>
.filters {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr auto;
  gap: 14px;
  align-items: end;
  padding: 18px;
}

@media (max-width: 900px) {
  .filters {
    grid-template-columns: 1fr 1fr;
  }
  .filter-search {
    grid-column: 1 / -1;
  }
}

@media (max-width: 520px) {
  .filters {
    grid-template-columns: 1fr;
  }
}
</style>
