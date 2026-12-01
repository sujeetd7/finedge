import { describe, expect, it } from 'vitest'
import { validatePaymentSearch } from './validatePaymentSearch'

describe('validatePaymentSearch', () => {
  it('rejects a one-character search term', () => {
    expect(validatePaymentSearch('x')).toBe('Enter at least 2 characters.')
  })

  it('accepts empty, whitespace-only, and two-character terms', () => {
    expect(validatePaymentSearch('')).toBeUndefined()
    expect(validatePaymentSearch('   ')).toBeUndefined()
    expect(validatePaymentSearch('ab')).toBeUndefined()
  })
})
