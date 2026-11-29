<script setup lang="ts">
interface AnalyticsResponse {
  totalCount: number
  closedCount: number
  slaCompliance: number
  avgResolutionTime: string
  byStatus: Array<{ status: string; count: number }>
  workload: Array<{ id: number; name: string; role: string; activeCount: number }>
}

const { data } = await useFetch<AnalyticsResponse>('/api/admin/analytics')

const maxStatusCount = computed(() => {
  const vals = (data.value?.byStatus ?? []).map((s) => s.count)
  return Math.max(1, ...vals)
})
</script>

<template>
  <div class="analytics-page">
    <div>
      <h1 class="page-title">Аналитика</h1>
      <p class="page-sub">Показатели работы с заявками, SLA и загрузка исполнителей</p>
    </div>

    <div v-if="data" class="kpi-grid">
      <div class="card kpi-card">
        <span class="kpi-label">Всего заявок</span>
        <span class="kpi-val">{{ data.totalCount }}</span>
      </div>
      <div class="card kpi-card">
        <span class="kpi-label">Закрыто</span>
        <span class="kpi-val">{{ data.closedCount }}</span>
      </div>
      <div class="card kpi-card">
        <span class="kpi-label">SLA соблюдён</span>
        <span class="kpi-val accent">{{ data.slaCompliance }}%</span>
      </div>
      <div class="card kpi-card">
        <span class="kpi-label">Среднее время решения</span>
        <span class="kpi-val">{{ data.avgResolutionTime }}</span>
      </div>
    </div>

    <div v-if="data" class="card section-card">
      <h2 class="section-title">Заявки по статусам</h2>
      <div class="chart-bars">
        <div v-for="item in data.byStatus" :key="item.status" class="bar-col">
          <span class="bar-num">{{ item.count }}</span>
          <div class="bar-track">
            <div
              class="bar-fill"
              :style="{ height: `${Math.max(12, Math.round((item.count / maxStatusCount) * 140))}px` }"
            />
          </div>
          <span class="bar-label">{{ item.status }}</span>
        </div>
      </div>
    </div>

    <div v-if="data" class="card section-card">
      <h2 class="section-title">Загрузка исполнителей</h2>
      <div class="workload-list">
        <div v-for="w in data.workload" :key="w.id" class="workload-row">
          <div>
            <strong>{{ w.name }}</strong>
            <span class="role-tag"> · {{ w.role }}</span>
          </div>
          <span class="count-pill">Активных заявок: {{ w.activeCount }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.analytics-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-title {
  font-size: 28px;
  margin-bottom: 4px;
}

.page-sub {
  color: var(--text-secondary);
  font-size: 14px;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.kpi-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.kpi-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.kpi-val {
  font-size: 28px;
  font-weight: 700;
}

.kpi-val.accent {
  color: #4ADE80;
}

.section-title {
  font-size: 17px;
  margin-bottom: 18px;
}

.chart-bars {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 12px;
  align-items: end;
  padding-top: 10px;
}

.bar-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.bar-num {
  font-size: 13px;
  font-weight: 600;
}

.bar-track {
  height: 150px;
  display: flex;
  align-items: flex-end;
}

.bar-fill {
  width: 36px;
  border-radius: 6px 6px 0 0;
  background: var(--accent-gradient);
}

.bar-label {
  font-size: 11px;
  color: var(--text-secondary);
  text-align: center;
}

.workload-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.workload-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 14px;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 8px;
}

.role-tag {
  font-size: 13px;
  color: var(--text-secondary);
}

.count-pill {
  font-size: 13px;
  color: #B49EFF;
  font-weight: 500;
}

@media (max-width: 900px) {
  .kpi-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .chart-bars {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 500px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }
}
</style>
