export const RESOURCE_PICKER_COPY = {
  projectTitle: 'Project',
  projectIntro:
    'What this service serves on each environment, so one service can serve different projects on Production and Preview.',
  existingProject: 'Existing project',
  newProject: 'New project',
  projectSourceLabel: 'Where the project comes from',
  noProjectYet: 'There is no project to bind yet, so a new one is created with this service.',
  existingProjectHint:
    'The release serves the latest ready version of the selected project, and an older one can be pinned from the deployment.',
  nameLabel: 'Name',
  namePlaceholder: 'my-project',
  nameHint: 'Lowercase letters, numbers, and hyphens.',
  searchProjects: 'Search projects',
  projectsLabel: 'Projects',
  loadMore: (count: number) => `Load ${count} more`,
  projectNoMatch: (query: string) =>
    `No project matches “${query}”. Create one instead, or clear the search.`,
  projectsLoading: (count: number) => `Loading ${count} more projects`,
  projectStatusNoMatch: (query: string) => `No project matches ${query}`,
  projectsShown: (shown: number, total: number) => `${shown} of ${total} projects`,
  projectsCount: (count: number) => `${count} projects`,

  firewallToggle: 'Protect with a firewall',
  firewallToggleDescription:
    'Filters requests before they reach your code. Off by default. Turn it on to bind an existing firewall, or create one with the project.',
  existingFirewall: 'Existing firewall',
  newFirewall: 'New firewall',
  firewallSourceLabel: 'Where the firewall comes from',
  firewallNameLabel: 'Firewall name',
  firewallNameHint: 'Created alongside the resource this flow provisions.',
  firewallNamePlaceholder: 'my-firewall',
  searchFirewalls: 'Search firewalls',
  firewallsLabel: 'Firewalls',
  firewallNoMatch: (query: string) =>
    `No firewall matches “${query}”. Create one instead, or clear the search.`,
  firewallsLoading: (count: number) => `Loading ${count} more firewalls`,
  firewallStatusNoMatch: (query: string) => `No firewall matches ${query}`,
  firewallsShown: (shown: number, total: number) => `${shown} of ${total} firewalls`,
  firewallsCount: (count: number) => `${count} firewalls`,
  firewallModules: 'Firewall modules'
}

export type ResourcePickerCopy = typeof RESOURCE_PICKER_COPY
