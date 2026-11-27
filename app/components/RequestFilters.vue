<script setup lang="ts">
import type { RequestStatus, RequestPriority } from '#shared/types/workflow'
import type { ApiUser } from '~/utils/types/api'

defineProps<{
  users: ApiUser[]
}>()

const search = defineModel<string>('search', { required: true })
const status = defineModel<RequestStatus | 'Все'>('status', { required: true })
const priority = defineModel<RequestPriority | 'Все'>('priority', { required: true })
const assignee = defineModel<string>('assignee', { required: true })
const sort = defineModel<'newest' | 'oldest'>('sort', { required: true })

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
        placeholder="Номер или название заявки..."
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

    <div class="field">
      <label class="field-label" for="req-assignee">Назначение</label>
      <select id="req-assignee" v-model="assignee" class="select">
        <option value="Все">Все заявки</option>
        <option value="unassigned">Не назначен</option>
        <option v-for="u in users" :key="u.id" :value="String(u.id)">{{ u.name }}</option>
      </select>
    </div>

    <div class="field">
      <label class="field-label" for="req-sort">Сортировка</label>
      <select id="req-sort" v-model="sort" class="select">
        <option value="newest">Сначала новые</option>
        <option value="oldest">Сначала старые</option>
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
  grid-template-columns: 1.4fr 1fr 1fr 1fr 1fr auto;
  gap: 12px;
  align-items: end;
  padding: 18px;
}

@media (max-width: 1100px) {
  .filters {
    grid-template-columns: repeat(3, 1fr);
  }
  .filter-search {
    grid-column: 1 / -1;
  }
}

@media (max-width: 640px) {
  .filters {
    grid-template-columns: 1fr;
  }
}
</style>
