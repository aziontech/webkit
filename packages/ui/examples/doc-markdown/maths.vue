<script setup lang="ts">
  import DocMarkdown from '@aziontech/ui/doc-markdown'
  import DocProse from '@aziontech/ui/doc-prose'

  const source = [
    '## Cache hit ratio',
    '',
    'The share of requests the edge answers without the origin is $h = \\frac{hits}{requests}$.',
    '',
    '$$',
    'h = \\frac{940\\,000}{1\\,000\\,000} = 0.94',
    '$$',
    '',
    'A price stays text: the plan costs $5 and $10 with the add-on.'
  ].join('\n')
</script>

<template>
  <DocProse>
    <DocMarkdown :source="source" />
  </DocProse>
</template>
