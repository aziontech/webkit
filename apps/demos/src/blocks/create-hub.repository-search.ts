import type { CreateHubAccount, CreateHubRepository } from './create-hub.types'

const CLONE_COMMAND = /^(?:git\s+clone|gh\s+repo\s+clone)\s+/i
const QUOTES = /^[<("'`]+|[>)"'`,.;]+$/g
const GITHUB_ADDRESS =
  /^(?:(?:git\+)?(?:https?|ssh|git):\/\/)?(?:[^@\s/]+@)?(?:www\.|ssh\.)?github\.com(?::\d+)?[/:]([^/\s]+)\/([^/\s?#]+)/i
const OWNER_AND_NAME = /^([\w-]+)\/([\w.-]+)$/

const addressOf = (text: string) => {
  const [first = ''] = text.replace(QUOTES, '').replace(CLONE_COMMAND, '').split(/\s+/)
  const target = first.replace(QUOTES, '')
  const match = GITHUB_ADDRESS.exec(target) ?? OWNER_AND_NAME.exec(target)
  if (!match) return undefined
  const [, owner = '', name = ''] = match
  return { owner: owner.toLowerCase(), name: name.toLowerCase().replace(/\.git$/, '') }
}

export function searchRepositories(
  repositories: CreateHubRepository[],
  text: string,
  account?: CreateHubAccount
): CreateHubRepository[] {
  const query = text.trim()
  if (!query) return repositories
  const address = addressOf(query)
  if (address) {
    const accountNames = account ? [account.label, account.value] : []
    return repositories.filter(({ name, owner }) => {
      const owners = owner ? [owner] : accountNames
      return (
        name.toLowerCase() === address.name &&
        owners.some((entry) => entry.toLowerCase() === address.owner)
      )
    })
  }
  const words = query.toLowerCase()
  return repositories.filter((repository) => repository.name.toLowerCase().includes(words))
}
