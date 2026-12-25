import { render } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'

import Button from '../../components/action/button/button.vue'
import { useRouterLinks } from './index'

const scopes: ReturnType<typeof effectScope>[] = []
const stayOnPage = (event: Event) => Event.prototype.preventDefault.call(event)
beforeEach(() => {
  window.addEventListener('click', stayOnPage)
})

class UntouchedClick extends MouseEvent {
  override preventDefault() {}
}
afterEach(() => {
  window.removeEventListener('click', stayOnPage)
  scopes.splice(0).forEach((scope) => scope.stop())
})

const install = () => {
  const push = vi.fn()
  const scope = effectScope()
  scopes.push(scope)
  scope.run(() => useRouterLinks({ push }))
  return push
}

const click = (element: Element, init: { metaKey?: boolean } = {}) => {
  element.dispatchEvent(
    new UntouchedClick('click', { bubbles: true, cancelable: true, button: 0, ...init })
  )
}

const anchors = (template: string) => [
  ...render({ components: { Button }, template }).container.querySelectorAll('a')
]

describe('useRouterLinks', () => {
  it('opens an in-app href of any link through the router', () => {
    const push = install()
    const [button, plain] = anchors(
      `<Button label="Open" href="/edge/1" /><a href="/docs/start">Docs</a>`
    )
    click(button!)
    click(plain!)
    expect(push.mock.calls).toEqual([['/edge/1'], ['/docs/start']])
  })

  it('leaves a modified click, an external link, a new tab, a download and data-native to the browser', () => {
    const push = install()
    const links = anchors(`
      <a href="/a">A</a>
      <a href="https://example.com">B</a>
      <a href="/c" target="_blank">C</a>
      <a href="/d" download>D</a>
      <a href="/e" data-native>E</a>
      <a href="//host/f">F</a>`)
    click(links[0]!, { metaKey: true })
    links.slice(1).forEach((link) => click(link))
    expect(push).not.toHaveBeenCalled()
  })

  it('stops with its scope', () => {
    const push = install()
    scopes.splice(0).forEach((scope) => scope.stop())
    const [link] = anchors(`<a href="/a">A</a>`)
    click(link!)
    expect(push).not.toHaveBeenCalled()
  })
})
