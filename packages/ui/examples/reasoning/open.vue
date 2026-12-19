<script setup>
  import Button from '@aziontech/ui/button'
  import Reasoning from '@aziontech/ui/reasoning'
  import { computed, ref } from 'vue'

  const open = ref([false, false])
  const allOpen = computed(() => open.value.every(Boolean))

  function toggleAll() {
    const next = !allOpen.value
    open.value = open.value.map(() => next)
  }
</script>

<template>
  <div class="flex w-full max-w-(--container-3xl) flex-col items-start gap-(--spacing-md)">
    <Button
      :label="allOpen ? 'Collapse reasoning' : 'Expand reasoning'"
      variant="outline"
      size="small"
      @click="toggleAll"
    />
    <Reasoning
      v-model:open="open[0]"
      :duration="9"
    >
      <p>Reading the firewall rules of storefront.</p>
      <p>The rule <code>block-bots</code> matches every request without a user agent.</p>
    </Reasoning>
    <Reasoning v-model:open="open[1]">
      <p>Checking whether health checks send a user agent. They do not, so the rule blocks them.</p>
    </Reasoning>
  </div>
</template>
