export const dev = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV === true
