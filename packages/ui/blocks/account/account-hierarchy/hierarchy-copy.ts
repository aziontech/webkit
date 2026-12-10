const count = (value: number, one: string, other: string) => `${value} ${value === 1 ? one : other}`

export const HIERARCHY_COPY = {
  title: 'Manage resources',
  description:
    'Organize workspaces into a hierarchy of organizations and groups. Role bindings set on a parent apply to everything under it.',
  createWorkspace: 'Create workspace',
  resourcesCount: (value: number) => count(value, 'resource', 'resources'),
  membersCount: (value: number) => count(value, 'member', 'members'),

  typeOrganization: 'Organization',
  typeGroup: 'Group',
  typeWorkspace: 'Workspace',
  statusActive: 'Active',
  statusSuspended: 'Suspended',
  statusPending: 'Pending',

  toolbarLabel: 'Resource actions',
  createGroup: 'Create group',
  move: 'Move',
  labels: 'Labels',
  delete: 'Delete',
  refresh: 'Refresh',
  refreshResources: 'Refresh resources',
  hideDetails: 'Hide details',
  showDetails: 'Show details',

  resources: 'Resources',
  clearSelection: 'Clear selection',
  retry: 'Retry',
  emptyTitle: 'No resources yet',
  emptyDescription:
    'Create a workspace, then group workspaces under organizations and groups to share role bindings.',
  searchPlaceholder: 'Search by name, ID, type or label',
  searchLabel: 'Search resources',
  noMatchTitle: 'No matching resources',
  noMatchDescription: (query: string) => `No resource matches “${query}”.`,
  clearSearch: 'Clear search',
  pendingDeletion: 'Resources pending deletion',

  columnName: 'Name',
  columnId: 'ID',
  columnType: 'Type',
  columnLastAccessed: 'Last accessed',
  columnStatus: 'Status',
  columnCharges: 'Charges',
  columnLabels: 'Labels',
  chargesHint: 'Estimated month-to-date charges.',
  chargesHintLabel: 'About charges',
  actions: 'Actions',
  currentWorkspace: 'Current workspace',
  viewDetails: 'View details',
  editLabels: 'Edit labels',
  labelNounOne: 'label',
  labelNounOther: 'labels',

  noResourceSelected: 'No resource selected',
  selectedCount: (value: number) => `${count(value, 'resource', 'resources')} selected`,
  detailsTabs: 'Details',
  permissions: 'Permissions',
  severalSelected: 'Several resources selected',
  selectResource: 'Select a resource',
  selectOneForBindings: 'Select a single resource to see its role bindings.',
  selectOneForLabels: 'Select a single resource to see its labels.',
  selectForDetails: 'Select a resource to see its role bindings and labels.',
  roleBindings: 'Role bindings',
  noLabelsTitle: 'No labels',
  noLabelsDescription: 'This resource has no labels.',

  moveTitle: (name: string) => `Move ${name}`,
  moveManyTitle: (value: number) => `Move ${count(value, 'resource', 'resources')}`,
  moveDescription:
    'Everything inside moves with it. Role bindings inherited from the old parent stop applying; bindings set on the resource itself stay.',
  newParent: 'New parent',
  newParentPlaceholder: 'Choose an organization or group',
  newParentHint: 'A resource cannot move into itself or into anything inside it.',
  newParentRequired: 'Choose where to move the resources.',
  cancel: 'Cancel',
  shortcutGroup: 'Dialog',
  moved: (value: number, target: string) =>
    `${count(value, 'resource', 'resources')} moved to ${target}.`,
  movedDescription: 'Role bindings inherited from the old parent no longer apply.',
  undo: 'Undo',

  labelsTitle: (name: string) => `Labels of ${name}`,
  labelsManyTitle: (value: number) => `Labels of ${count(value, 'resource', 'resources')}`,
  labelsDescription:
    'Labels group resources for search, billing reports and policies. Changes apply to every selected resource.',
  addLabels: 'Add labels',
  removeLabels: 'Remove labels',
  chooseLabels: 'Choose labels',
  saveLabels: 'Save labels',
  labelsUpdated: (value: number) => `Labels updated on ${count(value, 'resource', 'resources')}.`,

  deleteTitle: (name: string) => `Delete ${name}`,
  deleteManyTitle: (value: number) => `Delete ${count(value, 'resource', 'resources')}`,
  deleteDescription:
    'It stays in Resources pending deletion for 30 days, then is removed with its data.',
  deleteInsideDescription: (value: number) =>
    `This also deletes the ${count(value, 'resource', 'resources')} inside. Everything stays in Resources pending deletion for 30 days, then is removed with its data.`,
  deleted: (value: number) => `${count(value, 'resource', 'resources')} scheduled for deletion.`,
  deletedDescription: 'They stay in Resources pending deletion for 30 days.'
}

export type HierarchyCopy = typeof HIERARCHY_COPY
