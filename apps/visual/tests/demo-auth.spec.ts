import { expect, type Page, test } from '@playwright/test'

import { DEMOS, label, type Mode, prepare, query, settle, shot, skipPendingBaseline } from './lib'

const SIGN_IN = `${DEMOS}/console/auth/sign-in`

async function signIn(page: Page, email: string, password: string) {
  await page.goto(SIGN_IN)
  await page.getByRole('textbox', { name: 'Email' }).fill(email)
  await page.getByRole('button', { name: 'Continue with email' }).click()
  await page.getByRole('textbox', { name: 'Password' }).fill(password)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
}

test.describe('demo sign-in flow', () => {
  test.beforeEach(async ({ page }) => {
    await prepare(page, { theme: 'dark', width: 1280 })
  })

  test('sign in → two-step code → console home', async ({ page }) => {
    await page.goto(SIGN_IN)
    await expect(page.getByRole('textbox', { name: 'Email' })).toBeFocused()
    await signIn(page, 'jane.doe@example.com', 'correct-horse')
    await expect(page).toHaveURL(/\/console\/auth\/two-step\?email=/)
    const code = page.getByRole('textbox', { name: 'Authentication code' })
    await expect(code).toBeFocused()
    await expect(page.getByText('shows for jane.doe@example.com.')).toBeVisible()
    await code.fill('123456')
    await expect(page).toHaveURL(/\/console$/)
  })

  test('a wrong password goes on the cleared, focused password field', async ({ page }) => {
    await signIn(page, 'jane.doe@example.com', 'wrong-password')
    const password = page.getByRole('textbox', { name: 'Password' })
    await expect(
      page.getByText('Incorrect email or password. Check both and try again.')
    ).toBeVisible()
    await expect(password).toHaveValue('')
    await expect(password).toBeFocused()
    await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0)
  })

  test('a locked account explains how to unlock and offers no Try again', async ({ page }) => {
    await signIn(page, 'locked@example.com', 'correct-horse')
    await expect(
      page.getByRole('alert').filter({ hasText: 'This account is locked' })
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Forgot your password?' }).click()
    await expect(page).toHaveURL(/\/console\/auth\/forgot-password$/)
    await expect(page.getByRole('textbox', { name: 'Email' })).toHaveValue('locked@example.com')
  })

  test('a rate limit is a warning with Try again that keeps the entry', async ({ page }) => {
    await signIn(page, 'limited@example.com', 'correct-horse')
    await expect(
      page.getByRole('alert').filter({ hasText: 'Too many sign-in attempts' })
    ).toBeVisible()
    await expect(page.getByRole('textbox', { name: 'Password' })).toHaveValue('correct-horse')
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
  })

  test('a server error keeps the card, the entry and Try again', async ({ page }) => {
    await signIn(page, 'error@example.com', 'correct-horse')
    await expect(page.getByRole('alert').filter({ hasText: 'Error 500.' })).toBeVisible()
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByRole('alert').filter({ hasText: 'Error 500.' })).toBeVisible()
    await expect(page.getByRole('textbox', { name: 'Password' })).toHaveValue('correct-horse')
  })

  test('an invalid two-step code goes on the cleared, focused field', async ({ page }) => {
    await page.goto(`${DEMOS}/console/auth/two-step?email=jane.doe@example.com`)
    const code = page.getByRole('textbox', { name: 'Authentication code' })
    await code.fill('000000')
    await expect(page.getByText('That code is not valid.')).toBeVisible()
    await expect(code).toHaveValue('')
    await expect(code).toBeFocused()
    await expect(page).toHaveURL(/\/two-step/)
  })

  test('forgot password → sent → new password → signed in again', async ({ page }) => {
    await signIn(page, 'jane.doe@example.com', 'wrong-password')
    await page.getByRole('button', { name: 'Forgot your password?' }).click()
    await expect(page).toHaveURL(/\/console\/auth\/forgot-password$/)
    await page.getByRole('button', { name: 'Send reset link' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Check your inbox' })).toBeVisible()
    await page.getByRole('button', { name: 'Set a new password' }).click()
    await expect(page).toHaveURL(/\/console\/auth\/reset-password$/)
    await page.getByRole('textbox', { name: 'New password' }).fill('Acme-demo-2026')
    await page.getByRole('textbox', { name: 'Confirm password' }).fill('Acme-demo-2026')
    await page.getByRole('button', { name: 'Reset password' }).click()
    await expect(page).toHaveURL(/\/console\/auth\/sign-in$/)
    await expect(page.getByText('Password updated. Sign in with the new one.')).toBeVisible()
    await expect(page.getByRole('textbox', { name: 'Password' })).not.toHaveAttribute(
      'aria-invalid',
      'true'
    )
  })

  test('an expired reset link opens Reset your password with a warning', async ({ page }) => {
    await page.goto(`${DEMOS}/console/auth/reset-password?token=expired`)
    await expect(page.getByRole('heading', { level: 1, name: 'Reset your password' })).toBeVisible()
    await expect(
      page.getByRole('alert').filter({ hasText: 'This reset link expired' })
    ).toBeVisible()
  })

  test('sign up → check your inbox, the same answer for any address', async ({ page }) => {
    await page.goto(`${DEMOS}/console/auth/sign-up`)
    await page.getByRole('button', { name: 'Sign up', exact: true }).click()
    await expect(page.getByRole('textbox', { name: 'Work email' })).toBeFocused()
    await page.getByRole('textbox', { name: 'Work email' }).fill('sam.lee@example.com')
    await page.getByRole('textbox', { name: 'Password' }).fill('Acme-demo-2026')
    await page.getByRole('button', { name: 'Sign up', exact: true }).click()
    await expect(page).toHaveURL(/\/console\/auth\/verify\?email=sam\.lee/)
    await expect(page.getByRole('heading', { level: 1, name: 'Check your inbox' })).toBeVisible()
    await expect(page.getByText('We sent a verification link to sam.lee@example.com')).toBeVisible()
  })

  test('an invitation → account → console home', async ({ page }) => {
    await page.goto(`${DEMOS}/console/auth/invite/acme-developer`)
    await expect(page.getByRole('heading', { level: 1, name: 'Join Acme on Azion' })).toBeVisible()
    await page.getByRole('button', { name: 'Accept invitation' }).click()
    await expect(page.getByRole('textbox', { name: 'Full name' })).toBeFocused()
    await page.getByRole('textbox', { name: 'Full name' }).fill('Sam Lee')
    await page.getByRole('textbox', { name: 'Password' }).fill('Acme-demo-2026')
    await page.getByRole('button', { name: 'Accept invitation' }).click()
    await expect(page).toHaveURL(/\/console$/)
  })

  test('an expired invitation says who to ask and leads back to sign in', async ({ page }) => {
    await page.goto(`${DEMOS}/console/auth/invite/expired`)
    await expect(
      page.getByRole('alert').filter({ hasText: 'This invitation expired.' })
    ).toBeVisible()
    await expect(page.getByRole('textbox')).toHaveCount(0)
    await page.getByRole('link', { name: 'Return to sign in' }).click()
    await expect(page).toHaveURL(/\/console\/auth\/sign-in$/)
  })

  test('the flow follows the demo language', async ({ page }) => {
    await page.goto(`${SIGN_IN}?lang=pt-BR`)
    await expect(
      page.getByRole('heading', { level: 1, name: 'Boas-vindas de volta' })
    ).toBeVisible()
    await page.getByRole('textbox', { name: 'E-mail' }).fill('limited@example.com')
    await page.getByRole('button', { name: 'Continuar com e-mail' }).click()
    await page.getByRole('textbox', { name: 'Senha' }).fill('correct-horse')
    await page.getByRole('button', { name: 'Entrar', exact: true }).click()
    await expect(
      page.getByRole('alert').filter({ hasText: 'Muitas tentativas de login' })
    ).toBeVisible()
    await page.goto(`${DEMOS}/console/auth/sign-up?lang=pt-BR`)
    await expect(
      page.getByRole('heading', { level: 1, name: 'Crie uma conta gratuita' })
    ).toBeVisible()
  })
})

const AUTH_SCREENS = [
  { name: 'sign-in', path: '/console/auth/sign-in' },
  { name: 'forgot-password', path: '/console/auth/forgot-password' },
  { name: 'reset-password', path: '/console/auth/reset-password' },
  { name: 'reset-link-expired', path: '/console/auth/reset-password?token=expired' },
  { name: 'sign-up', path: '/console/auth/sign-up' },
  { name: 'verify', path: '/console/auth/verify?email=sam.lee@example.com' },
  { name: 'two-step', path: '/console/auth/two-step?email=jane.doe@example.com' },
  { name: 'invite', path: '/console/auth/invite/acme-developer' },
  { name: 'invite-expired', path: '/console/auth/invite/expired' }
]

const AUTH_MODES: Mode[] = [
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 390 }
]

const withQuery = (path: string, mode: Mode) => {
  const extra = query(mode)
  return extra && path.includes('?') ? `${path}&${extra.slice(1)}` : `${path}${extra}`
}

for (const screen of AUTH_SCREENS) {
  for (const mode of AUTH_MODES) {
    test(`demo auth ${screen.name} ${label(mode)}`, { tag: '@screenshot' }, async ({ page }) => {
      const path = `demos/auth/${screen.name}--${label(mode)}.png`
      skipPendingBaseline(path)
      await prepare(page, mode)
      await page.goto(`${DEMOS}${withQuery(screen.path, mode)}`)
      await settle(page)
      await expect(page).toHaveScreenshot(shot(path))
    })
  }
}

const SIGN_IN_OUTCOMES = [
  {
    name: 'incorrect-credentials',
    email: 'jane.doe@example.com',
    password: 'wrong-password',
    text: 'Incorrect email or password.'
  },
  {
    name: 'locked',
    email: 'locked@example.com',
    password: 'correct-horse',
    text: 'This account is locked'
  },
  {
    name: 'rate-limited',
    email: 'limited@example.com',
    password: 'correct-horse',
    text: 'Too many sign-in attempts'
  },
  {
    name: 'server-error',
    email: 'error@example.com',
    password: 'correct-horse',
    text: 'Error 500.'
  }
]

for (const outcome of SIGN_IN_OUTCOMES) {
  const mode: Mode = { theme: 'light', width: 1280 }
  test(
    `demo auth sign-in ${outcome.name} ${label(mode)}`,
    { tag: '@screenshot' },
    async ({ page }) => {
      const path = `demos/auth/sign-in-${outcome.name}--${label(mode)}.png`
      skipPendingBaseline(path)
      await prepare(page, mode)
      await signIn(page, outcome.email, outcome.password)
      await expect(page.getByText(outcome.text).first()).toBeVisible()
      await settle(page)
      await expect(page).toHaveScreenshot(shot(path))
    }
  )
}
