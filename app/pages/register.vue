<script setup lang="ts">
definePageMeta({ layout: 'public' })

const { register } = useAuth()
const name = ref('')
const email = ref('')
const companyName = ref('АО «Вектор»')
const password = ref('')
const errorMsg = ref('')
const isLoading = ref(false)

async function handleRegister() {
  errorMsg.value = ''
  isLoading.value = true
  try {
    await register({
      name: name.value,
      email: email.value,
      password: password.value,
      companyName: companyName.value
    })
    await navigateTo('/dashboard')
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'Ошибка регистрации'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="login-wrap container">
    <form class="card login-card" @submit.prevent="handleRegister">
      <h1 class="login-title">Регистрация клиента</h1>
      <p class="login-subtitle">Создайте учётную запись для отправки заявок</p>

      <div v-if="errorMsg" class="error-box">{{ errorMsg }}</div>

      <div class="field">
        <label class="field-label" for="r-name">Имя и фамилия</label>
        <input id="r-name" v-model="name" type="text" class="input" placeholder="Иван Петров" required />
      </div>

      <div class="field">
        <label class="field-label" for="r-email">Email</label>
        <input id="r-email" v-model="email" type="email" class="input" placeholder="ivan@company.ru" required />
      </div>

      <div class="field">
        <label class="field-label" for="r-company">Организация</label>
        <input id="r-company" v-model="companyName" type="text" class="input" placeholder="ООО «Новая Компания»" />
      </div>

      <div class="field">
        <label class="field-label" for="r-pass">Пароль (минимум 6 символов)</label>
        <input id="r-pass" v-model="password" type="password" class="input" required />
      </div>

      <button type="submit" class="btn btn-primary login-btn" :disabled="isLoading">
        {{ isLoading ? 'Создание...' : 'Зарегистрироваться' }}
      </button>

      <p class="auth-switch">
        Уже есть аккаунт? <NuxtLink to="/login" class="link">Войти</NuxtLink>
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
