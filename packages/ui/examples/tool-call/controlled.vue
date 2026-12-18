<script setup>
  import Button from '@aziontech/ui/button'
  import CodeBlock from '@aziontech/ui/code-block'
  import ToolCall from '@aziontech/ui/tool-call'
  import { computed, ref } from 'vue'

  const listOpen = ref(false)
  const purgeOpen = ref(false)
  const allOpen = computed(() => listOpen.value && purgeOpen.value)

  const listInput = JSON.stringify({ limit: 20 }, null, 2)
  const purgeInput = JSON.stringify({ urls: ['https://www.example.com/pricing'] }, null, 2)

  function toggleAll() {
    const next = !allOpen.value
    listOpen.value = next
    purgeOpen.value = next
  }
</script>

<template>
  <div class="flex w-full max-w-(--container-3xl) flex-col gap-(--spacing-sm)">
    <Button
      class="self-end"
      variant="outline"
      size="small"
      :label="allOpen ? 'Hide details' : 'Show details'"
      @click="toggleAll"
    />
    <div class="flex flex-col gap-(--spacing-xs)">
      <ToolCall
        v-model:open="listOpen"
        name="list_workloads"
        status="success"
      >
        <template #input>
          <CodeBlock
            :tabs="[{ label: 'JSON', value: 'input', code: listInput, language: 'json' }]"
            :show-line-numbers="false"
            show-label
          />
        </template>
      </ToolCall>
      <ToolCall
        v-model:open="purgeOpen"
        name="purge_urls"
        title="Purging one URL"
        status="running"
      >
        <template #input>
          <CodeBlock
            :tabs="[{ label: 'JSON', value: 'input', code: purgeInput, language: 'json' }]"
            :show-line-numbers="false"
            show-label
          />
        </template>
      </ToolCall>
    </div>
  </div>
</template>
