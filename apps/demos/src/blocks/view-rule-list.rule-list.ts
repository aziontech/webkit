import type { TableColumn } from '@aziontech/ui/data-table'

import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'
import type { RuleListEdit, RuleListPhase, RuleListRule } from './view-rule-list.vue'

/** A phase and its label. */
export interface RuleListPhaseOption {
  /** The phase. */
  value: RuleListPhase
  /** Its label. */
  label: string
}

/** The saved order and status of every rule. */
export interface RuleListSnapshot {
  /** Rule ids per phase, in run order. */
  order: Record<string, string[]>
  /** Whether each rule runs, by id. */
  active: Record<string, boolean>
}

/** One line of the review dialog. */
export interface RuleListChangeLine {
  /** Stable key. */
  key: string
  /** The rule's name. */
  name: string
  /** What changed. */
  text: string
}

/** The changes of one phase. */
export interface RuleListPhaseChanges extends RuleListPhaseOption {
  /** Its lines. */
  items: RuleListChangeLine[]
}

/** The rules of every phase, as edited. */
export type RuleListDraft = Record<RuleListPhase, RuleListRule[]>

/** The control that moved a rule, to focus it again. */
export type RuleListControl = 'up' | 'down' | 'position' | 'menu'

const phaseOptions = (copy: RuleListCopy = RULE_LIST_COPY): RuleListPhaseOption[] => [
  { value: 'request', label: copy.phaseRequest },
  { value: 'response', label: copy.phaseResponse }
]

export const ALL_PHASES: RuleListPhaseOption[] = phaseOptions()

export const phaseLabel = (phase: RuleListPhase, copy: RuleListCopy = RULE_LIST_COPY) =>
  phaseOptions(copy).find((item) => item.value === phase)?.label ?? phase

export const phaseNoun = (phase: RuleListPhase, copy: RuleListCopy) =>
  phase === 'request' ? copy.phaseRequestNoun : copy.phaseResponseNoun

export const snapshotOf = (
  draft: RuleListDraft,
  phases: RuleListPhaseOption[]
): RuleListSnapshot => ({
  order: Object.fromEntries(phases.map(({ value }) => [value, draft[value].map((r) => r.id)])),
  active: Object.fromEntries(
    phases.flatMap(({ value }) => draft[value].map((r) => [r.id, r.active]))
  )
})

export const applyEdits = (draft: RuleListDraft, edits: RuleListEdit[]) => {
  for (const edit of edits) {
    const list = draft[edit.phase]
    const from = list.findIndex((item) => item.id === edit.id)
    if (from < 0) continue
    if (edit.to !== undefined) list.splice(edit.to, 0, ...list.splice(from, 1))
    const item = list.find((candidate) => candidate.id === edit.id)
    if (item && edit.active !== undefined) item.active = edit.active
  }
}

const keepOrder = (draft: RuleListDraft, phase: RuleListPhase, order: string[]) => {
  const rank = (id: string) => {
    const at = order.indexOf(id)
    return at < 0 ? order.length : at
  }
  draft[phase] = [...draft[phase]].sort((a, b) => rank(a.id) - rank(b.id))
}

export const keepUnsaved = (
  draft: RuleListDraft,
  before: RuleListSnapshot,
  savedBefore: RuleListSnapshot,
  savedNow: RuleListSnapshot
) => {
  for (const { value } of ALL_PHASES) {
    const order = before.order[value] ?? []
    if (order.join() !== (savedBefore.order[value] ?? []).join()) keepOrder(draft, value, order)
    for (const item of draft[value]) {
      const local = before.active[item.id]
      const changedHere = local !== undefined && local !== savedBefore.active[item.id]
      if (changedHere && savedNow.active[item.id] === savedBefore.active[item.id])
        item.active = local
    }
  }
}

const changeLines = (
  item: RuleListRule,
  index: number,
  phase: RuleListPhase,
  saved: RuleListSnapshot,
  copy: RuleListCopy
) => {
  const lines: RuleListChangeLine[] = []
  const before = (saved.order[phase] ?? []).indexOf(item.id)
  if (before !== index) {
    lines.push({
      key: `${item.id}-order`,
      name: item.name,
      text: copy.changeMoves(before + 1, index + 1)
    })
  }
  if (saved.active[item.id] !== item.active) {
    lines.push({
      key: `${item.id}-status`,
      name: item.name,
      text: item.active ? copy.changeTurnedOn : copy.changeTurnedOff
    })
  }
  return lines
}

export const changesOf = (
  draft: RuleListDraft,
  saved: RuleListSnapshot,
  phases: RuleListPhaseOption[],
  copy: RuleListCopy
): RuleListPhaseChanges[] =>
  phases
    .map((phase) => ({
      ...phase,
      items: draft[phase.value].flatMap((item, index) =>
        changeLines(item, index, phase.value, saved, copy)
      )
    }))
    .filter((phase) => phase.items.length)

export const pinnedCount = (list: RuleListRule[]) => {
  let count = 0
  while (list[count]?.locked) count += 1
  return count
}

export const matchesSearch = (item: RuleListRule, search: string) => {
  const term = search.trim().toLowerCase()
  if (!term) return true
  return [item.name, item.description, item.author].some((field) =>
    field.toLowerCase().includes(term)
  )
}

const editableColumns = (narrow: boolean, copy: RuleListCopy): TableColumn[] => {
  const nameColumn: TableColumn = {
    accessorKey: 'name',
    header: copy.columnName,
    principal: true,
    hideable: false
  }
  const statusColumn: TableColumn = { id: 'status', header: copy.columnStatus }
  const moveColumn: TableColumn = { id: 'move', header: copy.columnPosition, hideable: false }
  if (narrow)
    return [
      nameColumn,
      { ...statusColumn, width: 64, frozen: 'end' },
      { ...moveColumn, header: copy.columnMove, width: 56, align: 'center', frozen: 'end' }
    ]
  return [
    { ...moveColumn, width: 168 },
    nameColumn,
    { accessorKey: 'description', header: copy.columnDescription, grow: 3 },
    { ...statusColumn, width: 152 },
    { accessorKey: 'modified', header: copy.columnModified, grow: 2 }
  ]
}

const readonlyColumns = (narrow: boolean, copy: RuleListCopy): TableColumn[] => {
  const [, nameColumn, descriptionColumn, statusColumn, modifiedColumn] = editableColumns(
    false,
    copy
  ) as [TableColumn, TableColumn, TableColumn, TableColumn, TableColumn]
  return narrow
    ? [nameColumn, { ...statusColumn, width: 112, frozen: 'end' }]
    : [nameColumn, descriptionColumn, statusColumn, modifiedColumn]
}

export const ruleColumns = (
  narrow: boolean,
  copy: RuleListCopy,
  readonly = false,
  showStatus = true
) => {
  const columns = readonly ? readonlyColumns(narrow, copy) : editableColumns(narrow, copy)
  return showStatus ? columns : columns.filter((column) => column.id !== 'status')
}

export const pageDescription = (subject: string, copy: RuleListCopy, fixedStatus = false) => {
  if (subject === 'firewall')
    return fixedStatus ? copy.descriptionFirewallReadonly : copy.descriptionFirewall
  return fixedStatus ? copy.descriptionApplicationReadonly : copy.descriptionApplication
}

export const phaseCount = (
  shown: number,
  total: number,
  searching: boolean,
  copy: RuleListCopy,
  loading = false
) => {
  if (loading) return copy.loading
  return searching ? copy.phaseCountShown(shown, total) : copy.phaseCount(total)
}

export const subjectNameOf = (subject: string, copy: RuleListCopy) =>
  subject === 'firewall' ? copy.subjectFirewall : copy.subjectApplication

export const phasesFor = (subject: string, copy: RuleListCopy) =>
  subject === 'firewall' ? phaseOptions(copy).slice(0, 1) : phaseOptions(copy)
