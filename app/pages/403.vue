<template>
  <div class="card forbidden-box">
    <span class="code">403</span>
    <h1>Нет доступа</h1>
    <p>У вашей роли недостаточно прав для просмотра этого раздела.</p>
    <NuxtLink to="/dashboard" class="btn btn-primary">Вернуться на дашборд</NuxtLink>
  </div>
</template>

<style scoped>
.forbidden-box {
  max-width: 480px;
  margin: 48px auto;
  text-align: center;
  padding: 48px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.code {
  font-size: 40px;
  font-weight: 800;
  color: #F87171;
}

p {
  color: var(--text-secondary);
  margin-bottom: 8px;
}
</style>
