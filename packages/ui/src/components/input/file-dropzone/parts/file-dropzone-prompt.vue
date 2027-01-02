<script setup lang="ts">
  defineOptions({ name: 'FileDropzonePrompt', inheritAttrs: false })

  interface FileDropzonePromptProps {
    /** Azion icon class for the glyph; empty draws the cloud-upload glyph. */
    icon: string
    /** The instruction line. */
    title: string
    /** The constraint line under the title; not rendered when empty. */
    description: string
    /** Id of the title element, for the group label. */
    titleId?: string
    /** Id of the description element, for the group description. */
    descriptionId?: string
  }

  withDefaults(defineProps<FileDropzonePromptProps>(), { titleId: '', descriptionId: '' })
</script>

<template>
  <span
    class="relative flex size-10 shrink-0 items-center justify-center"
    aria-hidden="true"
  >
    <span
      class="absolute left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-card) border border-(--border-strong) bg-(--bg-canvas) opacity-5"
    />
    <span
      class="absolute left-1/2 top-1/2 size-12 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-card) border border-(--border-strong) bg-(--bg-canvas) opacity-10"
    />
    <span
      class="relative flex size-10 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
    >
      <i
        :class="icon || 'az az-cloud-upload'"
        class="text-body-lg text-(--text-default) group-data-[disabled]:text-(--text-disabled)"
        aria-hidden="true"
      />
    </span>
  </span>

  <div class="flex max-w-(--container-md) flex-col items-center gap-(--spacing-2xs)">
    <p
      :id="titleId || undefined"
      class="m-0 text-heading-xs text-(--text-default) group-data-[disabled]:text-(--text-disabled)"
    >
      {{ title }}
    </p>
    <p
      v-if="description"
      :id="descriptionId || undefined"
      class="m-0 text-body-sm text-(--text-muted) group-data-[disabled]:text-(--text-disabled)"
    >
      {{ description }}
    </p>
  </div>
</template>
