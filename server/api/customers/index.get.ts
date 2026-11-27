import { dbCustomers } from '../../utils/db'

export default defineEventHandler(() => {
  return dbCustomers
})
