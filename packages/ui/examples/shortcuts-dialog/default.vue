<script setup>
  import Button from '@aziontech/ui/button'
  import ShortcutsDialog from '@aziontech/ui/shortcuts-dialog'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  useShortcuts([
    { keys: '/', label: 'Focus search', group: 'Page', handler: () => {} },
    { keys: 'meta+s', label: 'Save changes', group: 'Page', handler: () => {} },
    { keys: 'meta+enter', label: 'Submit the form', group: 'Editor', handler: () => {} }
  ])
</script>

<template>
  <ShortcutsDialog>
    <template #trigger>
      <Button
        label="Keyboard shortcuts"
        variant="outline"
        size="medium"
        :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('?') : undefined"
      />
    </template>
  </ShortcutsDialog>
</template>
