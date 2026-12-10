export const promptInput = {
  label: 'Prompt',
  placeholder: 'Ask a question',
  submit: 'Submit',
  stop: 'Stop generating',
  count: '{count}/{max}',
  overLimit: '{count} characters over the limit',
  menuResults: {
    one: '{count} suggestion',
    other: '{count} suggestions'
  },
  noMatch: 'No matches',
  menuReferences: 'References',
  voice: 'Start voice conversation',
  voiceEnd: 'End voice conversation',
  attach: 'Attach files',
  drop: 'Drop files to attach',
  rejectedAccept: {
    one: '{count} file not added: not an accepted type',
    other: '{count} files not added: not an accepted type'
  },
  rejectedSize: {
    one: '{count} file not added: larger than {size}',
    other: '{count} files not added: larger than {size}'
  },
  rejectedCount: {
    one: '{count} file not added: up to {max} files',
    other: '{count} files not added: up to {max} files'
  },
  dictate: 'Dictate',
  dictateStop: 'Stop dictation',
  listening: 'Listening',
  dictationEnded: 'Dictation stopped',
  dictationBlocked: 'Microphone access is blocked',
  dictationFailed: 'Dictation stopped. Try again',
  model: 'Model',
  mode: 'Mode',
  searchModels: 'Search models...',
  providers: 'Providers',
  favorites: 'Favorites',
  addFavorite: 'Add to favorites',
  removeFavorite: 'Remove from favorites',
  noFavorites: 'No favorites yet',
  access: 'Permissions',
  context: 'Choose context',
  contextRemove: 'Remove context',
  tools: 'Tools',
  toolsEnabled: 'Enabled tools',
  addMenu: 'Add',
  camera: 'Camera',
  photos: 'Photos',
  files: 'Files'
} as const
