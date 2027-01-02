import { describe, expect, it } from 'vitest'

import { resourceErrorKind, resourceErrorMessage, toResourceError } from './resource-error'

describe('resource-error', () => {
  it('reads a message, a typed error and an API body alike', () => {
    expect(toResourceError('The API answered 503.')).toEqual({ detail: 'The API answered 503.' })
    expect(toResourceError({ status: 403, title: 'Forbidden', requestId: 'r1' })).toEqual({
      status: 403,
      title: 'Forbidden',
      requestId: 'r1'
    })
    expect(toResourceError(new Error('Network down'))).toEqual({ detail: 'Network down' })
    expect(toResourceError({ statusCode: 404, request_id: 'r2', detail: 'Gone' })).toEqual({
      status: 404,
      detail: 'Gone',
      requestId: 'r2'
    })
    expect(toResourceError(undefined)).toBeNull()
  })

  it('maps a status to the permission, not-found or generic state', () => {
    expect(resourceErrorKind({ status: 403 })).toBe('permission')
    expect(resourceErrorKind({ status: 401 })).toBe('permission')
    expect(resourceErrorKind({ status: 404 })).toBe('not-found')
    expect(resourceErrorKind({ status: 500 })).toBe('generic')
    expect(resourceErrorKind('Failed')).toBe('generic')
  })

  it('says the detail, else the title', () => {
    expect(resourceErrorMessage({ title: 'Forbidden', detail: 'Ask an owner.' })).toBe(
      'Ask an owner.'
    )
    expect(resourceErrorMessage({ title: 'Forbidden' })).toBe('Forbidden')
    expect(resourceErrorMessage(null)).toBe('')
  })
})
