import { toast } from '@aziontech/ui/toast'
import { copyText } from '@aziontech/ui/utils/clipboard'

export const copyResourceUrl = async (domain: string) => {
  if (await copyText(`https://${domain}`)) toast.success('URL copied.', { closable: true })
  else toast.error('The URL could not be copied.', { closable: true })
}
