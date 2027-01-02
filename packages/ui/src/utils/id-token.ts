export function idToken(value: string | number): string {
  return String(value).replace(
    /[^A-Za-z0-9-]/g,
    (char) => `_${char.codePointAt(0)?.toString(16) ?? ''}_`
  )
}
