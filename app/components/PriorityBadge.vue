<script setup lang="ts">
import type { RequestPriority } from '~/utils/types'

const props = defineProps<{
  priority: RequestPriority
}>()

const colorClass = computed(() => {
  switch (props.priority) {
    case 'Критический': return 'prio-critical'
    case 'Высокий': return 'prio-high'
    case 'Обычный': return 'prio-normal'
    case 'Низкий': return 'prio-low'
    default: return 'prio-normal'
  }
})
</script>

<template>
  <span class="prio" :class="colorClass">● {{ priority }}</span>
</template>

<style scoped>
.prio {
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.prio-critical { color: #F87171; }
.prio-high { color: #FB923C; }
.prio-normal { color: #9E97C2; }
.prio-low { color: #64748B; }
</style>
