<script setup lang="ts">
definePageMeta({ layout: 'public' })

const router = useRouter()
const email = ref('manager@workflow.ru')
const password = ref('123456')
const errorMsg = ref('')

function handleLogin() {
  errorMsg.value = ''
  if (!email.value.trim() || !password.value.trim()) {
    errorMsg.value = 'Заполните email и пароль для входа.'
    return
  }
  router.push('/dashboard')
}
</script>

<template>
  <div class="login-wrap container">
    <form class="card login-card" @submit.prevent="handleLogin">
      <h1 class="login-title">Вход в WorkFlow</h1>
      <p class="login-subtitle">Введите данные вашей учётной записи</p>

      <div v-if="errorMsg" class="error-box">{{ errorMsg }}</div>

      <div class="field">
        <label class="field-label" for="email">Email</label>
        <input
          id="email"
          v-model="email"
          type="email"
          class="input"
          placeholder="name@company.ru"
        />
      </div>

      <div class="field">
        <label class="field-label" for="password">Пароль</label>
        <input
          id="password"
          v-model="password"
          type="password"
          class="input"
          placeholder="••••••••"
        />
      </div>

      <button type="submit" class="btn btn-primary login-btn">Войти в систему</button>
    </form>
  </div>
</template>

<style scoped>
.login-wrap {
  min-height: calc(100vh - 64px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding-top: 24px;
  padding-bottom: 24px;
}

.login-card {
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.login-title {
  font-size: 24px;
  text-align: center;
}

.login-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
  text-align: center;
  margin-top: -10px;
}

.error-box {
  background: rgba(255, 92, 124, 0.15);
  border: 1px solid var(--danger);
  color: #FF8FA3;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 13px;
}

.login-btn {
  width: 100%;
  margin-top: 4px;
}
</style>
