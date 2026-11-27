import { getSessionUser } from '../utils/session'

export default defineEventHandler(async (event) => {
  event.context.user = await getSessionUser(event)
})
