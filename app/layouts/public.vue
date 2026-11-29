<script setup lang="ts">
const mobileMenuOpen = ref(false)
</script>

<template>
  <div class="layout-public">
    <header class="header">
      <div class="container header-inner">
        <NuxtLink to="/" class="logo">
          <span class="logo-icon">W</span>
          <span class="logo-text">WorkFlow</span>
        </NuxtLink>

        <div class="header-right">
          <nav class="nav-desktop">
            <NuxtLink to="/" class="nav-link">Главная</NuxtLink>
            <NuxtLink to="/articles" class="nav-link">Статьи</NuxtLink>
            <NuxtLink to="/help" class="nav-link">Помощь</NuxtLink>
            <NuxtLink to="/faq" class="nav-link">FAQ</NuxtLink>
          </nav>

          <NuxtLink to="/login" class="btn btn-secondary btn-sm">Войти</NuxtLink>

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
        <NuxtLink to="/" class="nav-mobile-link">Главная</NuxtLink>
        <NuxtLink to="/articles" class="nav-mobile-link">Статьи</NuxtLink>
        <NuxtLink to="/help" class="nav-mobile-link">Помощь</NuxtLink>
        <NuxtLink to="/faq" class="nav-mobile-link">FAQ</NuxtLink>
      </nav>
    </header>

    <main>
      <slot />
    </main>
  </div>
</template>

<style scoped>
.layout-public {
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
  gap: 16px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 14px;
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
  font-size: 14px;
  color: var(--text-secondary);
  padding: 6px 10px;
  border-radius: 6px;
  transition: color 0.2s, background 0.2s;
}

.nav-link:hover, .router-link-exact-active {
  color: #fff;
  background-color: rgba(123, 92, 255, 0.15);
}

.burger-btn {
  display: none;
  background: transparent;
  border: 1px solid var(--border-color);
  color: #fff;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 16px;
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

@media (max-width: 680px) {
  .nav-desktop {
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
