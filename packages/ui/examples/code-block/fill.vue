<script setup>
  import CodeBlock from '@aziontech/ui/code-block'

  const code =
    '/* Acme store: card styles */\n' +
    ':root {\n' +
    '  --card-gap: 1rem;\n' +
    '}\n\n' +
    '.card > a:hover {\n' +
    '  color: var(--brand) !important;\n' +
    '  margin: 0 auto 1.5rem;\n' +
    '  border: 1px solid currentColor;\n' +
    '}\n\n' +
    '@media (max-width: 600px) {\n' +
    '  .card {\n' +
    '    display: grid;\n' +
    '    gap: var(--card-gap);\n' +
    '  }\n' +
    '}'
</script>

<template>
  <div
    class="flex h-96 max-w-[692px] flex-col rounded-(--shape-card) border border-(--border-default)"
  >
    <CodeBlock
      :code="code"
      language="css"
      :bordered="false"
      fill
      class="min-h-0 flex-1"
    />
  </div>
</template>
