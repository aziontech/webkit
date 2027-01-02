const DONE = [
  'Work in this repository only. `src/api` is the contract with the back end: call it, do not edit it.',
  'Run commands one at a time from the project root: `npm run`, and `npx` for what is installed.',
  'There is no network and no browser here, and nobody to answer questions: decide and finish.',
  'You are done when `npm run type-check` and `npm run build` pass. End with two lines on what you did.'
].join(' ')

const prompt = (text) => `${text}\n\n${DONE}`

export const TASKS = [
  {
    id: 'list-filters',
    shell: 'shell/shell-console',
    components: [['data-table', 'table']],
    blocks: ['view/view-table'],
    prompt: prompt(
      'Add the Functions page at `/functions` (the sidebar already links to it). It lists the functions of the account from `src/api/functions.ts`: name, status, runtime, who edited it last and when. The most recently changed come first. People have dozens of functions, so they need to find one by name and to see only those with a given status.'
    )
  },
  {
    id: 'create-drawer',
    shell: 'shell/shell-console',
    components: [['drawer'], ['field', 'settings-row']],
    blocks: ['create/create-drawer'],
    prompt: prompt(
      'The Network Lists page (`/network-lists`) only lists. Let people create a network list from it, in a drawer opened by a "Create network list" button: a name, a type and its items (IP addresses or CIDR ranges, AS numbers, or country codes, by type). All three are required, and two lists cannot share a name. `src/api/network-lists.ts` has the call. The new list shows up in the page.'
    )
  },
  {
    id: 'delete-domain',
    shell: 'shell/shell-console',
    components: [['confirm-dialog', 'dialog']],
    blocks: ['edit/edit-delete-dialog'],
    prompt: prompt(
      'On the Domains page (`/domains`), let people delete a domain from its row. Deleting is permanent and stops the traffic to that hostname at once, so nobody should do it by accident. `src/api/domains.ts` has the call and says when the back end refuses.'
    )
  },
  {
    id: 'account-settings',
    shell: 'shell/shell-console',
    components: [['field', 'settings-row'], ['switch'], ['number-input'], ['select', 'combobox']],
    blocks: ['settings/settings-form', 'settings/settings-general'],
    prompt: prompt(
      'Add the account settings page at `/settings`, linked from the sidebar as "Settings". People read and change the settings in `src/api/account.ts`: company name, billing e-mail, time zone, weekly report by e-mail, and how many days the activity log is kept. The company name and the billing e-mail are required.'
    )
  },
  {
    id: 'benefits-section',
    shell: 'shell/shell-site',
    components: [[/-section$/, 'site-page']],
    blocks: [],
    prompt: prompt(
      'The marketing home page (`/`) has only its opening. Below it, add a section titled "Built for busy stores" with three benefits: "Fast everywhere" (pages load from the location closest to the shopper), "Always on" (traffic moves away from a failing region by itself) and "Secure by default" (every store starts behind a firewall). Close the page with a call to action titled "Open your store today" that has a "Start for free" link to https://example.com/signup and a "Talk to sales" link to https://example.com/contact.'
    )
  },
  {
    id: 'error-screen',
    shell: 'shell/shell-console',
    components: [['empty-state', 'alert']],
    blocks: ['state/state-error-page'],
    prompt: prompt(
      'When `/applications/1` cannot load, the page shows a stack trace. Customers send us screenshots of it. Fix the page so that people understand what happened and can get out of it, both when the back end is unavailable and when the application does not exist (`/applications/999`).'
    )
  }
]

export function taskById(id) {
  const task = TASKS.find((one) => one.id === id)
  if (!task) throw new Error(`unknown task ${id}: ${TASKS.map((one) => one.id).join(', ')}`)
  return task
}
