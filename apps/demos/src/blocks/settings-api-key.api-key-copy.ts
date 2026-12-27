export const API_KEY_COPY = {
  title: 'Integration keys',
  description: 'Connect the services your workspace uses with your own API keys.',
  storageNote: 'Encrypted and stored for your workspace; sent only with requests to this provider.',

  statusConnected: 'Connected',
  statusRejected: 'Key rejected',
  statusTesting: 'Testing',
  statusNotTested: 'Not tested',
  added: (date: string) => `Added ${date}`,

  addKey: 'Add key',
  addKeyFor: (provider: string) => `Add key for ${provider}`,
  replaceKey: 'Replace key',
  replaceKeyFor: (provider: string) => `Replace key for ${provider}`,
  keyOptions: (provider: string) => `${provider} key options`,
  testKey: 'Test key',
  removeKey: 'Remove key',

  replacesBefore: 'The new key replaces',
  replacesAfter: 'as soon as you save it.',
  pasteKey: (provider: string) => `Paste a key you created in your ${provider} account.`,
  apiKeyTitle: 'API key',
  keyRequired: 'Enter an API key.',
  saveFailedTitle: "The key wasn't saved.",
  cancel: 'Cancel',
  saveKey: 'Save key',
  shortcutGroup: 'Drawer',

  removeDialogTitle: (provider: string) => `Remove the ${provider} key?`,
  removeDialogDescription: (provider: string) =>
    `Features and integrations that use ${provider} stop working until you add a new key.`,

  retry: 'Try again',
  emptyTitle: 'No integrations to connect',
  emptyDescription:
    'Integrations that take an API key show here once they are available to this workspace.',
  permissionTitle: "You don't have access to integration keys",
  permissionDescription: 'Ask an account owner to give your role access to integrations.',
  notFoundTitle: 'Integration keys not found',
  notFoundDescription:
    'This workspace has no integration settings. Check the link or pick another workspace.'
}

export type ApiKeyCopy = typeof API_KEY_COPY
