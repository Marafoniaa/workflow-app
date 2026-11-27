import { dbRequests } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const query = getQuery(event)

  await new Promise((resolve) => setTimeout(resolve, 350))

  if (query.simulateError === '429') {
    throw createError({ statusCode: 429, statusMessage: 'Too Many Requests' })
  }
  if (query.simulateError === '500') {
    throw createError({ statusCode: 500, statusMessage: 'Internal Server Error' })
  }

  const found = dbRequests.find((r) => r.id === id)
  if (!found) {
    throw createError({ statusCode: 404, statusMessage: 'Заявка не найдена' })
  }

  return found
})
