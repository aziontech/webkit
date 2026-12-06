/** Where a version is in its life. */
export type VersionState =
  'draft' | 'building' | 'failed' | 'ready' | 'deploying' | 'deployed' | 'archived'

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
}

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

const NEW_VERSION = item('new-version', 'New version', 'az az-plus')
const ARCHIVE = item('archive', 'Archive', 'az az-archive')
const DELETE_VERSION = item('delete-version', 'Delete version', 'az az-trash')

export const saveActionOf = (id: VersionActionId): VersionSaveAction | undefined =>
  (Object.keys(SAVE_IDS) as VersionSaveAction[]).find((key) => SAVE_IDS[key] === id)

const draftActions = (options: VersionActionOptions): VersionActions => {
  const [first, ...rest] = options.saveActions.map((option) =>
    item(SAVE_IDS[option.value], option.label, SAVE_ICONS[option.value])
  )
  return { primary: first, menu: [...rest, DELETE_VERSION] }
}

const readyActions = (options: VersionActionOptions): VersionActions => ({
  primary: options.revertTo
    ? item('revert', `Revert to ${options.revertTo}`, 'az az-undo')
    : item('deploy', 'Deploy', 'az az-cloud-upload'),
  menu: [NEW_VERSION, ARCHIVE, DELETE_VERSION]
})

const FIXED: Partial<Record<VersionState, VersionActions>> = {
  building: { primary: item('cancel-build', 'Cancel build'), menu: [] },
  deploying: { menu: [] },
  deployed: { primary: item('redeploy', 'Redeploy', 'az az-refresh'), menu: [NEW_VERSION] },
  archived: { primary: NEW_VERSION, menu: [DELETE_VERSION] }
}

export function versionActions(state: VersionState, options: VersionActionOptions): VersionActions {
  if (state === 'draft' || state === 'failed') return draftActions(options)
  if (state === 'ready') return readyActions(options)
  return FIXED[state] ?? { menu: [] }
}

export const isEditableState = (state: VersionState) => state === 'draft' || state === 'failed'
