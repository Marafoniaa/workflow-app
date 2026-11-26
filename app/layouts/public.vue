<template>
  <div class="layout-public">
    <header class="header">
      <div class="container header-inner">
        <NuxtLink to="/" class="logo">
          <span class="logo-icon">W</span>
          <span class="logo-text">WorkFlow</span>
        </NuxtLink>
        <NuxtLink to="/login" class="btn btn-primary">Войти</NuxtLink>
      </div>
    </header>

    <main class="main-content">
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
  background-color: rgba(22, 18, 51, 0.9);
  backdrop-filter: blur(8px);
  position: sticky;
  top: 0;
  z-index: 20;
}

.header-inner {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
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

.main-content {
  flex: 1;
}
</style>
