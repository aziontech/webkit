<script setup>
  import Resizable from '@aziontech/ui/resizable'
</script>

<template>
  <div class="h-64">
    <Resizable
      class="h-full"
      orientation="vertical"
      aria-label="Workspace"
    >
      <Resizable.Pane
        :min="96"
        aria-label="Editor"
      >
        <div class="h-full p-(--spacing-md)">
          <p class="m-0 text-label-md text-(--text-default)">main.js</p>
          <p class="mt-(--spacing-xs) mb-0 text-body-sm text-(--text-muted)">
            The function that answers every request to acme-store.
          </p>
        </div>
      </Resizable.Pane>
      <Resizable.Handle aria-label="Resize the terminal" />
      <Resizable.Pane
        :basis="96"
        :min="48"
        :max="200"
        aria-label="Terminal"
      >
        <div class="h-full p-(--spacing-md)">
          <p class="m-0 text-label-md text-(--text-default)">Terminal</p>
          <p class="mt-(--spacing-xs) mb-0 text-body-code-sm text-(--text-muted)">
            azion deploy --local
          </p>
        </div>
      </Resizable.Pane>
    </Resizable>
  </div>
</template>
