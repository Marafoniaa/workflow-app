<script setup lang="ts">
import type { RequestStatus } from '~/utils/types'

const props = defineProps<{
  status: RequestStatus
}>()

const colorClass = computed(() => {
  switch (props.status) {
    case 'Новая': return 'badge-blue'
    case 'Назначена': return 'badge-cyan'
    case 'В работе': return 'badge-yellow'
    case 'Ожидание': return 'badge-gray'
    case 'Эскалирована': return 'badge-red'
    case 'Решена': return 'badge-green'
    case 'Закрыта': return 'badge-dark'
    default: return 'badge-gray'
  }
})
</script>

<template>
  <span class="badge" :class="colorClass">{{ status }}</span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.badge-blue { background: rgba(59, 130, 246, 0.2); color: #60A5FA; }
.badge-cyan { background: rgba(6, 182, 212, 0.2); color: #22D3EE; }
.badge-yellow { background: rgba(245, 158, 11, 0.2); color: #FBBF24; }
.badge-gray { background: rgba(148, 163, 184, 0.2); color: #CBD5E1; }
.badge-red { background: rgba(239, 68, 68, 0.2); color: #F87171; }
.badge-green { background: rgba(34, 197, 94, 0.2); color: #4ADE80; }
.badge-dark { background: rgba(100, 116, 139, 0.25); color: #94A3B8; }
</style>
