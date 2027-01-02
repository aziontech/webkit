import type { RouteLocationNormalized, RouteRecordRaw } from 'vue-router'

import { AUTH_PATHS, DEMO_ACCOUNT, findInvitation, INVITE_TOKEN } from '../lib/auth'

const signInPage = () => import('../pages/auth/sign-in-page.vue')

const withEmail = (to: RouteLocationNormalized) =>
  to.query.email ? true : { path: to.path, query: { ...to.query, email: DEMO_ACCOUNT } }

const routes: RouteRecordRaw[] = [
  { path: '/console/auth', redirect: AUTH_PATHS.signIn },
  { path: '/login', redirect: AUTH_PATHS.signIn },
  { path: '/signup', redirect: AUTH_PATHS.signUp },
  {
    path: AUTH_PATHS.signIn,
    name: 'auth-sign-in',
    component: signInPage,
    meta: { shell: 'focused', title: 'Sign in' }
  },
  {
    path: AUTH_PATHS.forgotPassword,
    name: 'auth-forgot-password',
    component: signInPage,
    meta: { shell: 'focused', title: 'Reset your password' }
  },
  {
    path: AUTH_PATHS.resetPassword,
    name: 'auth-reset-password',
    component: signInPage,
    meta: { shell: 'focused', title: 'Set a new password' }
  },
  {
    path: AUTH_PATHS.signUp,
    name: 'auth-sign-up',
    component: () => import('../pages/auth/sign-up-page.vue'),
    meta: { shell: 'focused', title: 'Sign up' }
  },
  {
    path: AUTH_PATHS.verify,
    name: 'auth-verify',
    component: () => import('../pages/auth/verify-email-page.vue'),
    beforeEnter: withEmail,
    meta: { shell: 'focused', title: 'Check your inbox' }
  },
  {
    path: AUTH_PATHS.twoStep,
    name: 'auth-two-step',
    component: () => import('../pages/auth/two-step-page.vue'),
    beforeEnter: withEmail,
    meta: { shell: 'focused', title: 'Two-step verification' }
  },
  {
    path: '/console/auth/invite/:token',
    name: 'auth-invite',
    component: () => import('../pages/auth/invite-page.vue'),
    beforeEnter: (to) => (findInvitation(String(to.params.token)) ? true : AUTH_PATHS.signIn),
    meta: {
      shell: 'focused',
      title: 'Accept the invitation',
      example: `/console/auth/invite/${INVITE_TOKEN}`
    }
  }
]

export default routes
