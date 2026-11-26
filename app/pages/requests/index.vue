<script setup lang="ts">
import type { RequestStatus, RequestPriority } from '~/utils/types'

const route = useRoute()
const router = useRouter()
const { requests } = useRequests()

const search = ref('')
const selectedStatus = ref<RequestStatus | 'Все'>('Все')
const selectedPriority = ref<RequestPriority | 'Все'>('Все')

const isLoading = ref(false)
const hasError = ref(false)
const isModalOpen = ref(route.query.create === '1')

watch(
  () => route.query.create,
  (val) => {
    if (val === '1') isModalOpen.value = true
  }
)

function closeModal() {
  isModalOpen.value = false
  if (route.query.create) {
    router.replace({ query: {} })
  }
}

function resetFilters() {
  search.value = ''
  selectedStatus.value = 'Все'
  selectedPriority.value = 'Все'
}

function simulateLoading() {
  hasError.value = false
  isLoading.value = true
  setTimeout(() => {
    isLoading.value = false
  }, 600)
}

function simulateError() {
  isLoading.value = false
  hasError.value = true
}

const filteredRequests = computed(() => {
  return requests.value.filter((item) => {
    const q = search.value.trim().toLowerCase()
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.number.toLowerCase().includes(q) ||
      item.client.toLowerCase().includes(q)

    const matchesStatus =
      selectedStatus.value === 'Все' || item.status === selectedStatus.value

    const matchesPriority =
      selectedPriority.value === 'Все' || item.priority === selectedPriority.value

    return matchesSearch && matchesStatus && matchesPriority
  })
})
</script>

<template>
  <div class="requests-page">
    <div class="page-head">
      <div>
        <h1 class="page-title">Заявки ({{ filteredRequests.length }})</h1>
        <p class="page-sub">Управление обращениями клиентов и фильтрация очереди</p>
      </div>

      <div class="head-actions">
        <button type="button" class="btn btn-secondary btn-sm" @click="simulateLoading">
          Тест загрузки
        </button>
        <button type="button" class="btn btn-secondary btn-sm" @click="simulateError">
          Тест ошибки
        </button>
        <button type="button" class="btn btn-primary" @click="isModalOpen = true">
          + Новая заявка
        </button>
      </div>
    </div>

    <RequestFilters
      v-model:search="search"
      v-model:status="selectedStatus"
      v-model:priority="selectedPriority"
      @reset="resetFilters"
    />

    <!-- Состояние Loading -->
    <div v-if="isLoading" class="state-list">
      <div v-for="n in 4" :key="n" class="skeleton-card" />
    </div>

    <!-- Состояние Error -->
    <div v-else-if="hasError" class="card state-box">
      <h3>Не удалось загрузить список заявок</h3>
      <p>Проверьте соединение или попробуйте повторить запрос.</p>
      <button type="button" class="btn btn-primary" @click="simulateLoading">
        Повторить попытку
      </button>
    </div>

    <!-- Состояние Empty -->
    <div v-else-if="filteredRequests.length === 0" class="card state-box">
      <h3>Заявки не найдены</h3>
      <p>По выбранным фильтрам нет ни одного обращения.</p>
      <button type="button" class="btn btn-secondary" @click="resetFilters">
        Сбросить фильтры
      </button>
    </div>

    <!-- Список карточек -->
    <div v-else class="requests-list">
      <RequestCard
        v-for="req in filteredRequests"
        :key="req.id"
        :request="req"
      />
    </div>

    <CreateRequestModal v-if="isModalOpen" @close="closeModal" />
  </div>
</template>

<style scoped>
.requests-page {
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

.head-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.requests-list, .state-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.skeleton-card {
  height: 96px;
  border-radius: 12px;
  background: linear-gradient(90deg, var(--bg-card) 25%, #2B2459 50%, var(--bg-card) 75%);
  background-size: 200% 100%;
  animation: pulse 1.3s infinite linear;
}

@keyframes pulse {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.state-box {
  text-align: center;
  padding: 48px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.state-box p {
  color: var(--text-secondary);
  font-size: 14px;
  margin-bottom: 6px;
}
</style>
