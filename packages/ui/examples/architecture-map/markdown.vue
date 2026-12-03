<script setup>
  import DocMarkdown from '@aziontech/ui/doc-markdown'
  import DocProse from '@aziontech/ui/doc-prose'

  const source = [
    '## Protect an app in any cloud',
    '',
    'Azion checks each request before it reaches your servers and your data.',
    '',
    '<ArchitectureMap',
    '  aria-label="Protected architecture"',
    '  groups={[',
    '    {"id": "internet", "title": "From the internet", "type": "internet"},',
    '    {"id": "azion", "title": "Azion", "type": "azion"},',
    '    {"id": "cloud", "title": "Google Cloud", "icon": "az-color az-google-cloud"}',
    '  ]}',
    '  nodes={[',
    '    {"id": "users", "title": "Customers", "type": "user", "group": "internet"},',
    '    {"id": "attackers", "title": "Attackers", "type": "attacker", "group": "internet"},',
    '    {"id": "firewall", "title": "Firewall", "icon": "az az-firewall", "description": "Blocks attacks", "group": "azion"},',
    '    {"id": "app", "title": "Orders", "icon": "az-color az-kubernetes", "description": "Kubernetes", "group": "cloud"},',
    '    {"id": "data", "title": "Order records", "icon": "az-color az-postgresql", "description": "PostgreSQL", "group": "cloud"}',
    '  ]}',
    '  edges={[',
    '    {"from": "users", "to": "firewall"},',
    '    {"from": "attackers", "to": "firewall"},',
    '    {"from": "firewall", "to": "app"},',
    '    {"from": "app", "to": "data"}',
    '  ]}',
    '/>'
  ].join('\n')
</script>

<template>
  <DocProse>
    <DocMarkdown :source="source" />
  </DocProse>
</template>
