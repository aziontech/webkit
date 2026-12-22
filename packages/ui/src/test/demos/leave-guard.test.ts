import userEvent from '@testing-library/user-event'
import { render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { createMemoryHistory, createRouter, type RouteRecordRaw, RouterView } from 'vue-router'

import { findTeam, teams } from '../../../../../apps/demos/src/lib/account'
import { askBeforeLeaving } from '../../../../../apps/demos/src/lib/leave'
import {
  connectors,
  customPages,
  findConnector,
  findCustomPage
} from '../../../../../apps/demos/src/lib/products'
import routerSource from '../../../../../apps/demos/src/router.ts?raw'
import routes from '../../../../../apps/demos/src/routes/app'

const LISTS = new Set([
  '/console/domains',
  '/console/connectors',
  '/console/custom-pages',
  '/console/settings/teams'
])
const ListPage = defineComponent(() => () => h('main', 'List'))
const SAVE_TIME = 900

const withoutShell = (list: RouteRecordRaw[], parent = ''): RouteRecordRaw[] =>
  list.flatMap((route) => {
    const path = route.path.startsWith('/') ? route.path : `${parent}/${route.path}`
    if (route.children && path === '/console') return withoutShell(route.children, path)
    if (LISTS.has(path)) return [{ path, name: route.name, component: ListPage }]
    return [{ ...route, path }] as RouteRecordRaw[]
  })

async function open(path: string) {
  const router = createRouter({ history: createMemoryHistory(), routes: withoutShell(routes) })
  askBeforeLeaving(router)
  await router.push(path)
  const view = render(
    defineComponent(() => () => h(RouterView)),
    { global: { plugins: [router] } }
  )
  await waitFor(() => expect(view.container.querySelector('input')).not.toBeNull())
  return { router, view, at: () => router.currentRoute.value.path }
}

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time))
const question = () => document.querySelector<HTMLElement>('[role="alertdialog"]')
const answer = async (name: string) => {
  await waitFor(() => expect(question()).not.toBeNull())
  const button = [...(question()?.querySelectorAll('button') ?? [])].find((item) =>
    item.textContent?.includes(name)
  )
  await userEvent.click(button!)
}
const nameField = (view: ReturnType<typeof render>) =>
  view.getAllByLabelText(/name/i, { selector: 'input' })[0] as HTMLInputElement
const retype = async (field: HTMLInputElement, text: string) => {
  await userEvent.clear(field)
  await userEvent.type(field, text)
}
const press = (view: ReturnType<typeof render>, name: RegExp) =>
  userEvent.click(view.getAllByRole('button', { name })[0]!)

describe('demos: leaving a form', () => {
  it('installs the leave guard once, in the app router', () => {
    expect(routerSource).toContain('askBeforeLeaving(router)')
  })

  it('asks before a route change drops the edits of a connector', async () => {
    const { router, view, at } = await open('/console/connectors/1742108')
    await retype(nameField(view), 'renamed')
    void router.push('/console/domains')
    await answer('Keep editing')
    await wait(50)
    expect(at()).toBe('/console/connectors/1742108')
    void router.push('/console/domains')
    await answer('Discard')
    await waitFor(() => expect(at()).toBe('/console/domains'))
  })

  it('asks once when Cancel is answered with Discard', async () => {
    const { view, at } = await open('/console/connectors/new')
    await retype(nameField(view), 'draft')
    await press(view, /^Cancel/)
    await answer('Discard')
    await waitFor(() => expect(at()).toBe('/console/connectors'))
  })

  it.each([
    ['connector', '/console/connectors/1742108', connectors, () => findConnector('1742108')],
    ['custom page', '/console/custom-pages/30418', customPages, () => findCustomPage('30418')]
  ])('saves the same %s when the person leaves while it saves', async (_, path, list, find) => {
    const { router, view, at } = await open(path)
    const count = list.value.length
    await retype(nameField(view), 'renamed-while-leaving')
    await press(view, /^Save/)
    await router.push('/console/domains')
    await wait(SAVE_TIME)
    expect(list.value).toHaveLength(count)
    expect(find()?.name).toBe('renamed-while-leaving')
    expect(at()).toBe('/console/domains')
  })

  it('saves the same team when the person leaves while it saves', async () => {
    const id = teams.value[0]!.id
    const { router, view } = await open(`/console/settings/teams/${id}`)
    await retype(nameField(view), 'Renamed team')
    await press(view, /^Save/)
    await router.push('/console/domains')
    await wait(SAVE_TIME)
    expect(findTeam(id)?.name).toBe('Renamed team')
  })

  it('opens the created domain list without a question', async () => {
    const { view, at } = await open('/console/domains/create')
    await retype(nameField(view), 'new-site')
    await retype(
      view.getAllByLabelText(/^domain/i, { selector: 'input' })[0] as HTMLInputElement,
      'new.example.com'
    )
    await userEvent.click(view.container.querySelector('button[type="submit"]')!)
    await waitFor(() => expect(at()).toBe('/console/domains'))
    expect(question()).toBeNull()
  })

  it('keeps the profile draft between its tabs and asks only on the way out', async () => {
    const { router, view, at } = await open('/console/profile/profile')
    await retype(nameField(view), 'Janet')
    await router.push('/console/profile/security')
    expect(at()).toBe('/console/profile/security')
    void router.push('/console/domains')
    await answer('Discard')
    await waitFor(() => expect(at()).toBe('/console/domains'))
  })
})
