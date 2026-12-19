import type { VersionCopy } from '../version-copy'

/** Where a version is in its life; `unknown` is a state the API did not report, read-only with no action. */
export type VersionState =
  | 'draft'
  | 'building'
  | 'failed'
  | 'ready'
  | 'deploying'
  | 'deployed'
  | 'archived'
  | 'unknown'

/** What a save from the version bar asks for. */
export type VersionSaveAction = 'save' | 'build' | 'deploy'

/** An action of the version bar. */
export type VersionActionId =
  | 'save'
  | 'save-and-build'
  | 'build-and-deploy'
  | 'cancel-build'
  | 'new-version'
  | 'deploy'
  | 'redeploy'
  | 'revert'
  | 'archive'
  | 'delete-version'

/** A save action of a draft, as the `actions` prop gives it. */
export interface VersionSaveOption {
  /** The action the save event carries. */
  value: VersionSaveAction
  /** The button or menu label. */
  label: string
}

/** One action the version bar offers. */
export interface VersionActionItem {
  /** The action. */
  value: VersionActionId
  /** The button or menu label. */
  label: string
  /** Glyph of the button or menu row, or an empty string. */
  icon: string
}

/** What decides the actions besides the state. */
export interface VersionActionOptions {
  /** The draft's save actions, primary first. */
  saveActions: VersionSaveOption[]
  /** Name of the ready version a revert puts back in place of the deployed one; left out, a ready version offers Deploy. */
  revertTo?: string
  /** The labels of the actions. */
  copy: VersionActionCopy
}

/** The copy the actions read. */
export type VersionActionCopy = Pick<
  VersionCopy,
  'newVersion' | 'archive' | 'deleteVersion' | 'revertTo' | 'deploy' | 'cancelBuild' | 'redeploy'
>

/** The actions of one state: the primary button and the menu beside it. */
export interface VersionActions {
  /** The primary action, or undefined when the state offers none. */
  primary?: VersionActionItem
  /** The other actions, in menu order. */
  menu: VersionActionItem[]
}

const SAVE_IDS: Record<VersionSaveAction, VersionActionId> = {
  save: 'save',
  build: 'save-and-build',
  deploy: 'build-and-deploy'
}

const SAVE_ICONS: Record<VersionSaveAction, string> = {
  save: '',
  build: '',
  deploy: 'az az-cloud-upload'
}

const item = (value: VersionActionId, label: string, icon = ''): VersionActionItem => ({
  value,
  label,
  icon
})

export const saveActionOf = (id: VersionActionId): VersionSaveAction | undefined =>
  (Object.keys(SAVE_IDS) as VersionSaveAction[]).find((key) => SAVE_IDS[key] === id)

const draftActions = (options: VersionActionOptions): VersionActions => {
  const [first, ...rest] = options.saveActions.map((option) =>
    item(SAVE_IDS[option.value], option.label, SAVE_ICONS[option.value])
  )
  return {
    primary: first,
    menu: [...rest, item('delete-version', options.copy.deleteVersion, 'az az-trash')]
  }
}

const readyActions = ({ copy, revertTo }: VersionActionOptions): VersionActions => ({
  primary: revertTo
    ? item('revert', copy.revertTo(revertTo), 'az az-undo')
    : item('deploy', copy.deploy, 'az az-cloud-upload'),
  menu: [
    item('new-version', copy.newVersion, 'az az-plus'),
    item('archive', copy.archive, 'az az-archive'),
    item('delete-version', copy.deleteVersion, 'az az-trash')
  ]
})

const fixedActions = (state: VersionState, copy: VersionActionCopy): VersionActions => {
  const newVersion = item('new-version', copy.newVersion, 'az az-plus')
  if (state === 'building') return { primary: item('cancel-build', copy.cancelBuild), menu: [] }
  if (state === 'deployed')
    return { primary: item('redeploy', copy.redeploy, 'az az-refresh'), menu: [newVersion] }
  if (state === 'archived')
    return {
      primary: newVersion,
      menu: [item('delete-version', copy.deleteVersion, 'az az-trash')]
    }
  return { menu: [] }
}

export function versionActions(state: VersionState, options: VersionActionOptions): VersionActions {
  if (state === 'draft' || state === 'failed') return draftActions(options)
  if (state === 'ready') return readyActions(options)
  return fixedActions(state, options.copy)
}

export const isEditableState = (state: VersionState) => state === 'draft' || state === 'failed'
