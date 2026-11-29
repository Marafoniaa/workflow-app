<script setup lang="ts">
interface NotificationRow {
  id: number
  userId: number | null
  requestId: number | null
  title: string
  description: string
  isRead: boolean
  createdAt: string
}

const { data: items, refresh } = await useFetch<NotificationRow[]>('/api/notifications', {
  default: () => []
})

const hasUnread = computed(() => items.value.some((n) => !n.isRead))

async function markAllRead() {
  await $fetch('/api/notifications/read-all', { method: 'POST' })
  await refresh()
  await refreshNuxtData('header-notifications')
}
</script>

<template>
  <div class="notif-page">
    <div class="page-head">
      <div>
        <h1 class="page-title">Уведомления</h1>
        <p class="page-sub">События по назначениям, ответам и срокам SLA</p>
      </div>

      <button
        type="button"
        class="btn btn-secondary btn-sm"
        :disabled="!hasUnread"
        @click="markAllRead"
      >
        Отметить всё прочитанным
      </button>
    </div>

    <div v-if="items.length === 0" class="card empty-box">
      Уведомлений пока нет.
    </div>

    <div v-else class="notif-list">
      <div
        v-for="item in items"
        :key="item.id"
        class="card notif-card"
        :class="{ unread: !item.isRead }"
      >
        <div>
          <div class="notif-title">
            <span v-if="!item.isRead" class="dot" />
            {{ item.title }}
          </div>
          <p class="notif-desc">{{ item.description }}</p>
        </div>

        <NuxtLink
          v-if="item.requestId"
          :to="`/requests/${item.requestId}`"
          class="btn btn-secondary btn-sm"
        >
          Открыть заявку
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.notif-page {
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

.notif-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notif-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 18px 20px;
  flex-wrap: wrap;
}

.notif-card.unread {
  border-color: rgba(123, 92, 255, 0.55);
}

.notif-title {
  font-weight: 600;
  font-size: 15px;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #7B5CFF;
}

.notif-desc {
  font-size: 13px;
  color: var(--text-secondary);
}

.empty-box {
  text-align: center;
  padding: 40px;
  color: var(--text-secondary);
}
</style>
