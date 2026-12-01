import type { FinEdgeServices } from '@finedge/core'

export function createWebServices(
  navigate: (route: string) => void,
): FinEdgeServices {
  return {
    storage: {
      async getItem(key) {
        return window.localStorage.getItem(key)
      },
      async setItem(key, value) {
        window.localStorage.setItem(key, value)
      },
      async removeItem(key) {
        window.localStorage.removeItem(key)
      },
    },
    navigation: { navigate },
    baseUrl: import.meta.env.VITE_API_URL ?? '',
  }
}
