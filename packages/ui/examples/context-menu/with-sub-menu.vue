<script setup>
  import ContextMenu from '@aziontech/ui/context-menu'
  import { reactive } from 'vue'

  const AREA_CLASS =
    'flex h-40 w-full max-w-(--container-sm) items-center justify-center rounded-(--shape-card) ' +
    'border border-dashed border-(--border-default) px-(--spacing-md) text-center text-body-sm text-(--text-muted) outline-none ' +
    'focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)'

  const view = reactive({ hidden: false, grid: true })

  const onSelect = (event, value) => {
    if (value in view) view[value] = !view[value]
  }
</script>

<template>
  <ContextMenu
    aria-label="File actions"
    @select="onSelect"
  >
    <ContextMenu.Trigger>
      <div
        tabindex="0"
        role="group"
        aria-label="site-assets"
        :class="AREA_CLASS"
      >
        Right-click site-assets, or focus it and press Shift+F10
      </div>
    </ContextMenu.Trigger>

    <ContextMenu.Group>
      <ContextMenu.Item
        value="open"
        label="Open"
      />
      <ContextMenu.Item
        value="rename"
        label="Rename"
        command="F2"
      />
      <ContextMenu.Sub default-open>
        <ContextMenu.SubTrigger label="Move to" />
        <ContextMenu.SubContent>
          <ContextMenu.Group>
            <ContextMenu.Item
              value="production"
              label="production"
            />
            <ContextMenu.Item
              value="staging"
              label="staging"
            />
          </ContextMenu.Group>
        </ContextMenu.SubContent>
      </ContextMenu.Sub>
    </ContextMenu.Group>

    <ContextMenu.Group label="View">
      <ContextMenu.Item
        value="hidden"
        label="Show hidden files"
        type="checkbox"
        :selected="view.hidden"
      />
      <ContextMenu.Item
        value="grid"
        label="Grid layout"
        type="checkbox"
        :selected="view.grid"
      />
    </ContextMenu.Group>

    <ContextMenu.Group>
      <ContextMenu.Item
        value="delete"
        label="Delete"
        severity="danger"
      />
    </ContextMenu.Group>
  </ContextMenu>
</template>
