<script setup lang="ts">
definePageMeta({ layout: 'public' })

useSeoMeta({
  title: 'WorkFlow — система управления заявками и обращениями',
  description: 'Принимайте обращения, распределяйте задачи между исполнителями и контролируйте статусы и сроки SLA в одном рабочем окне.',
  ogTitle: 'WorkFlow — система управления заявками и обращениями',
  ogDescription: 'Принимайте обращения, распределяйте задачи между исполнителями и контролируйте статусы в одном окне.',
  ogType: 'website',
  ogUrl: 'http://localhost:3000/'
})

useHead({
  link: [{ rel: 'canonical', href: 'http://localhost:3000/' }]
})

const features = [
  {
    title: 'Единая очередь обращений',
    text: 'Все заявки клиентов собраны в одном месте с быстрым поиском по номеру и теме.'
  },
  {
    title: 'Прозрачные статусы',
    text: 'Каждый этап работы фиксируется: от регистрации новой заявки до подтверждения решения.'
  },
  {
    title: 'Контроль сроков SLA',
    text: 'Понятные приоритеты и дедлайны помогают команде вовремя реагировать на критические задачи.'
  }
]
</script>

<template>
  <div class="landing container">
    <section class="hero">
      <span class="hero-badge">Сервисная платформа для команд поддержки</span>
      <h1 class="hero-title">Управляйте заявками без потерь и хаоса</h1>
      <p class="hero-desc">
        Принимайте обращения, распределяйте задачи между исполнителями и контролируйте статусы в одном рабочем окне.
      </p>
      <div class="hero-actions">
        <NuxtLink to="/login" class="btn btn-primary">Начать работу</NuxtLink>
        <NuxtLink to="/help" class="btn btn-secondary">Центр помощи</NuxtLink>
        <NuxtLink to="/faq" class="btn btn-secondary">Частые вопросы</NuxtLink>
      </div>
    </section>

    <section class="features-grid">
      <div v-for="item in features" :key="item.title" class="card feature-card">
        <h3 class="feature-title">{{ item.title }}</h3>
        <p class="feature-text">{{ item.text }}</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.landing {
  padding-top: 64px;
  padding-bottom: 80px;
}

.hero {
  max-width: 680px;
  margin: 0 auto 64px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.hero-badge {
  background-color: rgba(123, 92, 255, 0.18);
  border: 1px solid rgba(123, 92, 255, 0.4);
  color: #C7B9FF;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
}

.hero-title {
  font-size: 42px;
  line-height: 1.15;
  font-weight: 700;
}

.hero-desc {
  font-size: 17px;
  color: var(--text-secondary);
}

.hero-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 8px;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.feature-title {
  font-size: 18px;
  margin-bottom: 10px;
}

.feature-text {
  font-size: 14px;
  color: var(--text-secondary);
}

@media (max-width: 768px) {
  .hero-title {
    font-size: 30px;
  }
  .features-grid {
    grid-template-columns: 1fr;
  }
}
</style>
