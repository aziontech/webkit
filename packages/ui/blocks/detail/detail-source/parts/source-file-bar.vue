<script setup lang="ts">
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import IconButton from '@aziontech/ui/icon-button'
  import ToggleGroup from '@aziontech/ui/toggle-group'

  import type { DetailSourceDiffView, DetailSourceView } from '../detail-source.vue'

  export interface SourceFileBarProps {
    /** The path of the open file or folder, from the source name; each ancestor links to its folder. */
    crumbs: { label: string; href: string }[]
    /** Line count and size, or the change summary in Diff. */
    meta?: string
    /** Contents Copy puts on the clipboard; empty hides the file actions. */
    code?: string
    /** How the open file reads. */
    view: DetailSourceView
    /** Some file differs from its saved contents. */
    changed?: boolean
    /** Save changes is in flight. */
    saving?: boolean
    /** The source cannot be changed: Read has no Edit. */
    readonly?: boolean
    /** Some file differs from the version it is compared against: Read offers View changes. */
    comparable?: boolean
  }

  withDefaults(defineProps<SourceFileBarProps>(), {
    meta: '',
    code: '',
    changed: false,
    saving: false,
    readonly: false,
    comparable: false
  })

  const emit = defineEmits<{
    edit: [event: MouseEvent]
    cancel: [event: MouseEvent]
    save: [event: MouseEvent]
    'show-changes': [event: MouseEvent]
    'show-files': [event: MouseEvent]
    navigate: [event: MouseEvent, href: string]
  }>()

  const filesOpen = defineModel<boolean>('filesOpen', { default: true })
  const diffView = defineModel<DetailSourceDiffView>('diffView', { default: 'unified' })

  const diffOptions = [
    { label: 'Unified', value: 'unified' },
    { label: 'Split', value: 'split' }
  ]
</script>

<template>
  <div
    class="flex min-h-12 flex-wrap items-center gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-sm) py-(--spacing-xs)"
  >
    <IconButton
      icon="az az-folder-open"
      variant="ghost"
      size="small"
      :aria-label="filesOpen ? 'Hide files' : 'Show files'"
      :aria-pressed="filesOpen"
      @click="filesOpen = !filesOpen"
    />
    <Breadcrumb
      :items="crumbs"
      class="min-w-0 flex-1"
      @navigate="(event: MouseEvent, href: string) => emit('navigate', event, href)"
    />
    <span
      v-if="meta"
      class="text-body-sm text-(--text-muted) max-md:hidden"
      >{{ meta }}</span
    >
    <Button
      v-if="comparable && view === 'read'"
      label="View changes"
      icon="az az-git-compare"
      variant="ghost"
      size="small"
      @click="(event: MouseEvent) => emit('show-changes', event)"
    />
    <Button
      key="button-2"
      v-if="view === 'diff'"
      label="View files"
      icon="az az-file"
      variant="ghost"
      size="small"
      @click="(event: MouseEvent) => emit('show-files', event)"
    />
    <template v-if="code && view === 'read'">
      <CopyButton
        :value="code"
        aria-label="Copy file contents"
        variant="ghost"
        size="small"
      />
      <Button
        v-if="!readonly"
        label="Edit"
        icon="az az-pencil"
        variant="outline"
        size="small"
        @click="(event: MouseEvent) => emit('edit', event)"
      />
    </template>
    <template v-else-if="view === 'edit'">
      <Button
        label="Cancel"
        variant="ghost"
        size="small"
        :disabled="saving"
        @click="(event: MouseEvent) => emit('cancel', event)"
      />
      <Button
        label="Save changes"
        variant="primary"
        size="small"
        :loading="saving"
        loading-label="Saving changes…"
        :disabled="!changed"
        disabled-reason="No changes to save"
        @click="(event: MouseEvent) => emit('save', event)"
      />
    </template>
    <ToggleGroup
      v-else-if="code && view === 'diff'"
      v-model="diffView"
      :options="diffOptions"
      size="small"
      aria-label="Diff layout"
    />
  </div>
</template>
