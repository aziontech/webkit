<script setup>
  import DocMarkdown from '@aziontech/ui/doc-markdown'
  import DocProse from '@aziontech/ui/doc-prose'

  const source = [
    '## Where requests are served',
    '',
    '<NetworkMap projection="globe" region="atlantic" density="medium" opacity={0.5} scale={0.9} labels="hubs" traffic />'
  ].join('\n')
</script>

<template>
  <DocProse>
    <DocMarkdown :source="source" />
  </DocProse>
</template>
