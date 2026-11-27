<script setup lang="ts">
import type { ApiUser } from '~/utils/types/api'
import type { UserRole } from '#shared/types/workflow'

const { data: usersList, refresh } = await useFetch<ApiUser[]>('/api/users', {
  default: () => []
})

const actionError = ref('')
const actionSuccess = ref('')

const roles: UserRole[] = ['Client', 'Operator', 'Agent', 'Admin']

async function updateUser(userId: number, patch: { role?: UserRole; isActive?: boolean }) {
  actionError.value = ''
  actionSuccess.value = ''
  try {
    await $fetch(`/api/users/${userId}`, {
      method: 'PATCH',
      body: patch
    })
    actionSuccess.value = 'Данные пользователя обновлены'
    await refresh()
  } catch (err: any) {
    actionError.value = err?.data?.statusMessage || 'Не удалось обновить пользователя'
  }
}
</script>

<template>
  <div class="admin-page">
    <div>
      <h1 class="page-title">Управление пользователями</h1>
      <p class="page-sub">Назначение ролей и управление доступом сотрудников и клиентов</p>
    </div>

    <div v-if="actionError" class="card banner err">{{ actionError }}</div>
    <div v-if="actionSuccess" class="card banner ok">{{ actionSuccess }}</div>

    <div class="users-list">
      <div v-for="u in usersList" :key="u.id" class="card user-row">
        <div class="user-info">
          <div class="user-name">
            {{ u.name }}
            <span class="status-pill" :class="u.isActive ? 'active' : 'inactive'">
              {{ u.isActive ? 'Активен' : 'Деактивирован' }}
            </span>
          </div>
          <div class="user-email">{{ u.email }}</div>
        </div>

        <div class="user-controls">
          <select
            :value="u.role"
            class="select role-select"
            aria-label="Роль пользователя"
            @change="updateUser(u.id, { role: ($event.target as HTMLSelectElement).value as UserRole })"
          >
            <option v-for="r in roles" :key="r" :value="r">{{ r }}</option>
          </select>

          <button
            type="button"
            class="btn btn-sm"
            :class="u.isActive ? 'btn-secondary' : 'btn-primary'"
            @click="updateUser(u.id, { isActive: !u.isActive })"
          >
            {{ u.isActive ? 'Деактивировать' : 'Активировать' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-page {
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

.banner {
  padding: 12px 16px;
  font-size: 14px;
}

.banner.err {
  border-color: var(--danger);
  color: #FF8FA3;
}

.banner.ok {
  border-color: rgba(34, 197, 94, 0.45);
  color: #86EFAC;
}

.users-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.user-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  flex-wrap: wrap;
}

.user-name {
  font-weight: 600;
  font-size: 15px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-email {
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: 2px;
}

.status-pill {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 12px;
}

.status-pill.active {
  background: rgba(34, 197, 94, 0.2);
  color: #4ADE80;
}

.status-pill.inactive {
  background: rgba(239, 68, 68, 0.2);
  color: #F87171;
}

.user-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.role-select {
  width: 140px;
}
</style>
