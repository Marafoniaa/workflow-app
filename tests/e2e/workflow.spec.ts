import { test, expect } from '@playwright/test'

test.describe('Сквозной пользовательский сценарий WorkFlow (E2E)', () => {
  test('login -> create request -> assign -> change status -> comment -> reload -> logout', async ({ page }) => {
    const uniqueTitle = `Автотест E2E ${Date.now()}`

    await page.goto('/login')
    await page.fill('#email', 'operator@workflow.ru')
    await page.fill('#password', '123456')
    await page.click('button[type="submit"]')

    await expect(page).toHaveURL(/\/dashboard/)

    await page.goto('/requests')
    await page.click('button:has-text("+ Создать заявку")')

    await page.fill('#m-title', uniqueTitle)
    await page.fill('#m-desc', 'Подробное описание тестовой проблемы для проверки E2E.')
    await page.click('button[type="submit"]:has-text("Создать заявку")')

    const createdCard = page.locator('.req-card', { hasText: uniqueTitle })
    await expect(createdCard).toBeVisible()
    await createdCard.click()

    const assigneeSelect = page.locator('#detail-assignee')
    await assigneeSelect.selectOption({ label: 'Олег С. (Agent)' })
    await expect(page.locator('.notice-success')).toContainText('Исполнитель обновлён')

    const statusSelect = page.locator('#detail-status')
    await statusSelect.selectOption('В работе')
    await expect(page.locator('.notice-success')).toContainText('В работе')

    await statusSelect.selectOption('Решена')
    await page.fill('#status-reason', 'Проблема устранена в рамках E2E-теста')
    await page.click('button:has-text("Подтвердить")')
    await expect(page.locator('.notice-success')).toContainText('Решена')

    const commentText = 'Проверка сохранения комментария в PostgreSQL'
    await page.fill('.comment-form textarea', commentText)
    await page.click('.comment-form button[type="submit"]')
    await expect(page.locator('.comment-body', { hasText: commentText })).toBeVisible()

    await page.reload()
    await expect(page.locator('.comment-body', { hasText: commentText })).toBeVisible()

    await page.click('button:has-text("Выйти")')
    await expect(page).toHaveURL(/\/login/)

    await page.goto('/requests')
    await expect(page).toHaveURL(/\/login\?expired=1/)
  })
})
