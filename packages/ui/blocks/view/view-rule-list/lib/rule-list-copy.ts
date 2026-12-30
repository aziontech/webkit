export const RULE_LIST_COPY = {
  title: 'Rules',
  descriptionApplication:
    'Rules run top to bottom within each phase, so their order is their behavior. Turn a rule off to skip it without losing its place.',
  descriptionFirewall:
    'Rules run top to bottom on every request this firewall sees, until one of them refuses it. Turn a rule off to skip it without losing its place.',
  descriptionApplicationReadonly:
    'Rules run top to bottom within each phase, so their order is their behavior.',
  descriptionFirewallReadonly:
    'Rules run top to bottom on every request this firewall sees, until one of them refuses it.',
  readonlyTag: 'Read-only',
  readonlyNotice:
    'This version is read-only. Its rules keep this order and status, and none can be added or edited.',
  documentation: 'Documentation',
  pageActions: 'Application actions',
  viewInEvents: 'View in Events',
  documentationAriaLabel: 'Documentation (opens in a new tab)',
  addRule: 'Add rule',
  subjectApplication: 'application',
  subjectFirewall: 'firewall',

  listAriaLabel: 'Rules by phase',
  filterPlaceholder: 'Filter rules',
  filterAriaLabel: 'Filter rules',
  fieldName: 'Name',
  fieldDescription: 'Description',
  fieldAuthor: 'Author',
  fieldStatus: 'Status',
  retry: 'Try again',
  searchingNotice:
    'Reordering is off while a filter narrows the list. Clear the filters to change the order rules run in.',
  phaseRequest: 'Request',
  phaseResponse: 'Response',
  phaseRequestNoun: 'request',
  phaseResponseNoun: 'response',
  phaseTitle: (phase: string) => `${phase} phase`,
  loading: 'Loading',
  phaseCountShown: (shown: number, total: number) => `${shown} of ${total}`,
  phaseCount: (total: number) => `${total} ${total === 1 ? 'rule' : 'rules'}`,
  phaseEmptyTitle: (phase: string) => `No ${phase} rules yet`,
  phaseEmptyDescription: (phase: string, subject: string) =>
    `Add a rule to act on every ${phase} this ${subject} handles.`,
  phaseEmptyReadonlyTitle: (phase: string) => `No ${phase} rules in this version`,
  phaseEmptyReadonlyDescription: (phase: string) =>
    `This version runs no rule on a ${phase}, and it can't change.`,

  unsavedChanges: (count: number) =>
    `${count} ${count === 1 ? 'change' : 'changes'} to the rules, not saved yet.`,
  discard: 'Discard',
  reviewChanges: 'Review changes',
  changesDiscarded: 'Changes discarded. The rules are back in their saved order.',
  savedToast: 'Rule order saved.',
  savedToastDescription: (subject: string) => `The ${subject} runs its rules in the new order.`,

  columnName: 'Name',
  columnDescription: 'Description',
  columnModified: 'Last modified',
  columnStatus: 'Status',
  columnPosition: 'Position',
  columnMove: 'Move',

  changeMoves: (from: number, to: number) => `moves from position ${from} to ${to}`,
  changeTurnedOn: 'is turned on',
  changeTurnedOff: 'is turned off',

  lockLocked: 'The default rule runs first and stays first.',
  lockSearching: 'Clear the filters to change the order rules run in.',
  lockReadonly: 'This list is read-only.',
  lockSaving: 'Wait for the save to finish.',
  lockAlone: 'There is no other rule in this phase to move it past.',
  movedAnnouncement: (name: string, position: number, total: number, phase: string) =>
    `${name} moved to position ${position} of ${total} in the ${phase} phase.`,

  reviewTitle: 'Review changes',
  reviewDescriptionApplication:
    'Rules run top to bottom within each phase. Saving applies this order to every request and response the application handles.',
  reviewDescriptionFirewall:
    'Rules run top to bottom within each phase. Saving applies this order to every request the firewall handles.',
  cancel: 'Cancel',
  save: 'Save',
  saveAgain: 'Save again',

  tableAriaLabel: (phase: string) => `${phase} phase rules, in the order they run`,
  defaultTag: 'Default',
  runRuleAriaLabel: (name: string) => `Run ${name}`,
  active: 'Active',
  inactive: 'Inactive',
  noMatchTitle: (phase: string) => `No ${phase} rule matches these filters`,
  noMatchDescription: 'Nothing matches these filters.',
  clearFilters: 'Clear filters',

  moveMenuAriaLabel: (name: string, position: number, total: number) =>
    `Move ${name}, position ${position} of ${total}`,
  moveToTop: 'Move to top',
  moveUp: 'Move up',
  moveDown: 'Move down',
  moveToBottom: 'Move to bottom',
  positionHint: 'Type a position to move the rule there',
  positionLockedAriaLabel: (position: number, name: string, phase: string, reason: string) =>
    `Position ${position} of ${name} in the ${phase} phase. ${reason}`,
  positionAriaLabel: (name: string, phase: string, first: number, last: number) =>
    `Position of ${name} in the ${phase} phase. Type a number from ${first} to ${last} to move it.`,
  moveRuleUp: (name: string) => `Move ${name} up`,
  moveRuleDown: (name: string) => `Move ${name} down`
}

export type RuleListCopy = typeof RULE_LIST_COPY

export const FIREWALL_RULE_LIST_COPY: Partial<RuleListCopy> = {
  pageActions: 'Firewall actions',
  listAriaLabel: 'Firewall rules',
  phaseTitle: () => 'Rules',
  phaseEmptyTitle: () => 'No rules yet',
  phaseEmptyDescription: () => 'Add a rule to act on the requests this firewall sees.',
  phaseEmptyReadonlyTitle: () => 'No rules in this version',
  phaseEmptyReadonlyDescription: () => "This version runs no rule, and it can't change.",
  noMatchTitle: () => 'No rule matches these filters',
  lockAlone: 'There is no other rule to move it past.',
  movedAnnouncement: (name, position, total) =>
    `${name} moved to position ${position} of ${total}.`,
  reviewDescriptionFirewall:
    'Rules run top to bottom. Saving applies this order to every request the firewall handles.',
  tableAriaLabel: () => 'Firewall rules, in the order they run',
  positionLockedAriaLabel: (position, name, _phase, reason) =>
    `Position ${position} of ${name}. ${reason}`,
  positionAriaLabel: (name, _phase, first, last) =>
    `Position of ${name}. Type a number from ${first} to ${last} to move it.`
}
