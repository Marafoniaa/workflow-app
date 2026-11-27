<script setup lang="ts">
definePageMeta({ layout: 'public' })

const route = useRoute()
const { login } = useAuth()

const email = ref('operator@workflow.ru')
const password = ref('123456')
const errorMsg = ref('')
const isLoading = ref(false)

const isExpired = computed(() => route.query.expired === '1')

async function handleLogin() {
  errorMsg.value = ''
  isLoading.value = true
  try {
    await login(email.value, password.value)
    await navigateTo('/dashboard')
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'Неверный email или пароль'
  } finally {
    isLoading.value = false
  }
}

function fillDemo(demoEmail: string) {
  email.value = demoEmail
  password.value = '123456'
}
</script>

<template>
  <div class="login-wrap container">
    <form class="card login-card" @submit.prevent="handleLogin">
      <h1 class="login-title">Вход в WorkFlow</h1>
      <p class="login-subtitle">Введите email и пароль учётной записи</p>

      <div v-if="isExpired" class="warn-box">
        Сессия истекла или не найдена. Пожалуйста, войдите снова.
      </div>

      <div v-if="errorMsg" class="error-box">{{ errorMsg }}</div>

      <div class="field">
        <label class="field-label" for="email">Email</label>
        <input id="email" v-model="email" type="email" class="input" required />
      </div>

      <div class="field">
        <label class="field-label" for="password">Пароль</label>
        <input id="password" v-model="password" type="password" class="input" required />
      </div>

      <button type="submit" class="btn btn-primary login-btn" :disabled="isLoading">
        {{ isLoading ? 'Входим...' : 'Войти в систему' }}
      </button>

      <div class="demo-roles">
        <span class="demo-label">Быстрый выбор роли (пароль 123456):</span>
        <div class="demo-btns">
          <button type="button" class="btn btn-secondary btn-sm" @click="fillDemo('client@workflow.ru')">
            Client
          </button>
          <button type="button" class="btn btn-secondary btn-sm" @click="fillDemo('operator@workflow.ru')">
            Operator
          </button>
          <button type="button" class="btn btn-secondary btn-sm" @click="fillDemo('agent@workflow.ru')">
            Agent
          </button>
          <button type="button" class="btn btn-secondary btn-sm" @click="fillDemo('admin@workflow.ru')">
            Admin
          </button>
        </div>
      </div>

      <p class="auth-switch">
        Нет аккаунта? <NuxtLink to="/register" class="link">Зарегистрироваться</NuxtLink>
      </p>
    </form>
  </div>
</template>

<style scoped>
.login-wrap {
  min-height: calc(100vh - 64px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
}

.login-card {
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.login-title {
  font-size: 24px;
  text-align: center;
}

.login-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
  text-align: center;
  margin-top: -8px;
}

.warn-box {
  background: rgba(251, 191, 36, 0.14);
  border: 1px solid rgba(251, 191, 36, 0.45);
  color: #FDE68A;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 13px;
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
}

.demo-roles {
  border-top: 1px solid var(--border-color);
  padding-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.demo-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.demo-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.auth-switch {
  text-align: center;
  font-size: 13px;
  color: var(--text-secondary);
}

.link {
  color: #B49EFF;
  text-decoration: underline;
}
</style>
