import { ensureSeeded } from '../db/seed'

export default defineNitroPlugin(async () => {
  try {
    await ensureSeeded()
    console.log('[DB] PostgreSQL проверена и готова к работе')
  } catch (err) {
    console.error('[DB] Ошибка подключения или инициализации PostgreSQL:', err)
  }
})
