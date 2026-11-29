import { useAuthDomain } from '~/features/auth/auth.api'

export const useAuth = () => {
  return useAuthDomain()
}
