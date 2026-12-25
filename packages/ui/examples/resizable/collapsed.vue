<script setup>
  import Button from '@aziontech/ui/button'
  import Resizable from '@aziontech/ui/resizable'
  import { ref } from 'vue'

  const open = ref(false)
</script>

<template>
  <div class="flex flex-col gap-(--spacing-sm)">
    <Button
      class="self-start"
      :label="`${open ? 'Hide' : 'Show'} the preview`"
      variant="outline"
      size="medium"
      @click="open = !open"
    />
    <div class="h-64">
      <Resizable
        class="h-full"
        aria-label="Workspace"
      >
        <Resizable.Pane aria-label="Editor">
          <div class="h-full p-(--spacing-md)">
            <p class="m-0 text-label-md text-(--text-default)">Editor</p>
            <p class="mt-(--spacing-xs) mb-0 text-body-sm text-(--text-muted)">
              The function that answers every request to acme-store.
            </p>
          </div>
        </Resizable.Pane>
        <Resizable.Handle aria-label="Resize the preview" />
        <Resizable.Pane
          v-model:open="open"
          :basis="240"
          :min="160"
          collapsible
          aria-label="Preview"
        >
          <div class="h-full p-(--spacing-md)">
            <p class="m-0 text-label-md text-(--text-default)">Preview</p>
            <p class="mt-(--spacing-xs) mb-0 text-body-sm text-(--text-muted)">
              GET /products returned 200 in 12 ms.
            </p>
          </div>
        </Resizable.Pane>
      </Resizable>
    </div>
  </div>
</template>
