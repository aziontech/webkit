export const USERS_COPY = {
  title: 'Users',
  description:
    'The people who can sign in to this account. Their role decides what they can do on the account; their teams decide which resources they reach.',
  documentation: 'Documentation',
  documentationAriaLabel: 'Documentation (opens in a new tab)',
  inviteUser: 'Invite user',
  filterAriaLabel: 'Filter users',
  retry: 'Try again',
  permissionTitle: "You can't view users",
  permissionDescription: 'Ask an account owner for access to user management.',
  notFoundTitle: 'Account not found',
  notFoundDescription: 'This account no longer exists or you followed an old link.',
  aloneTitle: 'You are the only user',
  aloneDescription: 'Invite the people you work with and choose the teams that give them access.',

  name: 'Name',
  email: 'Email',
  role: 'Role',
  teams: 'Teams',
  status: 'Status',
  lastActive: 'Last active',

  roleOwner: 'Owner',
  roleAdmin: 'Admin',
  roleDeveloper: 'Developer',
  roleViewer: 'Viewer',
  statusActive: 'Active',
  statusInvited: 'Invited',
  statusInactive: 'Inactive',
  roleHintAdmin: 'Manages people, teams, billing and every account setting.',
  roleHintDeveloper: 'Works on the resources their teams reach; no account settings.',
  roleHintViewer: 'Reads the resources their teams reach; changes nothing.',
  noTeamAccess: 'No team (no access)',

  undo: 'Undo',
  teamsUpdated: (name: string) => `Teams updated for ${name}.`,
  teamsUpdatedDescription: (teams: string) => `${teams}. Access changes on their next request.`,
  teamsRemovedDescription: 'They keep their seat but lose every permission until a team is added.',
  roleChanged: (name: string, role: string) => `${name} is now ${role}.`,
  roleChangedDescription: 'The new role applies on their next request.',
  invitationResent: (email: string) => `Invitation sent again to ${email}.`,
  invitationResentDescription: 'The earlier link stops working.',
  invitationCancelled: (email: string) => `Invitation to ${email} cancelled.`,
  userRemoved: (name: string) => `${name} removed from the account.`,
  deactivated: (name: string) => `${name} is deactivated.`,
  deactivatedDescription:
    "They can't sign in, and keep their role and teams until you reactivate them.",
  reactivated: (name: string) => `${name} is active again.`,
  reactivatedDescription: 'They can sign in again with the same role and teams.',
  invitationSent: (email: string) => `Invitation sent to ${email}.`,
  invitationSentDescription: (role: string, teams: string) =>
    `They join as ${role} in ${teams} when they accept. The link expires in 7 days.`,

  cancelInvitation: 'Cancel invitation',
  cancelInvitationDescription: (email: string) =>
    `The link sent to ${email} stops working. You can invite them again later.`,
  removeUser: 'Remove user',
  removeUserDescription: (name: string) =>
    `${name} can no longer sign in to this account. Their teams and the resources they created stay.`,
  deactivateUser: 'Deactivate user',
  deactivateUserDescription: (name: string) =>
    `${name} can no longer sign in to this account. They keep their role and teams, and you can reactivate them later.`,

  inviteDescription:
    'They get an email with a link to join this account. Their role decides what they can do on the account; their teams decide which resources they reach.',
  emailPlaceholder: 'name@example.com',
  chooseTeams: 'Choose teams',
  teamsHint: 'Permissions add up across teams. Change them later from the list.',
  cancel: 'Cancel',
  sendInvitation: 'Send invitation',
  drawerShortcutGroup: 'Drawer',
  emailRequired: 'Enter the email address to invite.',
  emailInvalid: 'Enter an email address like name@example.com.',
  emailTaken: 'This person is already in the account.',
  teamsRequired: 'Choose at least one team, or they get no access.',

  profileDescription: 'What this person can do comes from their role and their teams.',
  profileAriaLabel: 'Profile',
  notSignedIn: 'Not signed in yet',
  close: 'Close',
  editRole: 'Edit role',

  editRoleDescription: (name: string) =>
    `Choose what ${name} can do on the account. Their teams still decide which resources they reach.`,
  saveRole: 'Save role',

  tableAriaLabel: 'Users',
  ownerTeamsTooltip: 'The account owner is always an administrator.',
  noTeam: 'No team',
  teamsOf: (name: string) => `Teams of ${name}`,
  actions: 'Actions',
  viewProfile: 'View profile',
  resendInvitation: 'Resend invitation',
  deactivate: 'Deactivate',
  reactivate: 'Reactivate',
  removeFromAccount: 'Remove from account',
  noMatchTitle: 'No matching users',
  emptyTitle: 'No users yet',
  emptyDescription: 'Invite the first person and choose the teams that give them access.',
  noMatchDescription: 'No user matches these filters.',
  clearFilters: 'Clear filters'
}

export type UsersCopy = typeof USERS_COPY
