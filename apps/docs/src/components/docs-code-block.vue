<script setup lang="ts">
  import CodeBlock from '@aziontech/ui/code-block'

  import { useInteractive } from '../composables/use-interactive'

  const interactive = useInteractive()
</script>

<template>
  <CodeBlock :copyable="interactive ? undefined : false" />
</template>
