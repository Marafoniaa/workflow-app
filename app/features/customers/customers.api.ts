import type { ApiCustomer, ApiCategory } from '~/utils/types/api'

export const useCustomersDomain = () => {
  const { data: customers } = useFetch<ApiCustomer[]>('/api/customers', {
    key: 'domain-customers',
    default: () => []
  })

  const { data: categories } = useFetch<ApiCategory[]>('/api/categories', {
    key: 'domain-categories',
    default: () => []
  })

  const getCustomerName = (customerId: number | null): string => {
    if (!customerId) return 'Клиент не указан'
    return customers.value.find((c) => c.id === customerId)?.name ?? 'Клиент не указан'
  }

  const getCategoryName = (categoryId: number | null): string => {
    if (!categoryId) return 'Общие вопросы'
    return categories.value.find((c) => c.id === categoryId)?.name ?? 'Общие вопросы'
  }

  return {
    customers,
    categories,
    getCustomerName,
    getCategoryName
  }
}
