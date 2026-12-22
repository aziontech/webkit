<script setup lang="ts">
  import { computed, ref, useAttrs, useId, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer/use-announcer'
  import { useElementListener } from '../../../composables/use-element-listener'
  import { isTransientLayerOpen } from '../../../composables/use-overlay-layer/lib/overlay-stack'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import IconButton from '../../action/icon-button/icon-button.vue'
  import ResponseBranches from '../response-branches/response-branches.vue'
  import { artifactCanvasIcon } from './lib/artifact-canvas-icon'
  import ArtifactCanvasActions from './parts/artifact-canvas-actions.vue'

  export type ArtifactCanvasType = 'code' | 'table' | 'document'

  defineOptions({
    name: 'ArtifactCanvas',
    inheritAttrs: false
  })

  export interface ArtifactCanvasProps {
    /** File name or title of the artifact (`top-orders.sql`); names the panel. */
    title: string
    /** Facts that help recognize it, after the title: language, size, rows (`SQL, 12 lines`). */
    meta?: string
    /** What the artifact is; sets `data-type` and the fallback icon, which a known file extension in `title` overrides. The body is always the owner's slot. */
    type?: ArtifactCanvasType
    /** How many versions exist. With more than one, the toolbar shows the `ResponseBranches` pager. */
    versions?: number
    /** Text the Copy control puts on the clipboard, of the version shown. Empty hides Copy. */
    copyValue?: string
    /** URL of the version shown, for Download (`download` takes the title). Empty hides Download. */
    downloadHref?: string
    /** A new version is being generated: the pager locks, the body is `aria-busy` and a polite status says so. */
    streaming?: boolean
  }

  const props = withDefaults(defineProps<ArtifactCanvasProps>(), {
    meta: '',
    type: 'document',
    versions: 1,
    copyValue: '',
    downloadHref: '',
    streaming: false
  })

  const version = defineModel<number>('version', { default: 0 })

  const emit = defineEmits<{
    /** Close was pressed, or Escape inside the panel that no inner control handled. */
    close: [event: MouseEvent | KeyboardEvent]
    /** Copy put the text on the clipboard; the payload is the copied text. */
    copy: [event: MouseEvent, value: string]
  }>()

  const slots = defineSlots<{
    /** The artifact of the version shown: a `CodeBlock`, a `DataTable`, prose. Scrolls inside. */
    default?(props: { version: number }): unknown
    /** Extra icon actions before Copy and Download (Insert into editor, Run), in the toolbar or, with one version, the header. */
    actions?(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ artifactCanvas: en.artifactCanvas })
  const { announce } = useAnnouncer()
  const titleId = `${useId()}-title`
  const rootEl = ref<HTMLElement | null>(null)
  const headingEl = ref<HTMLElement | null>(null)

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'artifact-canvas'
  )
  const icon = computed<string>(() => artifactCanvasIcon(props.type, props.title))
  const hasActions = () => !!props.copyValue || !!props.downloadHref || !!slots.actions

  watch(
    () => props.streaming,
    (now) => {
      if (now) announce(t('artifactCanvas.streaming'))
    },
    { immediate: true }
  )

  function onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return
    if (isTransientLayerOpen()) return
    event.preventDefault()
    emit('close', event)
  }

  useElementListener(rootEl, 'keydown', onKeydown)

  function focus(): void {
    headingEl.value?.focus()
  }

  defineExpose({ focus })
</script>

<template>
  <section
    ref="rootEl"
    v-bind="$attrs"
    :aria-labelledby="titleId"
    :data-testid="testId"
    data-slot="artifact-canvas"
    :data-type="type"
    :data-streaming="streaming || null"
    class="flex h-full w-full min-w-0 flex-col overflow-hidden bg-(--bg-surface)"
  >
    <header
      class="flex items-center gap-(--spacing-sm) border-b border-(--border-default) px-(--spacing-md) py-(--spacing-sm)"
    >
      <span
        aria-hidden="true"
        class="inline-flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) bg-(--bg-surface-raised) text-(--text-muted)"
      >
        <i
          :class="icon"
          :data-streaming="streaming || null"
          class="data-[streaming]:animate-status-pulse motion-reduce:animate-none"
        />
      </span>
      <div class="flex min-w-0 flex-1 flex-col">
        <h2
          :id="titleId"
          ref="headingEl"
          tabindex="-1"
          :data-testid="`${testId}__title`"
          class="m-0 truncate rounded-(--shape-control) text-label-md text-(--text-default) focus-ring"
        >
          <bdi>{{ title }}</bdi>
        </h2>
        <p
          v-if="meta"
          class="m-0 truncate text-body-xs text-(--text-muted)"
        >
          {{ meta }}
        </p>
      </div>
      <ArtifactCanvasActions
        v-if="versions <= 1 && hasActions()"
        :title="title"
        :copy-value="copyValue"
        :download-href="downloadHref"
        :test-id="testId"
        @copy="(event: MouseEvent, value: string) => emit('copy', event, value)"
      >
        <slot name="actions" />
      </ArtifactCanvasActions>
      <IconButton
        icon="az az-x"
        variant="ghost"
        size="small"
        :aria-label="t('artifactCanvas.close', { title })"
        :data-testid="`${testId}__close`"
        @click="(event: MouseEvent) => emit('close', event)"
      />
    </header>
    <div
      v-if="versions > 1"
      :data-testid="`${testId}__toolbar`"
      class="flex flex-wrap items-center justify-between gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-md) py-(--spacing-2xs)"
    >
      <ResponseBranches
        v-model="version"
        :count="versions"
        :aria-label="t('artifactCanvas.versions')"
        :disabled="streaming"
        :data-testid="`${testId}__versions`"
      />
      <ArtifactCanvasActions
        v-if="hasActions()"
        :title="title"
        :copy-value="copyValue"
        :download-href="downloadHref"
        :test-id="testId"
        class="ms-auto"
        @copy="(event: MouseEvent, value: string) => emit('copy', event, value)"
      >
        <slot name="actions" />
      </ArtifactCanvasActions>
    </div>
    <div
      role="region"
      tabindex="0"
      :aria-label="t('artifactCanvas.content', { title })"
      :aria-busy="streaming || undefined"
      :data-testid="`${testId}__content`"
      class="min-h-0 flex-1 overflow-auto focus-ring-inset"
    >
      <slot :version="version" />
    </div>
  </section>
</template>
