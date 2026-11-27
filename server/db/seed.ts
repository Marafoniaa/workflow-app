import { createHash } from 'node:crypto'
import { count } from 'drizzle-orm'
import { db } from './index'
import { users, customers, categories, requests, comments, timeline } from './schema'

export function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

export async function ensureSeeded() {
  const countRows = await db.select({ value: count() }).from(users)
  const userCount = countRows.at(0)?.value ?? 0
  if (userCount > 0) return

  const insertedCustomers = await db
    .insert(customers)
    .values([
      { name: 'АО «Вектор»' },
      { name: 'ООО «Сфера»' },
      { name: 'ООО «Пульс»' }
    ])
    .returning()

  const c1 = insertedCustomers.at(0)!

  const insertedCategories = await db
    .insert(categories)
    .values([
      { name: 'Доступ и учётные записи' },
      { name: 'Инфраструктура' },
      { name: 'Отчётность и аналитика' },
      { name: 'Оборудование' }
    ])
    .returning()

  const cat1 = insertedCategories.at(0)!
  const cat2 = insertedCategories.at(1)!
  const cat3 = insertedCategories.at(2)!

  const defaultHash = hashPassword('123456')
  const insertedUsers = await db
    .insert(users)
    .values([
      {
        name: 'Мария Смирнова',
        email: 'client@workflow.ru',
        passwordHash: defaultHash,
        role: 'Client',
        isActive: true,
        customerId: c1.id
      },
      {
        name: 'Брунгильда Б.',
        email: 'operator@workflow.ru',
        passwordHash: defaultHash,
        role: 'Operator',
        isActive: true
      },
      {
        name: 'Олег С.',
        email: 'agent@workflow.ru',
        passwordHash: defaultHash,
        role: 'Agent',
        isActive: true
      },
      {
        name: 'Администратор',
        email: 'admin@workflow.ru',
        passwordHash: defaultHash,
        role: 'Admin',
        isActive: true
      },
      {
        name: 'Иван Архипов (уволен)',
        email: 'inactive@workflow.ru',
        passwordHash: defaultHash,
        role: 'Agent',
        isActive: false
      }
    ])
    .returning()

  const clientUser = insertedUsers.at(0)!
  const operatorUser = insertedUsers.at(1)!
  const agentUser = insertedUsers.at(2)!

  const insertedRequests = await db
    .insert(requests)
    .values([
      {
        number: '#1042',
        title: 'Не работает доступ к CRM',
        description: 'После обновления не удаётся войти в CRM. Появляется сообщение «Доступ запрещён».',
        status: 'Новая',
        priority: 'Высокий',
        customerId: c1.id,
        categoryId: cat1.id,
        authorId: clientUser.id,
        assigneeId: null,
        dueDate: 'Сегодня, 18:00'
      },
      {
        number: '#1041',
        title: 'Ошибка выгрузки отчёта',
        description: 'При экспорте сводного отчёта за месяц система выдаёт ошибку 500.',
        status: 'Назначена',
        priority: 'Критический',
        customerId: c1.id,
        categoryId: cat3.id,
        authorId: clientUser.id,
        assigneeId: agentUser.id,
        dueDate: 'Сегодня, 14:00'
      },
      {
        number: '#1040',
        title: 'Подключить нового сотрудника',
        description: 'Требуется создать учётную запись и выдать доступ к почте.',
        status: 'В работе',
        priority: 'Обычный',
        customerId: c1.id,
        categoryId: cat1.id,
        authorId: clientUser.id,
        assigneeId: operatorUser.id,
        dueDate: 'Завтра, 12:00'
      },
      {
        number: '#1039',
        title: 'Обновить SSL-сертификат',
        description: 'Истекает срок действия сертификата на тестовом стенде.',
        status: 'Решена',
        priority: 'Высокий',
        customerId: c1.id,
        categoryId: cat2.id,
        authorId: clientUser.id,
        assigneeId: agentUser.id,
        statusReason: 'Сертификат перевыпущен и установлен на сервер.',
        dueDate: 'Завтра, 18:00'
      }
    ])
    .returning()

  const req1042 = insertedRequests.at(0)!

  await db.insert(comments).values({
    requestId: req1042.id,
    authorId: clientUser.id,
    text: 'Не можем войти с рабочих компьютеров отдела продаж, нужна помощь.'
  })

  await db.insert(timeline).values([
    { requestId: req1042.id, text: 'Мария Смирнова создала заявку' }
  ])
}
