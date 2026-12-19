<script setup>
  import CodeBlock from '@aziontech/ui/code-block'

  const code =
    'export default {\n' +
    '  async fetch(request) {\n' +
    "    return new Response('Hello from the edge')\n" +
    '  }\n' +
    '}'
</script>

<template>
  <div class="flex max-w-[692px] flex-col gap-(--spacing-md)">
    <CodeBlock
      :code="code"
      language="javascript"
      show-label
      title="Small"
      :show-line-numbers="false"
    />
    <CodeBlock
      :code="code"
      language="javascript"
      size="medium"
      show-label
      title="Medium"
      :show-line-numbers="false"
    />
  </div>
</template>
