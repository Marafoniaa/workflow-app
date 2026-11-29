export default defineNitroPlugin(() => {
  const g = globalThis as Record<string, unknown>
  g.__VUE_OPTIONS_API__ = true
  g.__VUE_PROD_DEVTOOLS__ = false
  g.__VUE_PROD_HYDRATION_MISMATCH_DETAILS__ = false
})
