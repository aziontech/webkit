const trimNewlines = (code: string): string => code.replace(/[\r\n]+$/, '')

export const withoutFinalNewline = <T extends { code: string; original?: string }>(tab: T): T => ({
  ...tab,
  code: trimNewlines(tab.code || ''),
  original: tab.original && trimNewlines(tab.original)
})
