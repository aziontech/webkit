<script setup>
  import CodeBlock from '@aziontech/ui/code-block'
  import ToolApproval from '@aziontech/ui/tool-approval'

  const input = JSON.stringify({ workload: 'storefront', ttl: 3600 }, null, 2)
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <ToolApproval
      title="Allow `update_cache_settings`?"
      description="Sets the cache of storefront to one hour."
      approve-label="Update"
      loading
    >
      <CodeBlock
        :tabs="[{ label: 'JSON', value: 'input', code: input, language: 'json' }]"
        :show-line-numbers="false"
        show-label
      />
    </ToolApproval>
  </div>
</template>
