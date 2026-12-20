<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { computed, nextTick, ref, watch } from 'vue'

  import { BLOCK_STATE_PICTURE as SIZE, blockStatePicture } from '../lib/block-thumbnails'
  import { format, messages as t } from '../lib/i18n'
  import type { BlockStateDoc } from '../lib/types'
  import { sentenceTitle } from '../lib/words'
  import BlockFrame from './block-frame.vue'
  import RawHtml from './raw-html.vue'

  const props = withDefaults(
    defineProps<{
      block: string
      blockTitle: string
      state: BlockStateDoc
      anchor: string
      alwaysLive?: boolean
    }>(),
    { alwaysLive: false }
  )

  const emit = defineEmits<{
    'view-code': [event: MouseEvent, slug: string]
  }>()

  const opened = ref(false)
  const live = computed(() => props.alwaysLive || opened.value)
  const cardEl = ref<HTMLElement | null>(null)
  const title = computed(() => sentenceTitle(props.state.name))
  const liveLabel = computed(() => (live.value ? t.showPicture : t.showLive))
  const frameSrc = computed(() => `/frame/block/${props.block}/${props.state.slug}/`)
  const picture = (theme: 'light' | 'dark') =>
    `${import.meta.env.BASE_URL}${blockStatePicture(props.block, props.state.slug, theme)}`
  const pictureAlt = computed(() =>
    format(t.statePicture, { block: props.blockTitle, state: title.value })
  )

  watch(
    () => props.block,
    () => {
      opened.value = false
    }
  )

  async function onToggleLive() {
    opened.value = !opened.value
    await nextTick()
    cardEl.value?.scrollIntoView({ block: 'start' })
  }
</script>

<template>
  <article
    :id="anchor"
    ref="cardEl"
    :aria-labelledby="`${anchor}-title`"
    :data-live="live || null"
    class="flex min-w-0 scroll-mt-20 flex-col overflow-hidden rounded-(--shape-card) border-(length:--border-width-default) border-(--border-default) bg-(--bg-surface) md:data-live:col-span-full"
    data-block-state
  >
    <BlockFrame
      v-if="live"
      :src="frameSrc"
      :title="`${blockTitle}: ${title}`"
    />
    <div
      v-else-if="state.picture"
      class="bg-(--bg-canvas)"
    >
      <img
        :src="picture('light')"
        :alt="pictureAlt"
        :width="SIZE.width"
        :height="SIZE.height"
        loading="lazy"
        decoding="async"
        class="block aspect-8/5 h-auto w-full object-cover object-top dark:hidden"
      />
      <img
        :src="picture('dark')"
        :alt="pictureAlt"
        :width="SIZE.width"
        :height="SIZE.height"
        loading="lazy"
        decoding="async"
        class="hidden aspect-8/5 h-auto w-full object-cover object-top dark:block"
      />
    </div>
    <div
      v-else
      class="flex aspect-8/5 flex-col items-center justify-center gap-(--spacing-xs) bg-(--bg-canvas) p-(--spacing-md) text-(--text-muted)"
    >
      <i
        class="az az-image text-(length:--spacing-lg)"
        aria-hidden="true"
      />
      <p class="text-body-sm">{{ t.noPicture }}</p>
    </div>
    <div
      class="flex min-w-0 flex-1 flex-col gap-(--spacing-xs) border-t-(length:--border-width-default) border-(--border-default) p-(--spacing-sm)"
    >
      <div class="flex min-w-0 flex-wrap items-center justify-between gap-(--spacing-xs)">
        <h3
          :id="`${anchor}-title`"
          class="min-w-0 text-title-sm"
        >
          {{ title }}
        </h3>
        <div class="flex min-w-0 flex-wrap items-center justify-end gap-(--spacing-xs)">
          <Button
            v-if="!alwaysLive"
            :label="liveLabel"
            :aria-label="`${liveLabel}: ${title}`"
            :icon="live ? 'az az-image' : 'az az-play'"
            variant="outline"
            size="small"
            data-state-live
            @click="onToggleLive"
          />
          <Button
            :label="t.galleryViewCode"
            :aria-label="`${t.galleryViewCode}: ${title}`"
            icon="az az-code"
            variant="outline"
            size="small"
            aria-haspopup="dialog"
            @click="(event: MouseEvent) => emit('view-code', event, state.slug)"
          />
        </div>
      </div>
      <p
        v-if="state.lead"
        class="text-body-sm text-(--text-muted) [&_code]:text-body-code-sm [&_code]:text-(--text-default)"
      >
        <RawHtml
          tag="span"
          :html="state.lead"
        />
      </p>
    </div>
  </article>
</template>
