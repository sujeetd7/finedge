export function getFieldErrors(
  issues: readonly { path: readonly (string | number)[]; message: string }[],
): Record<string, string> {
  return issues.reduce<Record<string, string>>((errors, issue) => {
    const field = issue.path[0]
    if (typeof field === 'string' && errors[field] === undefined) {
      errors[field] = issue.message
    }
    return errors
  }, {})
}
