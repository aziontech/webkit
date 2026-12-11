export const TOKEN_SIGN_IN_COPY = {
  form: 'Sign in with a personal token',
  title: 'Sign in with a personal token',
  description: 'Paste a personal token from your Azion account. It is sent only to the Azion API.',
  retry: 'Retry',
  legend: 'Personal token',
  tokenLabel: 'Personal token',
  tokenPlaceholder: 'Paste your token',
  tokenHelp: 'Create one in Account settings, Personal tokens.',
  tokenDocs: 'How to create a personal token',
  remember: 'Remember for this tab',
  rememberHelp: 'Closing the tab signs you out.',
  signIn: 'Sign in',
  footnote:
    'Use a token with only the permissions this app needs, and revoke it in Personal tokens when you are done.',
  tokenRequired: 'Paste your personal token.',
  tokenSpaces: 'A token has no spaces. Copy it again from Personal tokens.',
  rejected:
    'Azion did not accept this token. Check that you copied all of it and that it has not expired or been revoked.',
  noAccess:
    'This token is valid but cannot read what this app needs. Create a token with access to the account and paste it here.',
  rateLimited: 'Azion is limiting requests from this token. Wait a moment and retry.',
  unreachable: 'We could not reach Azion to check the token. Your entry is kept.'
}

export type TokenSignInCopy = typeof TOKEN_SIGN_IN_COPY
