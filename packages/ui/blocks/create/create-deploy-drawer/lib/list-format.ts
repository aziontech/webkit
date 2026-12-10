import { DEPLOY_DRAWER_COPY } from './deploy-drawer-copy'

export function listFormat(names: string[], and: string = DEPLOY_DRAWER_COPY.listAnd): string {
  return names.length > 1
    ? `${names.slice(0, -1).join(', ')} ${and} ${names.at(-1)}`
    : (names[0] ?? '')
}
