export const API_KEY_COPY = {
  title: 'Integration keys',
  description: 'Connect external services and integrations with your own API keys.',

  connection: 'Connection',
  providerTitle: 'Provider',
  providerDescription: 'The integration or service the key belongs to.',
  apiKeyTitle: 'API key',
  storageNote:
    'Encrypted and stored for your workspace; sent only with requests to the selected provider.',
  keyPlaceholder: (masked: string) => `Replace ${masked}`,
  keyRequired: 'Enter an API key.',

  statusTitle: 'Status',
  statusDescription: 'Whether a key is saved for this provider and if it works.',
  statusNoKey: 'No key saved',
  statusTesting: 'Testing',
  statusConnected: 'Connected',
  statusFailed: 'Connection failed',
  statusSaved: 'Saved',

  removeKey: 'Remove key',
  testConnection: 'Test connection',
  replaceKey: 'Replace key',
  saveKey: 'Save key',

  testFailedTitle: "The key didn't work.",
  saveFailedTitle: "The key wasn't saved.",
  enterNewKey: 'Enter a new key',

  removeDialogTitle: (provider: string) => `Remove the ${provider} key?`,
  removeDialogDescription: (provider: string) =>
    `Features and integrations that use ${provider} stop working until you save a new key.`
}

export type ApiKeyCopy = typeof API_KEY_COPY
