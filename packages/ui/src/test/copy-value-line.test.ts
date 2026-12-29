import './reflow.css'

import { cleanup } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { copyValues, defineCopyValueSuite } from './copy-value-line'
import { mountInBox } from './reflow-harness'

describe('the check of a value beside a copy button', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it.each([
    [
      'a value that wraps',
      '<div style="display:flex;align-items:center;width:120px"><span style="overflow-wrap:anywhere">https://sso.example.com/saml/acme/acs</span><span data-slot="copy-button"><button>Copy</button></span></div>'
    ],
    [
      'a button at the top of a taller box',
      '<div style="display:flex;align-items:start"><span style="padding:9px 0">https://sso.example.com</span><span data-slot="copy-button"><button>Copy</button></span></div>'
    ]
  ])('finds %s', async (_, template) => {
    const host = await mountInBox({ template }, 390)
    const [value] = copyValues(host)
    expect(value).toBeTruthy()
    expect(value!.lines > 1 || value!.off > 1).toBe(true)
    host.remove()
  })
})

defineCopyValueSuite('blocks')
