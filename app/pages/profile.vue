<template>
  <div class="profile-page">
    <h1 class="page-title">Профиль пользователя</h1>

    <div class="card profile-card">
      <div class="profile-head">
        <div class="avatar">ББ</div>
        <div>
          <h2 class="user-name">Брунгильда Б.</h2>
          <p class="user-role">Ведущий специалист технической поддержки</p>
        </div>
      </div>

      <div class="profile-grid">
        <div class="field">
          <label class="field-label">Email</label>
          <input type="text" class="input" value="brunhilda@workflow.ru" disabled />
        </div>
        <div class="field">
          <label class="field-label">Отдел</label>
          <input type="text" class="input" value="Вторая линия поддержки" disabled />
        </div>
      </div>

      <div class="profile-actions">
        <NuxtLink to="/login" class="btn btn-secondary">Выйти из аккаунта</NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.profile-page {
  max-width: 680px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-title {
  font-size: 28px;
}

.profile-card {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.profile-head {
  display: flex;
  align-items: center;
  gap: 16px;
}

.avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--accent-gradient);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 20px;
  flex-shrink: 0;
}

.user-name {
  font-size: 20px;
}

.user-role {
  font-size: 14px;
  color: var(--text-secondary);
}

.profile-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.profile-actions {
  padding-top: 8px;
  border-top: 1px solid var(--border-color);
}

@media (max-width: 600px) {
  .profile-grid {
    grid-template-columns: 1fr;
  }
}
</style>
