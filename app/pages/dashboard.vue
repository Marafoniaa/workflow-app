<script setup lang="ts">
const { fetchRequestsList, normalizeRequest } = useRequests()

const emptyQuery = computed(() => ({ page: 1 }))
const { data, pending, error, refresh } = await fetchRequestsList(emptyQuery)

const stats = computed(() => {
  const s = data.value?.stats
  return [
    { label: 'Новые заявки', value: s?.newCount ?? 0, sub: 'Ожидают назначения', accent: '#60A5FA' },
    { label: 'В работе', value: s?.inProgressCount ?? 0, sub: 'Назначены исполнители', accent: '#FBBF24' },
    { label: 'Ожидают ответа', value: s?.waitingCount ?? 0, sub: 'Нужна информация', accent: '#9E97C2' },
    { label: 'Решены', value: s?.resolvedCount ?? 0, sub: 'За эту неделю', accent: '#4ADE80' }
  ]
})

const recentRequests = computed(() =>
  (data.value?.items ?? []).slice(0, 5).map(normalizeRequest)
)
</script>

<template>
  <div class="dashboard">
    <div class="page-head">
      <div>
        <h1 class="page-title">Рабочий день под контролем</h1>
        <p class="page-sub">Заявки, которые требуют вашего внимания</p>
      </div>
      <NuxtLink to="/requests" class="btn btn-secondary">Все заявки →</NuxtLink>
    </div>

    <section class="stats-grid">
      <div v-for="stat in stats" :key="stat.label" class="card stat-card">
        <span class="stat-label">{{ stat.label }}</span>
        <span class="stat-value" :style="{ color: stat.accent }">{{ stat.value }}</span>
        <span class="stat-sub">{{ stat.sub }}</span>
      </div>
    </section>

    <section class="card recent-section">
      <div class="section-head">
        <h2>Последние заявки</h2>
        <NuxtLink to="/requests?create=1" class="btn btn-primary btn-sm">+ Создать заявку</NuxtLink>
      </div>

      <div v-if="pending" class="loading-box">Загружаем сводку...</div>
      <div v-else-if="error" class="loading-box">
        Не удалось загрузить данные.
        <button type="button" class="btn btn-secondary btn-sm" @click="refresh()">Повторить</button>
      </div>

      <div v-else class="recent-list">
        <NuxtLink
          v-for="item in recentRequests"
          :key="item.id"
          :to="`/requests/${item.id}`"
          class="recent-row"
        >
          <div class="recent-main">
            <div class="recent-meta">
              <span class="req-num">{{ item.number }}</span>
              <span>·</span>
              <span>{{ item.client }}</span>
              <span>·</span>
              <span>{{ item.createdAt }}</span>
            </div>
            <div class="req-title">{{ item.title }}</div>
          </div>

          <div class="recent-badges">
            <PriorityBadge :priority="item.priority" />
            <StatusBadge :status="item.status" />
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 28px;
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

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 20px;
}

.stat-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
}

.stat-sub {
  font-size: 12px;
  color: var(--text-muted);
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}

.section-head h2 {
  font-size: 18px;
}

.loading-box {
  padding: 24px;
  text-align: center;
  color: var(--text-secondary);
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.recent-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  background-color: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  transition: border-color 0.2s, transform 0.15s;
}

.recent-row:hover {
  border-color: var(--border-focus);
  transform: translateY(-1px);
}

.recent-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.req-num {
  color: #B49EFF;
  font-weight: 600;
}

.req-title {
  font-size: 15px;
  font-weight: 500;
}

.recent-badges {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

@media (max-width: 900px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  .recent-row {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
