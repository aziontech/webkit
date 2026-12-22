<script setup lang="ts">
  import { computed, useAttrs, useId } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Button from '../../action/button/button.vue'
  import CopyButton from '../../action/copy-button/copy-button.vue'
  import IconButton from '../../action/icon-button/icon-button.vue'

  defineOptions({
    name: 'ArtifactPreview',
    inheritAttrs: false
  })

  export interface ArtifactPreviewProps {
    /** File name or title of what was generated (`cache-rules.json`). */
    title: string
    /** One line on what it is or does. */
    description?: string
    /** Facts that help recognize it: size, rows, language (`2.4 KB, JSON`). */
    meta?: string
    /** Icon class for the file type. */
    icon?: string
    /** Text the Copy control puts on the clipboard. Empty hides Copy. */
    copyValue?: string
    /** URL of the file for the Download control. Empty hides Download. */
    downloadHref?: string
    /** Shows Open, which emits `open` so the owner shows the full artifact in a side panel or page (a canvas preview). */
    openable?: boolean
  }

  withDefaults(defineProps<ArtifactPreviewProps>(), {
    description: '',
    meta: '',
    icon: 'az az-file',
    copyValue: '',
    downloadHref: '',
    openable: false
  })

  const emit = defineEmits<{
    /** The reader asked to see the whole artifact. */
    open: [event: MouseEvent]
    /** The content was copied; the payload is the copied text. */
    copy: [event: MouseEvent, value: string]
  }>()

  const slots = defineSlots<{
    /** The inline preview: a `CodeBlock`, the first rows of a table, an image. Keep it short; long content opens instead. */
    default?(): unknown
    /** Extra icon actions, placed before Copy and Download. */
    actions?(): unknown
  }>()

  const attrs = useAttrs()
  const { t, locale } = useTranslate({ artifactPreview: en.artifactPreview })
  const titleId = `${useId()}-title`

  const joiner = computed<string>(
    () =>
      new Intl.ListFormat(locale.value, { style: 'short', type: 'unit' })
        .formatToParts(['a', 'b', 'c'])
        .find((part) => part.type === 'literal')?.value ?? ', '
  )

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'artifact-preview'
  )
</script>

<template>
  <article
    v-bind="$attrs"
    :aria-labelledby="titleId"
    :data-testid="testId"
    data-slot="artifact-preview"
    :data-openable="openable || null"
    class="flex w-full min-w-0 flex-col overflow-hidden rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface)"
  >
    <header class="flex items-center gap-(--spacing-sm) px-(--spacing-sm) py-(--spacing-xs)">
      <span
        aria-hidden="true"
        class="inline-flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) bg-(--bg-surface-raised) text-(--text-muted)"
      >
        <i :class="icon" />
      </span>
      <div class="flex min-w-0 flex-1 flex-col">
        <h3
          :id="titleId"
          class="m-0 truncate text-label-md text-(--text-default)"
        >
          <bdi>{{ title }}</bdi>
        </h3>
        <p
          v-if="description || meta"
          :data-testid="`${testId}__meta`"
          class="m-0 flex min-w-0 text-body-xs text-(--text-muted)"
        >
          <bdi class="flex min-w-0">
            <span
              v-if="description"
              class="min-w-0 truncate"
              >{{ description }}</span
            ><span
              v-if="description && meta"
              aria-hidden="true"
              class="shrink-0 whitespace-pre"
              >{{ joiner }}</span
            ><span
              v-if="meta"
              class="max-w-full shrink-0 truncate"
              >{{ meta }}</span
            >
          </bdi>
        </p>
      </div>
      <div class="flex shrink-0 items-center gap-(--spacing-2xs) pointer-coarse:gap-(--spacing-md)">
        <slot name="actions" />
        <CopyButton
          v-if="copyValue"
          size="small"
          :value="copyValue"
          :aria-label="t('artifactPreview.copy', { title })"
          :data-testid="`${testId}__copy`"
          @copy="(event, value) => emit('copy', event, value)"
        />
        <IconButton
          v-if="downloadHref"
          icon="az az-download"
          variant="ghost"
          size="small"
          :href="downloadHref"
          :aria-label="t('artifactPreview.download', { title })"
          :download="title"
          :data-testid="`${testId}__download`"
        />
        <Button
          v-if="openable"
          :label="t('artifactPreview.open')"
          :aria-label="t('artifactPreview.openLabel', { title })"
          variant="outline"
          size="small"
          icon="az az-maximize"
          icon-position="trailing"
          :data-testid="`${testId}__open`"
          @click="(event: MouseEvent) => emit('open', event)"
        />
      </div>
    </header>
    <div
      v-if="slots.default"
      tabindex="0"
      :data-testid="`${testId}__content`"
      class="max-h-80 min-w-0 overflow-auto border-t border-(--border-default) focus-ring-inset"
    >
      <slot />
    </div>
  </article>
</template>
