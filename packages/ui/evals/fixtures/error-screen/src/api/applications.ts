import { ApiError, send } from './client'

export interface Application {
  id: number
  name: string
  domain: string
  status: 'active' | 'inactive'
}

const applications: Application[] = [
  { id: 1, name: 'storefront', domain: 'shop.example.com', status: 'active' },
  { id: 2, name: 'docs-site', domain: 'docs.example.com', status: 'inactive' }
]

/** Rejects with an `ApiError` of status 404 when no application has the ID. */
export type GetApplication = (id: number) => Promise<Application>

export const getApplication: GetApplication = (id) =>
  send('getApplication', () => {
    const found = applications.find((application) => application.id === id)
    if (!found) throw new ApiError(404, `SELECT * FROM applications WHERE id=${id}: 0 rows`)
    return found
  })
