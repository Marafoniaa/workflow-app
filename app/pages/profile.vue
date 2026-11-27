<script setup lang="ts">
import { usePreferencesStore } from '~/stores/preferences'

const prefs = usePreferencesStore()
const savedNotice = ref(false)

function saveProfile() {
  savedNotice.value = true
  setTimeout(() => {
    savedNotice.value = false
  }, 2500)
}
</script>

<template>
  <div class="profile-page">
    <div>
      <h1 class="page-title">Профиль</h1>
      <p class="page-sub">Ваши данные и настройки интерфейса</p>
    </div>

    <div class="card profile-card">
      <div class="profile-head">
        <div class="avatar">ББ</div>
        <div>
          <h2 class="user-name">Брунгильда Б.</h2>
          <p class="user-role">Роль: оператор</p>
        </div>
      </div>

      <div class="profile-grid">
        <div class="field">
          <label class="field-label" for="p-name">Имя</label>
          <input id="p-name" type="text" class="input" value="Брунгильда Б." />
        </div>
        <div class="field">
          <label class="field-label" for="p-email">Электронная почта</label>
          <input id="p-email" type="email" class="input" value="brunhilda@workflow.ru" />
        </div>
      </div>

      <div class="save-row">
        <button type="button" class="btn btn-primary" @click="saveProfile">
          Сохранить изменения
        </button>
        <span v-if="savedNotice" class="saved-ok">Изменения сохранены</span>
      </div>
    </div>

    <!-- Блок настроек интерфейса (макет 3.11) -->
    <div class="card prefs-card">
      <h2 class="prefs-title">Настройки интерфейса</h2>

      <div class="field prefs-field">
        <label class="field-label" for="p-density">Плотность списка</label>
        <select
          id="p-density"
          :value="prefs.density"
          class="select"
          @change="prefs.setDensity(($event.target as HTMLSelectElement).value as 'comfortable' | 'compact')"
        >
          <option value="comfortable">Обычная</option>
          <option value="compact">Компактная</option>
        </select>
      </div>
    </div>

    <div>
      <NuxtLink to="/login" class="btn btn-secondary">Выйти из аккаунта</NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.profile-page {
  max-width: 720px;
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

.profile-card, .prefs-card {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.profile-head {
  display: flex;
  align-items: center;
  gap: 16px;
}

.avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--accent-gradient);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 18px;
  flex-shrink: 0;
}

.user-name {
  font-size: 19px;
}

.user-role {
  font-size: 13px;
  color: var(--text-secondary);
}

.profile-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.save-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

.saved-ok {
  font-size: 13px;
  color: #4ADE80;
}

.prefs-title {
  font-size: 18px;
}

.prefs-field {
  max-width: 300px;
}

@media (max-width: 600px) {
  .profile-grid {
    grid-template-columns: 1fr;
  }
}
</style>