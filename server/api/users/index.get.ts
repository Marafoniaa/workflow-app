import { dbUsers } from '../../utils/db'

export default defineEventHandler(() => {
  return dbUsers
})
