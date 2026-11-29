<script setup lang="ts">
interface SlaPolicyRow {
  id: number
  priority: 'Критический' | 'Высокий' | 'Обычный' | 'Низкий'
  responseTime: string
  resolutionTime: string
}

const { data: policies, refresh } = await useFetch<SlaPolicyRow[]>('/api/admin/sla', {
  default: () => []
})

const savingPriority = ref<string | null>(null)
const savedPriority = ref<string | null>(null)
const errorPriority = ref<string | null>(null)
const simulateErrorNext = ref(false)

async function savePolicy(policy: SlaPolicyRow) {
  savingPriority.value = policy.priority
  savedPriority.value = null
  errorPriority.value = null

  try {
    const shouldFail = simulateErrorNext.value
    simulateErrorNext.value = false

    await $fetch('/api/admin/sla', {
      method: 'PATCH',
      body: {
        priority: policy.priority,
        responseTime: policy.responseTime,
        resolutionTime: policy.resolutionTime,
        simulateError: shouldFail
      }
    })
    savedPriority.value = policy.priority
    await refresh()
  } catch {
    errorPriority.value = policy.priority
  } finally {
    savingPriority.value = null
  }
}
</script>

<template>
  <div class="sla-page">
    <div class="page-head">
      <div>
        <h1 class="page-title">Настройки SLA</h1>
        <p class="page-sub">Укажите время реакции и решения по приоритетам заявок</p>
      </div>

      <button
        type="button"
        class="btn btn-sm"
        :class="simulateErrorNext ? 'btn-primary' : 'btn-secondary'"
        @click="simulateErrorNext = !simulateErrorNext"
      >
        {{ simulateErrorNext ? 'Тест ошибки сохранения: ВКЛ' : 'Тест ошибки 500' }}
      </button>
    </div>

    <div class="sla-list">
      <div v-for="p in policies" :key="p.id" class="card sla-card">
        <div class="sla-card-head">
          <PriorityBadge :priority="p.priority" />
          <span v-if="savedPriority === p.priority" class="ok-badge">
            ✓ Настройки SLA сохранены
          </span>
        </div>

        <div class="sla-fields">
          <div class="field">
            <label class="field-label">Время реакции</label>
            <input v-model="p.responseTime" type="text" class="input" />
          </div>
          <div class="field">
            <label class="field-label">Время решения</label>
            <input v-model="p.resolutionTime" type="text" class="input" />
          </div>
        </div>

        <div v-if="errorPriority === p.priority" class="err-banner">
          <span>Не удалось сохранить SLA. Введённые значения сохранены — повторите попытку.</span>
          <button type="button" class="btn btn-secondary btn-sm" @click="savePolicy(p)">
            Повторить сохранение
          </button>
        </div>

        <div>
          <button
            type="button"
            class="btn btn-primary"
            :disabled="savingPriority === p.priority"
            @click="savePolicy(p)"
          >
            {{ savingPriority === p.priority ? 'Сохраняем...' : 'Сохранить SLA' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sla-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
}

.page-title {
  font-size: 28px;
  margin-bottom: 4px;
}

.page-sub {
  color: var(--text-secondary);
  font-size: 14px;
}

.sla-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sla-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sla-card-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ok-badge {
  font-size: 13px;
  color: #4ADE80;
  background: rgba(34, 197, 94, 0.15);
  border: 1px solid rgba(34, 197, 94, 0.4);
  padding: 4px 10px;
  border-radius: 6px;
}

.sla-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.err-banner {
  background: rgba(255, 92, 124, 0.15);
  border: 1px solid var(--danger);
  color: #FF8FA3;
  padding: 12px 14px;
  border-radius: 8px;
  font-size: 13px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

@media (max-width: 640px) {
  .sla-fields {
    grid-template-columns: 1fr;
  }
}
</style>
