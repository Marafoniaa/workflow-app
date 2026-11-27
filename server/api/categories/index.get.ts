import { dbCategories } from '../../utils/db'

export default defineEventHandler(() => {
  return dbCategories
})
