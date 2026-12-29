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
  phaseRequestDescription: 'Configure the requests the service receives.',
  phaseResponseDescription: 'Configure the responses sent back to clients.',
  operatorIsEqual: 'is equal',
  operatorIsNotEqual: 'is not equal',
  operatorStartsWith: 'starts with',
  operatorDoesNotStartWith: 'does not start with',
  operatorMatches: 'matches',
  operatorDoesNotMatch: 'does not match',
  operatorExists: 'exists',
  operatorDoesNotExist: 'does not exist',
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
  moveRuleDown: (name: string) => `Move ${name} down`,

  editRule: 'Edit rule',
  builderAddRule: 'Add rule',
  builderDescription: 'Choose when this rule runs and what it does.',
  general: 'General',
  generalHint: 'Names the rule in the list and in the deployment log.',
  name: 'Name',
  namePlaceholder: 'My rule',
  nameRequired: 'Name is required.',
  description: 'Description',
  descriptionPlaceholder: 'Optional',
  descriptionHint: 'For whoever reads this rule next. It never affects what the rule does.',
  phase: 'Phase',
  phaseHint:
    'When the rule runs. Request rules act on what arrives at the service; response rules act on what leaves it. The two are separate programs and never interleave.',
  phaseFixed:
    'A rule’s phase is set when it is created. Create a rule in the other phase to run these behaviors there.',
  criteria: 'Criteria',
  criteriaHint:
    'The conditions that decide whether the rule runs. Each condition joins the one before it with “and” or “or”, and every group must match.',
  behaviors: 'Behaviors',
  behaviorsHint: 'What the rule does when its criteria are met, run top to bottom in this order.',
  status: 'Status',
  statusHint:
    'An inactive rule stays in the list and in its place in the order, but is skipped at runtime.',
  activeDescription: 'Turn the rule on right after it is created.',
  saveRuleShortcut: 'Save rule',
  drawerShortcutGroup: 'Drawer',

  criteriaVariable: 'Variable',
  criteriaOperator: 'Operator',
  criteriaArgument: 'Argument',
  variablePlaceholder: '${uri}',
  addCondition: 'Add condition',
  addAndGroup: 'Add AND group',
  removeCondition: 'Remove condition',
  noVariableMatch: 'No variable matches. Type the one you need.',
  noArgument: 'No argument',
  variableRequired: 'Enter the variable to compare.',

  then: 'Then',
  behavior: 'Behavior',
  searchBehaviors: 'Search behaviors',
  noBehaviorMatch: (query: string) => `No behavior matches “${query}”.`,
  policiesResponseNote: 'Only policies scoped to any phase run in the response phase.',
  dragBehavior: 'Drag to reorder behavior, or use arrow keys',
  moveBehaviorUp: 'Move behavior up',
  moveBehaviorDown: 'Move behavior down',
  behaviorMoved: (behavior: string, position: number, total: number) =>
    `${behavior} moved to position ${position} of ${total}.`,
  removeBehavior: 'Remove behavior',
  addBehavior: 'Add behavior',
  behaviorLimit: 'A rule holds up to 10 behaviors.',
  behaviorEndsRule: (behavior: string) => `${behavior} ends the rule. Nothing after it runs.`,

  ruleSaved: (name: string) => `${name} saved.`,
  ruleSavedDescription: 'The rule runs with its new criteria and behaviors.',
  ruleAdded: (name: string) => `${name} added.`,
  ruleAddedDescription: (phase: string) =>
    `It runs last in the ${phase} phase. Move it to change when it runs.`,
  edit: 'Edit',
  you: 'You'
}

export type RuleListCopy = typeof RULE_LIST_COPY

export const FIREWALL_RULE_LIST_COPY: Partial<RuleListCopy> = {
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
