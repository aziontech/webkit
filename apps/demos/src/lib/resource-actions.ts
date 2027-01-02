import { copyText } from '@aziontech/ui/utils/clipboard'

export const copyResourceUrl = async (domain: string) =>
  (await copyText(`https://${domain}`))
    ? ({ kind: 'success', text: 'URL copied.' } as const)
    : ({ kind: 'error', text: 'The URL could not be copied.' } as const)
