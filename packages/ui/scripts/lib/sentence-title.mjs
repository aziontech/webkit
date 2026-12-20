const ACRONYMS = {
  ai: 'AI',
  api: 'API',
  cdn: 'CDN',
  cli: 'CLI',
  csv: 'CSV',
  dns: 'DNS',
  faq: 'FAQ',
  http: 'HTTP',
  ip: 'IP',
  json: 'JSON',
  mfa: 'MFA',
  oauth: 'OAuth',
  rtl: 'RTL',
  sql: 'SQL',
  ssl: 'SSL',
  sso: 'SSO',
  tls: 'TLS',
  ui: 'UI',
  url: 'URL',
  waf: 'WAF'
}

const ACRONYM_WORDS = new Set(Object.values(ACRONYMS))

export function sentenceTitle(value) {
  return String(value)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((word) =>
      Object.hasOwn(ACRONYMS, word.toLowerCase()) ? ACRONYMS[word.toLowerCase()] : word
    )
    .map((word, at) => (at === 0 || ACRONYM_WORDS.has(word) ? word : word.toLowerCase()))
    .join(' ')
}
