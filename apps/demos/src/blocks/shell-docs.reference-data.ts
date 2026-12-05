export const crumbs = [{ label: 'API reference', href: '/docs' }, { label: 'Request rules' }]

export const metaActions = [
  { value: 'copy', label: 'Copy as Markdown', icon: 'az az-copy' },
  { value: 'markdown', label: 'View as Markdown', icon: 'az az-eye' },
  {
    value: 'agent-setup',
    label: 'Agent setup',
    icon: 'az az-microchip-ai',
    href: '/docs/agent-setup'
  }
]

export const ruleTabs = [
  {
    label: 'JSON',
    value: 'json',
    language: 'json',
    code:
      '{\n  "name": "Cache images",\n  "active": true,\n' +
      '  "criteria": [[{ "variable": "${uri}", "operator": "starts_with", "argument": "/images" }]],\n' +
      '  "behaviors": [{ "type": "set_cache_policy", "attributes": { "value": 1020 } }]\n}'
  }
]

export const scope = [
  { term: 'name', text: 'Required. A label for the rule, unique in the application.' },
  { term: 'active', text: 'Optional, true by default. An inactive rule is kept and skipped.' },
  {
    term: 'criteria',
    text: 'Required. Groups of conditions on request variables; the rule runs when any group matches all of its conditions.'
  },
  {
    term: 'behaviors',
    text: 'Required. What the rule does, in order, such as set_cache_policy or deliver. Up to 1,000 rules per application.'
  }
]
