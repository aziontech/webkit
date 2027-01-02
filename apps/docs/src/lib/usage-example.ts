export const exampleStem = (file: string): string => file.replace(/\.vue$/, '')

export const usageExampleCall = (name: string, file: string): string =>
  `get_usage_example({ name: "${name}", example: "${exampleStem(file)}" })`
