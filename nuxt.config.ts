export default defineNuxtConfig({
  ssr: true,
  modules: ['@pinia/nuxt'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  typescript: {
    strict: true
  },
  vite: {
    define: {
      __VUE_OPTIONS_API__: true,
      __VUE_PROD_DEVTOOLS__: false,
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false
    }
  },
  nitro: {
    replace: {
      __VUE_OPTIONS_API__: 'true',
      __VUE_PROD_DEVTOOLS__: 'false',
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false'
    }
  },
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      titleTemplate: '%s — WorkFlow'
    }
  },
  routeRules: {
    '/': { ssr: true },
    '/faq': { ssr: true },
    '/help': { ssr: true },
    '/articles': { ssr: true },
    '/articles/**': { ssr: true },
    '/dashboard/**': { ssr: false },
    '/requests/**': { ssr: false },
    '/admin/**': { ssr: false },
    '/profile': { ssr: false }
  }
})
