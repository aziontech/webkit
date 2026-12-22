<script setup lang="ts">
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import CopyButton from '../../../action/copy-button/copy-button.vue'
  import IconButton from '../../../action/icon-button/icon-button.vue'

  defineOptions({ name: 'ArtifactCanvasActions' })

  interface Props {
    /** Title of the artifact, for the control names and the download file name. */
    title: string
    /** Text Copy puts on the clipboard. Empty hides Copy. */
    copyValue: string
    /** URL for Download. Empty hides Download. */
    downloadHref: string
    /** Test id of the canvas, the prefix of the inner ids. */
    testId: string
  }

  defineProps<Props>()

  const emit = defineEmits<{
    /** Copy put the text on the clipboard. */
    copy: [event: MouseEvent, value: string]
  }>()

  defineSlots<{
    /** The canvas's extra actions. */
    default?(): unknown
  }>()

  const { t } = useTranslate({ artifactCanvas: en.artifactCanvas })
</script>

<template>
  <div
    :data-testid="`${testId}__actions`"
    class="flex shrink-0 items-center gap-(--spacing-2xs) pointer-coarse:gap-(--spacing-md)"
  >
    <slot />
    <CopyButton
      v-if="copyValue"
      size="small"
      :value="copyValue"
      :aria-label="t('artifactCanvas.copy', { title })"
      :data-testid="`${testId}__copy`"
      @copy="(event, value) => emit('copy', event, value)"
    />
    <IconButton
      v-if="downloadHref"
      icon="az az-download"
      variant="ghost"
      size="small"
      :href="downloadHref"
      :aria-label="t('artifactCanvas.download', { title })"
      :download="title"
      :data-testid="`${testId}__download`"
    />
  </div>
</template>
