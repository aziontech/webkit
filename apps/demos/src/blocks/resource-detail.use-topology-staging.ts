import type {
  FlowDiagramBindOption,
  FlowDiagramNodeData,
  FlowDiagramNodeField
} from '@aziontech/ui/flow-diagram-root'
import { toast } from '@aziontech/ui/toast'
import { computed, type ComputedRef, onScopeDispose, reactive, readonly, type Ref, ref } from 'vue'

import { RESOURCE_COPY, type ResourceCopy } from './resource-detail.resource-copy'

/** A slot of the topology that a resource can be bound to. */
export interface TopologyTarget {
  /** The kind of resource the slot takes, such as Firewall. */
  kind: string
  /** The kind as it reads inside a sentence, such as firewall. */
  noun: string
  /** The kind glyph class. */
  icon: string
  /** The resources the slot can bind. */
  options: FlowDiagramBindOption[]
  /** What the node says while nothing is bound. */
  unbound?: string
  /** What the node says about the deployed binding. */
  bound?: string
  /** False when the binding can be changed but not removed. */
  removable?: boolean
  /** The facts of the deployed binding. */
  fields?: FlowDiagramNodeField[]
}

/** One staged change, as the deploy drawer lists it. */
export interface TopologyStagedChange {
  /** The slot key. */
  key: string
  /** The kind of resource. */
  kind: string
  /** The deployed binding, or Not bound. */
  from: string
  /** The staged binding, or Removed. */
  to: string
}

export interface UseTopologyStagingOptions {
  /** The bindable slots, by key. */
  targets: Record<string, TopologyTarget>
  /** What is bound in Production, by slot key; empty when nothing is. */
  bound: Record<string, string>
  /** The name of what is deployed, used in the toasts. */
  name: string
  /** The id of the toast that follows the deployment. */
  toastId: string
  /** Dismisses the toast when the page is left. */
  dismissOnLeave?: boolean
  /** Takes the person back to the topology from the Edit action of the toast. */
  onEdit: () => void
  /** Sends the staged changes to the deployment API; the bindings apply and the live toast shows only once it resolves, and a rejection keeps them staged. */
  request: (changes: TopologyStagedChange[]) => Promise<void>
  /** The copy of the staged notes and toasts; left out, the English defaults. */
  copy?: ResourceCopy
}

export interface UseTopologyStagingReturn {
  /** How many changes wait for the next deploy. */
  stagedCount: ComputedRef<number>
  /** The staged changes, as the deploy drawer lists them. */
  stagedChanges: ComputedRef<TopologyStagedChange[]>
  /** The last thing that was staged, announced under the diagram. */
  stagedNote: Readonly<Ref<string>>
  /** A deployment is in flight. */
  deploying: Readonly<Ref<boolean>>
  /** The diagram node of one slot, with its staged or deployed binding. */
  slotNode: (key: string) => FlowDiagramNodeData
  /** Stages a binding on a slot. */
  bind: (key: string, value: string) => void
  /** Stages the removal of a binding, or drops a staged one. */
  unbind: (key: string) => void
  /** Announces the create flow of a slot. */
  createTarget: (key: string) => void
  /** Sends the staged changes through request; resolves once the deployment settled or failed. */
  deploy: () => Promise<void>
}

const emptyTarget: TopologyTarget = { kind: '', noun: '', icon: '', options: [] }

const targetOf = (targets: Record<string, TopologyTarget>, key: string): TopologyTarget =>
  targets[key] ?? emptyTarget

function topologySlotNode(
  copy: ResourceCopy,
  key: string,
  target: TopologyTarget,
  pick: string | undefined,
  deployedValue: string | undefined
): FlowDiagramNodeData {
  const removing = pick === ''
  const value = pick === undefined ? deployedValue : pick
  const base = {
    id: key,
    eyebrow: target.kind,
    icon: target.icon,
    bindable: true,
    bindOptions: target.options,
    removable: target.removable !== false
  }
  if (!value) {
    return {
      ...base,
      status: removing ? copy.staged : '',
      severity: removing ? 'warning' : 'neutral',
      dashed: true,
      message: removing ? copy.deployToRemove(target.noun) : target.unbound
    }
  }
  return {
    ...base,
    title: value,
    boundValue: value,
    status: pick === undefined ? copy.active : copy.staged,
    severity: pick === undefined ? 'success' : 'warning',
    dashed: pick !== undefined,
    message: pick === undefined ? target.bound || '' : copy.deployToApply(target.noun),
    fields: pick === undefined ? target.fields : undefined
  }
}

function announceLive(
  copy: ResourceCopy,
  options: UseTopologyStagingOptions,
  changes: number,
  onEdit: () => void,
  onRedeploy: () => void
): void {
  toast.success(copy.liveToast(options.name), {
    id: options.toastId,
    description: changes ? copy.topologyChangesLive(changes) : copy.liveActiveVersion,
    duration: 0,
    closable: true,
    actions: [
      { label: copy.edit, onClick: onEdit },
      { label: copy.redeploy, onClick: onRedeploy }
    ]
  })
}

function announceFailed(
  copy: ResourceCopy,
  options: UseTopologyStagingOptions,
  error: unknown,
  onRetry: () => void
): void {
  toast.error(copy.deployFailedToast(options.name), {
    id: options.toastId,
    description: error instanceof Error && error.message ? error.message : copy.deployFailedHint,
    duration: 0,
    closable: true,
    actions: [{ label: copy.retry, onClick: onRetry }]
  })
}

function listStaged(
  copy: ResourceCopy,
  targets: Record<string, TopologyTarget>,
  deployed: Record<string, string>,
  staged: Record<string, string>
): TopologyStagedChange[] {
  return Object.entries(staged).map(([key, value]) => ({
    key,
    kind: targetOf(targets, key).kind,
    from: deployed[key] || copy.notBound,
    to: value || copy.removed
  }))
}

function applyStaged(deployed: Record<string, string>, staged: Record<string, string>): void {
  for (const [key, value] of Object.entries(staged)) {
    deployed[key] = value
    delete staged[key]
  }
}

function stagingEdits(
  copy: ResourceCopy,
  targets: Record<string, TopologyTarget>,
  deployed: Record<string, string>,
  staged: Record<string, string>,
  stagedNote: Ref<string>
): Pick<UseTopologyStagingReturn, 'bind' | 'unbind' | 'createTarget'> {
  const bind = (key: string, value: string) => {
    if (value === deployed[key]) delete staged[key]
    else staged[key] = value
    stagedNote.value = copy.stagedOn(value, targetOf(targets, key).noun)
  }
  const unbind = (key: string) => {
    if (staged[key] !== undefined && staged[key] !== '') delete staged[key]
    else if (deployed[key]) staged[key] = ''
    stagedNote.value = copy.stagedForRemoval(targetOf(targets, key).kind)
  }
  const createTarget = (key: string) => {
    stagedNote.value = copy.opensCreateFlow(targetOf(targets, key).noun)
  }
  return { bind, unbind, createTarget }
}

export function useTopologyStaging(options: UseTopologyStagingOptions): UseTopologyStagingReturn {
  const { targets } = options
  const copy = options.copy ?? RESOURCE_COPY
  const deployed = reactive<Record<string, string>>({ ...options.bound })
  const staged = reactive<Record<string, string>>({})
  const stagedCount = computed(() => Object.keys(staged).length)
  const stagedNote = ref('')
  const deploying = ref(false)
  let disposed = false

  const slotNode = (key: string): FlowDiagramNodeData =>
    topologySlotNode(copy, key, targetOf(targets, key), staged[key], deployed[key])

  const stagedChanges = computed(() => listStaged(copy, targets, deployed, staged))

  const { bind, unbind, createTarget } = stagingEdits(copy, targets, deployed, staged, stagedNote)

  const editStaged = () => {
    toast.dismiss(options.toastId)
    options.onEdit()
  }

  const deploy = async () => {
    if (deploying.value) return
    deploying.value = true
    const changes = stagedChanges.value
    toast.loading(copy.deployingToast(options.name), {
      id: options.toastId,
      description: copy.deployingToastDescription
    })
    try {
      await options.request(changes)
    } catch (error) {
      if (disposed) return
      deploying.value = false
      announceFailed(copy, options, error, () => void deploy())
      return
    }
    if (disposed) return
    applyStaged(deployed, staged)
    deploying.value = false
    stagedNote.value = ''
    announceLive(copy, options, changes.length, editStaged, () => void deploy())
  }

  onScopeDispose(() => {
    disposed = true
    if (options.dismissOnLeave) toast.dismiss(options.toastId)
  })

  return {
    stagedCount,
    stagedChanges,
    stagedNote: readonly(stagedNote),
    deploying: readonly(deploying),
    slotNode,
    bind,
    unbind,
    createTarget,
    deploy
  }
}
