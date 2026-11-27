import { defineStore } from 'pinia'

export type ListDensity = 'comfortable' | 'compact'

const STORAGE_KEY = 'workflow-ui-preferences'

export const usePreferencesStore = defineStore('preferences', () => {
  const density = ref<ListDensity>('comfortable')

  if (import.meta.client) {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.density === 'compact' || parsed.density === 'comfortable') {
          density.value = parsed.density
        }
      }
    } catch {
    }
  }

  function setDensity(newDensity: ListDensity) {
    density.value = newDensity
    if (import.meta.client) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ density: newDensity }))
    }
  }

  return {
    density,
    setDensity
  }
})
