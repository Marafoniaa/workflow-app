<script setup lang="ts">
const mobileMenuOpen = ref(false)
const { user, logout } = useAuth()

const { data: notificationsList } = await useFetch<Array<{ id: number; isRead: boolean }>>(
  '/api/notifications',
  {
    key: 'header-notifications',
    default: () => []
  }
)

const unreadCount = computed(
  () => notificationsList.value.filter((n) => !n.isRead).length
)
</script>

<template>
  <div class="layout-default">
    <header class="header">
      <div class="container header-inner">
        <div class="header-left">
          <NuxtLink to="/dashboard" class="logo">
            <span class="logo-icon">W</span>
            <span class="logo-text">WorkFlow</span>
          </NuxtLink>

          <nav class="nav-desktop">
            <NuxtLink to="/dashboard" class="nav-link">Дашборд</NuxtLink>
            <NuxtLink to="/requests" class="nav-link">Заявки</NuxtLink>
            <template v-if="user?.role === 'Admin'">
              <NuxtLink to="/admin" class="nav-link">Пользователи</NuxtLink>
              <NuxtLink to="/admin/sla" class="nav-link">Настройки SLA</NuxtLink>
              <NuxtLink to="/admin/analytics" class="nav-link">Аналитика</NuxtLink>
            </template>
            <NuxtLink to="/profile" class="nav-link">Профиль</NuxtLink>
          </nav>
        </div>

        <div class="header-right">
          <NuxtLink to="/requests?create=1" class="btn btn-primary btn-sm">+ Новая заявка</NuxtLink>

          <NuxtLink to="/notifications" class="bell-link" aria-label="Уведомления">
            🔔
            <span v-if="unreadCount > 0" class="bell-badge">{{ unreadCount }}</span>
          </NuxtLink>

          <NuxtLink v-if="user" to="/profile" class="user-badge">
            {{ user.name }} · {{ user.role }}
          </NuxtLink>

          <button type="button" class="btn btn-secondary btn-sm" @click="logout">
            Выйти
          </button>

          <button
            type="button"
            class="burger-btn"
            aria-label="Открыть меню"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            ☰
          </button>
        </div>
      </div>

      <nav v-if="mobileMenuOpen" class="nav-mobile" @click="mobileMenuOpen = false">
        <NuxtLink to="/dashboard" class="nav-mobile-link">Дашборд</NuxtLink>
        <NuxtLink to="/requests" class="nav-mobile-link">Заявки</NuxtLink>
        <NuxtLink to="/notifications" class="nav-mobile-link">
          Уведомления ({{ unreadCount }})
        </NuxtLink>
        <template v-if="user?.role === 'Admin'">
          <NuxtLink to="/admin" class="nav-mobile-link">Пользователи</NuxtLink>
          <NuxtLink to="/admin/sla" class="nav-mobile-link">Настройки SLA</NuxtLink>
          <NuxtLink to="/admin/analytics" class="nav-mobile-link">Аналитика</NuxtLink>
        </template>
        <NuxtLink to="/profile" class="nav-mobile-link">Профиль</NuxtLink>
      </nav>
    </header>

    <main class="container page-body">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.layout-default {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  border-bottom: 1px solid var(--border-color);
  background-color: var(--bg-main);
  position: sticky;
  top: 0;
  z-index: 20;
}

.header-inner {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.header-left, .header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 18px;
}

.logo-icon {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: var(--accent-gradient);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
}

.nav-desktop {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-link {
  font-size: 13px;
  color: var(--text-secondary);
  padding: 6px 9px;
  border-radius: 6px;
  transition: color 0.2s, background 0.2s;
  white-space: nowrap;
}

.nav-link:hover, .router-link-exact-active {
  color: #fff;
  background-color: rgba(123, 92, 255, 0.15);
}

.bell-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  font-size: 15px;
}

.bell-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background: var(--danger);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 10px;
}

.user-badge {
  font-size: 12px;
  color: var(--text-secondary);
  padding: 6px 10px;
  border: 1px solid var(--border-color);
  border-radius: 20px;
  white-space: nowrap;
}

.burger-btn {
  display: none;
  background: transparent;
  border: 1px solid var(--border-color);
  color: #fff;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 18px;
  cursor: pointer;
}

.nav-mobile {
  display: none;
  flex-direction: column;
  padding: 12px 16px;
  border-top: 1px solid var(--border-color);
  background-color: var(--bg-card);
  gap: 8px;
}

.nav-mobile-link {
  padding: 8px 12px;
  border-radius: 6px;
  color: var(--text-secondary);
}

.page-body {
  flex: 1;
  padding-top: 32px;
  padding-bottom: 48px;
  width: 100%;
}

@media (max-width: 1024px) {
  .nav-desktop, .user-badge {
    display: none;
  }
  .burger-btn {
    display: inline-flex;
  }
  .nav-mobile {
    display: flex;
  }
}
</style>
