import { toast } from '@aziontech/ui/toast'
import { useRouter } from 'vue-router'

import {
  currentOrganization,
  findAccount,
  openOrganizationCreate,
  openWorkspaceCreate,
  switchWorkspace,
  workspaceSwitchOpen
} from './workspaces'

export const WORKSPACE_MENU_ACTIONS = ['switch-account', 'create-workspace', 'manage-resources']

export function useWorkspaceMenu() {
  const router = useRouter()

  const onWorkspaceSelect = (_event: MouseEvent | KeyboardEvent, value: string | number) => {
    const key = String(value)
    if (key === 'switch-account') {
      workspaceSwitchOpen.value = true
      return true
    }
    if (key === 'create-workspace') {
      openWorkspaceCreate(currentOrganization.value?.id ?? '')
      return true
    }
    if (key === 'create-organization') {
      openOrganizationCreate()
      return true
    }
    if (key === 'manage-resources') {
      void router.push('/app/account/organization')
      return true
    }
    if (!key.startsWith('workspace:')) return false
    const target = findAccount(key.slice('workspace:'.length))
    if (target && switchWorkspace(target.id)) {
      toast.success(`Switched to ${target.name}.`)
      void router.push('/app/home')
    }
    return true
  }

  return { onWorkspaceSelect }
}
