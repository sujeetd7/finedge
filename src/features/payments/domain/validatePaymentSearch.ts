export function validatePaymentSearch(value: string): string | undefined {
  const normalizedValue = value.trim()

  if (normalizedValue.length > 0 && normalizedValue.length < 2) {
    return 'Enter at least 2 characters.'
  }

  return undefined
}
