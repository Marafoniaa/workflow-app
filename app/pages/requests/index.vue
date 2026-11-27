<script setup lang="ts">
import type { RequestStatus, RequestPriority } from '~/utils/types'
import type { RequestsQueryParams } from '~/utils/types/api'
import { useDebounce } from '~/composables/useDebounce'

const route = useRoute()
const router = useRouter()
const { users, fetchRequestsList, normalizeRequest } = useRequests()

// Восстанавливаем начальное состояние из URL query (требование 6)
const searchInput = ref(String(route.query.search || ''))
const debouncedSearch = useDebounce(searchInput, 400)

const selectedStatus = ref<RequestStatus | 'Все'>(
  (route.query.status as RequestStatus) || 'Все'
)
const selectedPriority = ref<RequestPriority | 'Все'>(
  (route.query.priority as RequestPriority) || 'Все'
)
const selectedAssignee = ref<string>(String(route.query.assignee || 'Все'))
const selectedSort = ref<'newest' | 'oldest'>(
  route.query.sort === 'oldest' ? 'oldest' : 'newest'
)
const currentPage = ref<number>(Math.max(1, Number(route.query.page) || 1))
const simulatedError = ref<'429' | '500' | ''>('')

const isModalOpen = ref(route.query.create === '1')

// При изменении фильтров или поиска сбрасываем пагинацию на 1 страницу
watch([debouncedSearch, selectedStatus, selectedPriority, selectedAssignee, selectedSort], () => {
  currentPage.value = 1
})

// Формируем реактивный объект параметров для useFetch и URL
const queryParams = computed<RequestsQueryParams>(() => ({
  search: debouncedSearch.value.trim() || undefined,
  status: selectedStatus.value !== 'Все' ? selectedStatus.value : undefined,
  priority: selectedPriority.value !== 'Все' ? selectedPriority.value : undefined,
  assignee: selectedAssignee.value !== 'Все' ? selectedAssignee.value : undefined,
  sort: selectedSort.value !== 'newest' ? selectedSort.value : undefined,
  page: currentPage.value > 1 ? currentPage.value : undefined,
  simulateError: simulatedError.value || undefined
}))

// Синхронизируем параметры с URL-адресом браузера
watch(
  queryParams,
  (params) => {
    const cleanQuery: Record<string, string> = {}
    if (params.search) cleanQuery.search = params.search
    if (params.status) cleanQuery.status = params.status
    if (params.priority) cleanQuery.priority = params.priority
    if (params.assignee) cleanQuery.assignee = params.assignee
    if (params.sort) cleanQuery.sort = params.sort
    if (params.page) cleanQuery.page = String(params.page)
    if (isModalOpen.value) cleanQuery.create = '1'

    router.replace({ query: cleanQuery })
  },
  { deep: true }
)

const { data, pending, error, refresh } = await fetchRequestsList(queryParams)

const normalizedItems = computed(() => (data.value?.items ?? []).map(normalizeRequest))

const errorMessage = computed(() => {
  if (!error.value) return ''
  const code = error.value.statusCode
  if (code === 429) {
    return 'Слишком много запросов (HTTP 429). Подождите немного и повторите попытку.'
  }
  return 'Внутренняя ошибка сервера (HTTP 500). Не удалось загрузить список заявок.'
})

const paginationRange = computed(() => {
  if (!data.value || data.value.total === 0) return ''
  const start = (data.value.page - 1) * data.value.pageSize + 1
  const end = Math.min(data.value.page * data.value.pageSize, data.value.total)
  return `Показано ${start}–${end} из ${data.value.total}`
})

function closeModal() {
  isModalOpen.value = false
  const q = { ...route.query }
  delete q.create
  router.replace({ query: q })
}

function resetFilters() {
  searchInput.value = ''
  selectedStatus.value = 'Все'
  selectedPriority.value = 'Все'
  selectedAssignee.value = 'Все'
  selectedSort.value = 'newest'
  currentPage.value = 1
  simulatedError.value = ''
}

function triggerError(code: '429' | '500') {
  simulatedError.value = code
}

function retryLoad() {
  simulatedError.value = ''
  refresh()
}
</script>

<template>
  <div class="requests-page">
    <div class="page-head">
      <div>
        <h1 class="page-title">Заявки</h1>
        <p class="page-sub">Все обращения в одном месте</p>
      </div>

      <div class="head-actions">
        <button type="button" class="btn btn-secondary btn-sm" @click="triggerError('429')">
          Тест 429
        </button>
        <button type="button" class="btn btn-secondary btn-sm" @click="triggerError('500')">
          Тест 500
        </button>
        <button type="button" class="btn btn-primary" @click="isModalOpen = true">
          + Создать заявку
        </button>
      </div>
    </div>

    <!-- Баннер результатов поиска (макет 2.02) -->
    <div v-if="debouncedSearch.trim() && !pending && !error" class="card search-banner">
      <span>По запросу «{{ debouncedSearch.trim() }}» найдено: {{ data?.total ?? 0 }}</span>
      <button type="button" class="btn btn-secondary btn-sm" @click="searchInput = ''">
        Сбросить поиск
      </button>
    </div>

    <!-- Предупреждение о неполных данных (макет 2.06) -->
    <div v-if="data?.hasIncompleteData && !pending && !error" class="card warning-banner">
      Часть данных заявки недоступна. Остальные обращения отображаются.
    </div>

    <RequestFilters
      v-model:search="searchInput"
      v-model:status="selectedStatus"
      v-model:priority="selectedPriority"
      v-model:assignee="selectedAssignee"
      v-model:sort="selectedSort"
      :users="users"
      @reset="resetFilters"
    />

    <!-- Состояние Loading -->
    <div v-if="pending" class="state-list">
      <div v-for="n in 5" :key="n" class="skeleton-card" />
    </div>

    <!-- Состояние Error (429 / 500) -->
    <div v-else-if="error" class="card state-box">
      <h3>Ошибка загрузки данных</h3>
      <p>{{ errorMessage }}</p>
      <button type="button" class="btn btn-primary" @click="retryLoad">
        Повторить попытку
      </button>
    </div>

    <!-- Состояние Empty (макет 2.04) -->
    <div v-else-if="normalizedItems.length === 0" class="card state-box">
      <h3>Ничего не найдено</h3>
      <p>Попробуйте изменить запрос или сбросить фильтры.</p>
      <button type="button" class="btn btn-secondary" @click="resetFilters">
        Сбросить фильтры
      </button>
    </div>

    <!-- Список карточек -->
    <template v-else>
      <div class="requests-list">
        <RequestCard
          v-for="req in normalizedItems"
          :key="req.id"
          :request="req"
        />
      </div>

      <!-- Пагинация (макет 2.01 и 2.03) -->
      <div v-if="data && data.totalPages > 1" class="pagination-bar">
        <span class="pagination-info">{{ paginationRange }}</span>

        <div class="pagination-controls">
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            :disabled="currentPage <= 1"
            @click="currentPage--"
          >
            Назад
          </button>

          <button
            v-for="p in data.totalPages"
            :key="p"
            type="button"
            class="btn btn-sm page-num-btn"
            :class="p === currentPage ? 'btn-primary' : 'btn-secondary'"
            @click="currentPage = p"
          >
            {{ p }}
          </button>

          <button
            type="button"
            class="btn btn-secondary btn-sm"
            :disabled="currentPage >= data.totalPages"
            @click="currentPage++"
          >
            Далее
          </button>
        </div>
      </div>
    </template>

    <CreateRequestModal v-if="isModalOpen" @close="closeModal" @created="refresh()" />
  </div>
</template>

<style scoped>
.requests-page {
  display: flex;
  flex-direction: column;
  gap: 18px;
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

.search-banner, .warning-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  font-size: 14px;
  flex-wrap: wrap;
}

.warning-banner {
  border-color: rgba(251, 191, 36, 0.45);
  color: #FDE68A;
}

.requests-list, .state-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.skeleton-card {
  height: 92px;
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

.pagination-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding-top: 8px;
  flex-wrap: wrap;
}

.pagination-info {
  font-size: 13px;
  color: var(--text-secondary);
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-num-btn {
  min-width: 36px;
  padding: 8px 12px;
}
</style>
