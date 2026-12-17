<script setup>
  import CodeBlock from '@aziontech/ui/code-block'

  const printout = `Building acme-store...
Build finished in 12.4s
Deployed to https://acme-store.example.com`
</script>

<template>
  <div class="max-w-[692px]">
    <CodeBlock
      :code="printout"
      language="text"
      type="output"
      :show-line-numbers="false"
    />
  </div>
</template>
