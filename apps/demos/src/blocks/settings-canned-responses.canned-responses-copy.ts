export const CANNED_RESPONSES_COPY = {
  title: 'Canned responses',
  description: "Saved replies agents insert into a ticket, with the requester's details filled in.",
  newResponse: 'New response',
  searchResponses: 'Search responses',
  refresh: 'Refresh',
  retry: 'Try again',
  permissionTitle: "You don't have access to canned responses",
  permissionDescription: 'Ask an account owner to give your role access to the support settings.',
  notFoundTitle: 'Canned responses not found',
  notFoundDescription:
    'This workspace has no canned responses library. Check the link or pick another workspace.',

  emptyTitle: 'No canned responses yet',
  emptyDescription:
    "Save the replies your team sends again and again. An agent inserts one into a ticket in two clicks, with the requester's name and the ticket number filled in.",

  columnTitle: 'Title',
  columnFolder: 'Folder',
  columnVisibility: 'Visibility',
  columnLastUsed: 'Last used',
  columnUses: 'Uses',
  columnActions: 'Actions',
  visibilityPersonal: 'Personal',
  visibilityTeam: 'Team',
  visibilityEveryone: 'Everyone',
  noFolder: 'No folder',
  neverUsed: 'Never used',
  uses: { one: '{count} use', other: '{count} uses' },
  edit: 'Edit',
  duplicate: 'Duplicate',
  delete: 'Delete',
  noMatchTitle: 'No matching responses',
  noMatchDescription: 'No canned response matches this search or these filters.',
  clearFilters: 'Clear filters',

  deleteDialogTitle: (title: string) => `Delete the “⁨${title}⁩” response?`,
  deleteDialogDescription: (title: string) =>
    `Agents can no longer insert “⁨${title}⁩”. Replies already sent keep their text. You cannot undo this.`,
  deleteResponse: 'Delete response',

  editResponse: 'Edit response',
  drawerDescription:
    'Agents insert it from the reply box of a ticket. Placeholders are filled in for each ticket.',
  titleLabel: 'Title',
  titleDescription: 'Agents search for it by title, so name what the reply answers.',
  titleRequired: 'Enter a title.',
  titleTaken: 'A response with this title already exists. Use another title.',
  folderLabel: 'Folder',
  folderDescription:
    'Pick a folder or type a new name to create one. Leave it empty for no folder.',
  visibilityLabel: 'Visibility',
  visibilityPersonalHint: 'Only you can insert it.',
  visibilityTeamHint: 'Everyone in your team can insert it.',
  visibilityEveryoneHint: 'Every agent of the account can insert it.',
  replyLabel: 'Reply',
  replyRequired: 'Write the reply agents insert.',
  replyDescription:
    "Markdown. A placeholder such as the requester's name is written in double braces.",
  insertPlaceholder: 'Insert placeholder',
  statusLabel: 'Also set the ticket status to',
  statusDescription: 'Applied when the agent sends the reply.',
  statusUnchanged: "Don't change the status",
  statusNew: 'New',
  statusOpen: 'Open',
  statusPending: 'Pending',
  statusOnHold: 'On hold',
  statusSolved: 'Solved',
  cancel: 'Cancel',
  saveResponse: 'Save response',
  shortcutGroup: 'Drawer'
}

export type CannedResponsesCopy = typeof CANNED_RESPONSES_COPY
