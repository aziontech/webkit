const LANGUAGE_ICON: Record<string, string> = {
  vue: 'az-color az-vue',
  typescript: 'az-color az-typescript',
  ts: 'az-color az-typescript',
  tsx: 'az-color az-typescript',
  javascript: 'az-color az-javascript',
  js: 'az-color az-javascript',
  jsx: 'az-color az-javascript',
  mjs: 'az-color az-javascript',
  cjs: 'az-color az-javascript',
  json: 'az az-json',
  jsonc: 'az az-json',
  html: 'az-color az-html',
  python: 'az-color az-python',
  py: 'az-color az-python',
  rust: 'az-color az-rust',
  rs: 'az-color az-rust',
  graphql: 'az-color az-graphql',
  gql: 'az-color az-graphql',
  sql: 'az az-sql',
  shell: 'az az-terminal',
  bash: 'az az-terminal',
  sh: 'az az-terminal',
  zsh: 'az az-terminal',
  console: 'az az-terminal',
  terraform: 'az-color az-terraform',
  tf: 'az-color az-terraform'
}

const extensionOf = (fileName?: string): string =>
  fileName?.trim().toLowerCase().split('/').pop()?.split('.').slice(1).pop() ?? ''

export const languageIcon = (language?: string, fileName?: string): string | undefined =>
  LANGUAGE_ICON[language?.trim().toLowerCase() ?? ''] ?? LANGUAGE_ICON[extensionOf(fileName)]

export const resolveFileIcon = (language?: string, fileIcon?: string, fileName?: string): string =>
  fileIcon || languageIcon(language, fileName) || 'az az-file'
