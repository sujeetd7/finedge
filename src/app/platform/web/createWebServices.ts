import {
  MockAuthProvider,
  SecureTokenStorageAdapter,
  type FinEdgeServices,
  type SecureKeyValueStoragePort,
} from '@finedge/core'
import type { NavigateFunction } from 'react-router-dom'

export function createWebServices(
  navigate: NavigateFunction,
): FinEdgeServices {
  const inMemorySecureValues = new Map<string, string>()
  const secureStorage: SecureKeyValueStoragePort = {
    async getSecureItem(key) {
      return inMemorySecureValues.get(key) ?? null
    },
    async setSecureItem(key, value) {
      inMemorySecureValues.set(key, value)
    },
    async removeSecureItem(key) {
      inMemorySecureValues.delete(key)
    },
  }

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
    navigation: {
      navigate: (route) => navigate(route),
      reset: (route) => navigate(route, { replace: true }),
    },
    secureTokenStorage: new SecureTokenStorageAdapter(secureStorage),
    authProvider: new MockAuthProvider(),
    baseUrl: import.meta.env.VITE_API_URL ?? '',
  }
}
