<script setup>
  import Resizable from '@aziontech/ui/resizable'
</script>

<template>
  <div class="h-64">
    <Resizable
      class="h-full"
      aria-label="Workspace"
    >
      <Resizable.Pane aria-label="Document">
        <div class="h-full p-(--spacing-md)">
          <p class="m-0 text-label-md text-(--text-default)">Document</p>
          <p class="mt-(--spacing-xs) mb-0 text-body-sm text-(--text-muted)">
            The draft of the release notes for acme-store.
          </p>
        </div>
      </Resizable.Pane>
      <Resizable.Handle
        aria-label="Resize the panel"
        disabled
      />
      <Resizable.Pane
        :basis="240"
        aria-label="Panel"
      >
        <div class="h-full p-(--spacing-md)">
          <p class="m-0 text-label-md text-(--text-default)">Panel</p>
          <p class="mt-(--spacing-xs) mb-0 text-body-sm text-(--text-muted)">
            Fixed while the handle is disabled.
          </p>
        </div>
      </Resizable.Pane>
    </Resizable>
  </div>
</template>
