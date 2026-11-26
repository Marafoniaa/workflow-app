<script setup lang="ts">
definePageMeta({ layout: 'public' })
</script>

<template>
  <div class="landing container">
    <section class="hero">
      <div class="hero-content">
        <span class="hero-tag">Сервис управления заявками</span>
        <h1 class="hero-title">Единое рабочее пространство для поддержки клиентов</h1>
        <p class="hero-subtitle">
          Принимайте обращения, назначайте исполнителей, отслеживайте статусы и историю изменений в одном интерфейсе.
        </p>
        <div class="hero-actions">
          <NuxtLink to="/login" class="btn btn-primary">Начать работу</NuxtLink>
          <NuxtLink to="/dashboard" class="btn btn-secondary">Открыть демо-кабинет</NuxtLink>
        </div>
      </div>

      <div class="hero-preview card">
        <div class="preview-header">
          <span class="dot red"></span>
          <span class="dot yellow"></span>
          <span class="dot green"></span>
          <span class="preview-title">WorkFlow · Очередь заявок</span>
        </div>
        <div class="preview-list">
          <div class="preview-item">
            <div>
              <div class="preview-num">#1042 · АО «Вектор»</div>
              <div class="preview-name">Не работает доступ к CRM</div>
            </div>
            <StatusBadge status="Новая" />
          </div>
          <div class="preview-item">
            <div>
              <div class="preview-num">#1038 · ООО «Сфера»</div>
              <div class="preview-name">Настроить резервное копирование</div>
            </div>
            <StatusBadge status="В работе" />
          </div>
          <div class="preview-item">
            <div>
              <div class="preview-num">#1037 · ООО «Пульс»</div>
              <div class="preview-name">Сбой печати документов</div>
            </div>
            <StatusBadge status="Решена" />
          </div>
        </div>
      </div>
    </section>

    <section class="features">
      <div class="card feature-card">
        <h3>Прозрачные статусы</h3>
        <p>Контролируйте каждый этап заявки от создания до закрытия без потери контекста.</p>
      </div>
      <div class="card feature-card">
        <h3>История и комментарии</h3>
        <p>Вся переписка с клиентом и лог действий сотрудников хранятся в одной карточке.</p>
      </div>
      <div class="card feature-card">
        <h3>Быстрая фильтрация</h3>
        <p>Мгновенный поиск нужных обращений по статусу, приоритету и ответственному.</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.landing {
  padding-top: 56px;
  padding-bottom: 64px;
  display: flex;
  flex-direction: column;
  gap: 56px;
}

.hero {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 40px;
  align-items: center;
}

.hero-tag {
  display: inline-block;
  font-size: 12px;
  color: #B49EFF;
  background: rgba(123, 92, 255, 0.18);
  padding: 6px 12px;
  border-radius: 20px;
  margin-bottom: 16px;
}

.hero-title {
  font-size: 40px;
  line-height: 1.2;
  margin-bottom: 16px;
}

.hero-subtitle {
  color: var(--text-secondary);
  font-size: 16px;
  margin-bottom: 28px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.preview-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color);
  margin-bottom: 16px;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
.dot.red { background: #F87171; }
.dot.yellow { background: #FBBF24; }
.dot.green { background: #4ADE80; }

.preview-title {
  margin-left: 8px;
  font-size: 13px;
  color: var(--text-secondary);
}

.preview-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.preview-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: var(--bg-input);
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.preview-num {
  font-size: 12px;
  color: var(--text-secondary);
}

.preview-name {
  font-size: 14px;
  font-weight: 500;
}

.features {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.feature-card h3 {
  font-size: 17px;
  margin-bottom: 8px;
}

.feature-card p {
  font-size: 14px;
  color: var(--text-secondary);
}

@media (max-width: 768px) {
  .hero {
    grid-template-columns: 1fr;
  }
  .hero-title {
    font-size: 28px;
  }
  .features {
    grid-template-columns: 1fr;
  }
}
</style>
