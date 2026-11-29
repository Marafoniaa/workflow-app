<script setup lang="ts">
import type { RequestStatus, RequestPriority } from '#shared/types/workflow'
import {
  STATUSES_REQUIRING_REASON,
  validateAttachmentsSelection
} from '#shared/utils/workflowRules'

const route = useRoute()
const id = computed(() => String(route.params.id))

const { user } = useAuth()
const { users, fetchRequestById, normalizeRequest, patchRequest, addComment } = useRequests()
const { data, pending, error, refresh } = await fetchRequestById(id)

const request = computed(() => (data.value ? normalizeRequest(data.value) : null))

const bannerError = ref('')
const bannerSuccess = ref('')

const pendingStatus = ref<RequestStatus | ''>('')
const statusReasonInput = ref('')

const escalateModalOpen = ref(false)
const escalateReason = ref('')
const escalateError = ref('')
const escalateSubmitting = ref(false)

const attachModalOpen = ref(false)
const selectedFiles = ref<Array<{ name: string; type: string; size: number }>>([])
const attachError = ref('')
const attachUploading = ref(false)

const commentSubmitting = ref(false)
const commentSuccess = ref(false)
const commentError = ref('')

const statuses: RequestStatus[] = [
  'Новая',
  'Назначена',
  'В работе',
  'Ожидание',
  'Эскалирована',
  'Решена',
  'Закрыта'
]

const priorities: RequestPriority[] = ['Критический', 'Высокий', 'Обычный', 'Низкий']
const staffUsers = computed(() => users.value.filter((u) => u.role !== 'Client'))

async function handleAssigneeChange(val: string) {
  if (!request.value) return
  bannerError.value = ''
  bannerSuccess.value = ''
  try {
    await patchRequest(request.value.id, {
      assigneeId: val ? Number(val) : null
    })
    bannerSuccess.value = 'Исполнитель обновлён'
    await refresh()
    await refreshNuxtData('header-notifications')
  } catch (err: any) {
    bannerError.value = err?.data?.statusMessage || 'Не удалось назначить исполнителя'
    await refresh()
  }
}

async function handlePriorityChange(newPriority: RequestPriority) {
  if (!request.value || request.value.priority === newPriority) return
  bannerError.value = ''
  bannerSuccess.value = ''
  try {
    await patchRequest(request.value.id, { priority: newPriority })
    bannerSuccess.value = `Приоритет изменён на «${newPriority}»`
    await refresh()
  } catch (err: any) {
    bannerError.value = err?.data?.statusMessage || 'Не удалось изменить приоритет'
  }
}

function onSelectStatus(newStatus: RequestStatus) {
  if (!request.value || request.value.status === newStatus) return
  bannerError.value = ''
  bannerSuccess.value = ''

  if (newStatus === 'Эскалирована') {
    openEscalateModal()
    return
  }

  if (STATUSES_REQUIRING_REASON.includes(newStatus)) {
    pendingStatus.value = newStatus
    statusReasonInput.value = ''
  } else {
    pendingStatus.value = ''
    applyStatusChange(newStatus)
  }
}

async function applyStatusChange(targetStatus: RequestStatus, reason?: string) {
  if (!request.value) return
  bannerError.value = ''
  bannerSuccess.value = ''
  try {
    await patchRequest(request.value.id, {
      status: targetStatus,
      statusReason: reason
    })
    pendingStatus.value = ''
    statusReasonInput.value = ''
    bannerSuccess.value = `Статус изменён на «${targetStatus}»`
    await refresh()
    await refreshNuxtData('header-notifications')
  } catch (err: any) {
    bannerError.value = err?.data?.statusMessage || 'Недопустимый переход статуса'
    await refresh()
  }
}

function openEscalateModal() {
  escalateReason.value = ''
  escalateError.value = ''
  escalateModalOpen.value = true
}

async function submitEscalation() {
  if (!request.value || escalateSubmitting.value) return
  if (!escalateReason.value.trim()) {
    escalateError.value = 'Укажите причину эскалации'
    return
  }

  escalateSubmitting.value = true
  escalateError.value = ''
  try {
    await patchRequest(request.value.id, {
      status: 'Эскалирована',
      statusReason: escalateReason.value.trim()
    })
    escalateModalOpen.value = false
    bannerSuccess.value = 'Заявка эскалирована'
    await refresh()
    await refreshNuxtData('header-notifications')
  } catch (err: any) {
    escalateError.value = err?.data?.statusMessage || 'Не удалось эскалировать заявку'
  } finally {
    escalateSubmitting.value = false
  }
}

function openAttachModal() {
  selectedFiles.value = []
  attachError.value = ''
  attachModalOpen.value = true
}

function onFilesPicked(e: Event) {
  const input = e.target as HTMLInputElement
  const list = Array.from(input.files || []).map((f) => ({
    name: f.name,
    type: f.type,
    size: f.size
  }))
  selectedFiles.value = list
  const check = validateAttachmentsSelection(list, request.value?.attachments.length ?? 0)
  attachError.value = check.ok ? '' : (check.error || '')
}

async function uploadSelectedFiles() {
  if (!request.value || attachUploading.value) return
  const check = validateAttachmentsSelection(
    selectedFiles.value,
    request.value.attachments.length
  )
  if (!check.ok) {
    attachError.value = check.error || 'Ошибка проверки файлов'
    return
  }

  attachUploading.value = true
  attachError.value = ''
  try {
    await $fetch('/api/attachments', {
      method: 'POST',
      body: {
        requestId: request.value.id,
        files: selectedFiles.value
      }
    })
    attachModalOpen.value = false
    bannerSuccess.value = 'Вложение загружено'
    await refresh()
  } catch (err: any) {
    attachError.value = err?.data?.statusMessage || 'Не удалось загрузить файл'
  } finally {
    attachUploading.value = false
  }
}

async function handleCommentSubmit(text: string) {
  if (!request.value) return
  commentSubmitting.value = true
  commentSuccess.value = false
  commentError.value = ''
  try {
    await addComment(request.value.id, text)
    commentSuccess.value = true
    await refresh()
  } catch (err: any) {
    commentError.value = err?.data?.statusMessage || 'Не удалось отправить комментарий'
  } finally {
    commentSubmitting.value = false
  }
}
</script>

<template>
  <div class="detail-page">
    <div class="detail-top">
      <NuxtLink to="/requests" class="back-link">← К списку заявок</NuxtLink>

      <button
        v-if="request && user?.role !== 'Client' && request.status !== 'Закрыта'"
        type="button"
        class="btn btn-secondary btn-sm"
        @click="openEscalateModal"
      >
        Эскалировать
      </button>
    </div>

    <div v-if="bannerError" class="card notice-banner notice-error">{{ bannerError }}</div>
    <div v-if="bannerSuccess" class="card notice-banner notice-success">{{ bannerSuccess }}</div>

    <div v-if="pending" class="card state-box">Загружаем заявку из базы данных...</div>

    <div v-else-if="error || !request" class="card state-box">
      <h2>{{ error?.statusCode === 403 ? 'Нет доступа к заявке (403)' : 'Заявка не найдена' }}</h2>
      <p>{{ (error?.data as { statusMessage?: string })?.statusMessage || 'Проверьте права доступа или номер заявки.' }}</p>
      <NuxtLink to="/requests" class="btn btn-primary">К списку заявок</NuxtLink>
    </div>

    <div v-else class="detail-grid">
      <div class="detail-main">
        <div class="card info-card">
          <div class="info-head">
            <span class="req-num">{{ request.number }}</span>
            <span class="created-at">Создана {{ request.createdAt }}</span>
            <StatusBadge :status="request.status"></StatusBadge>
            <PriorityBadge :priority="request.priority"></PriorityBadge>
            <span v-if="request.isSlaOverdue" class="sla-overdue-badge">
              SLA: Просрочено
            </span>
          </div>

          <h1 class="detail-title">{{ request.title }}</h1>
          <p class="detail-desc">{{ request.description }}</p>

          <div v-if="request.statusReason" class="reason-box">
            <strong>Комментарий к статусу («{{ request.status }}»):</strong>
            <p>{{ request.statusReason }}</p>
          </div>

          <div class="meta-grid">
            <div class="meta-item">
              <span class="meta-label">Клиент</span>
              <span class="meta-val">{{ request.client }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Категория</span>
              <span class="meta-val">{{ request.category }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Исполнитель</span>
              <span class="meta-val">{{ request.assignee }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Срок решения (SLA)</span>
              <span class="meta-val" :class="{ 'overdue-text': request.isSlaOverdue }">
                {{ request.dueDate }}
              </span>
            </div>
          </div>

          <div class="attachments-section">
            <div class="attachments-head">
              <strong>Вложения ({{ request.attachments.length }}/5)</strong>
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                @click="openAttachModal"
              >
                + Прикрепить файл
              </button>
            </div>

            <div v-if="request.attachments.length === 0" class="no-files">
              Файлы не прикреплены
            </div>
            <div v-else class="files-list">
              <div v-for="file in request.attachments" :key="file.id" class="file-chip">
                <span>📎 {{ file.fileName }}</span>
                <span class="file-size">({{ Math.max(1, Math.round(file.sizeBytes / 1024)) }} КБ)</span>
              </div>
            </div>
          </div>
        </div>

           <RequestComments
          :comments="request.comments"
          :is-submitting="commentSubmitting"
          :submit-success="commentSuccess"
          :submit-error="commentError"
          @submit="handleCommentSubmit"
        />
      </div>

      <aside class="detail-side">
        <div class="card">
          <h3>Управление заявкой</h3>
          <div class="controls-box">
            <div class="form-field">
              <label for="detail-assignee" class="meta-label">Исполнитель</label>
              <select
                id="detail-assignee"
                :value="data?.assigneeId || ''"
                class="select"
                @change="handleAssigneeChange(($event.target as HTMLSelectElement).value)"
              >
                <option value="">Не назначен</option>
                <option
                  v-for="u in staffUsers"
                  :key="u.id"
                  :value="u.id"
                  :disabled="!u.isActive"
                >
                  {{ u.name }} ({{ u.role }}){{ !u.isActive ? ' [неактивен]' : '' }}
                </option>
              </select>
            </div>

            <div class="form-field">
              <label for="detail-priority" class="meta-label">Приоритет</label>
              <select
                id="detail-priority"
                :value="request.priority"
                class="select"
                @change="handlePriorityChange(($event.target as HTMLSelectElement).value as RequestPriority)"
              >
                <option v-for="p in priorities" :key="p" :value="p">{{ p }}</option>
              </select>
            </div>

            <div class="form-field">
              <label for="detail-status" class="meta-label">Статус</label>
              <select
                id="detail-status"
                :value="pendingStatus || request.status"
                class="select"
                @change="onSelectStatus(($event.target as HTMLSelectElement).value as RequestStatus)"
              >
                <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
              </select>
            </div>

            <div v-if="pendingStatus" class="reason-form">
              <label :for="`status-reason`" class="meta-label">
                Причина / решение для статуса «{{ pendingStatus }}» *
              </label>
              <textarea
                id="status-reason"
                v-model="statusReasonInput"
                class="input"
                rows="3"
                placeholder="Укажите причину смены статуса"
              />
              <div class="reason-btns">
                <button
                  type="button"
                  class="btn btn-primary btn-sm"
                  :disabled="!statusReasonInput.trim()"
                  @click="applyStatusChange(pendingStatus as RequestStatus, statusReasonInput)"
                >
                  Подтвердить
                </button>
                <button
                  type="button"
                  class="btn btn-secondary btn-sm"
                  @click="pendingStatus = ''"
                >
                  Отмена
                </button>
              </div>
            </div>
          </div>

          <div v-if="request.status === 'Решена'" class="client-hint" style="margin-top: 16px;">
            Сотрудник отметил заявку как решённую. Вы можете закрыть обращение.
            <button
              type="button"
              class="btn btn-primary"
              style="margin-top: 10px;"
              @click="applyStatusChange('Закрыта', 'Решение подтверждено клиентом')"
            >
              Подтвердить и закрыть
            </button>
          </div>
        </div>
      </aside>
    </div>

    <div
      v-if="escalateModalOpen"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      @click.self="escalateModalOpen = false"
    >
      <div class="card modal-box">
        <h2>Эскалация заявки</h2>
        <p class="modal-sub">Укажите причину передачи обращения</p>
        <label for="escalate-reason" class="meta-label">Причина эскалации</label>
        <textarea
          id="escalate-reason"
          v-model="escalateReason"
          class="input"
          rows="3"
          placeholder="Опишите, почему требуется эскалация"
        />
        <div v-if="escalateError" class="field-err">{{ escalateError }}</div>
        <div class="modal-actions">
          <button
            type="button"
            class="btn btn-secondary"
            @click="escalateModalOpen = false"
          >
            Отмена
          </button>
          <button
            type="button"
            class="btn btn-primary"
            :disabled="escalateSubmitting"
            @click="submitEscalation"
          >
            {{ escalateSubmitting ? 'Отправляем...' : 'Подтвердить эскалацию' }}
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="attachModalOpen"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      @click.self="attachModalOpen = false"
    >
      <div class="card modal-box">
        <h2>Прикрепить файл</h2>
        <p class="modal-sub">
          Форматы PNG, JPG или PDF. Размер до 10 МБ, не более 5 файлов.
        </p>
        <input
          type="file"
          accept=".png,.jpg,.jpeg,.pdf"
          multiple
          class="input"
          @change="onFilesPicked"
        />
        <div v-if="attachError" class="field-err">{{ attachError }}</div>
        <div class="modal-actions">
          <button
            type="button"
            class="btn btn-secondary"
            @click="attachModalOpen = false"
          >
            Отмена
          </button>
          <button
            type="button"
            class="btn btn-primary"
            :disabled="attachUploading || selectedFiles.length === 0 || Boolean(attachError)"
            @click="uploadSelectedFiles"
          >
            {{ attachUploading ? 'Загрузка файла...' : 'Загрузить файл' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>