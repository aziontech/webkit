<script setup lang="ts">
  import { useTranslate } from '../../../../composables/use-translate'
  import { consoleMockup } from '../../../../locales/console-mockup/en'
  import Tag from '../../tag/tag.vue'

  defineOptions({ name: 'SiteWindow' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Address shown in the window's address bar. */
    address: string
  }

  defineProps<Props>()

  defineSlots<{
    /** The page drawn in the window. */
    default(): unknown
  }>()

  const ROOT_CLASS =
    'flex min-w-0 flex-col overflow-clip rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) shadow-(--shadow-sm)'
</script>

<template>
  <div :class="ROOT_CLASS">
    <div
      class="flex h-10 shrink-0 items-center gap-(--spacing-sm) border-b border-(--border-default) px-(--spacing-sm)"
    >
      <span
        aria-hidden="true"
        class="flex shrink-0 items-center gap-(--spacing-2xs)"
      >
        <span
          v-for="dot in 3"
          :key="dot"
          class="size-2 rounded-full bg-(--border-strong)"
        />
      </span>
      <span
        class="flex h-6 min-w-0 flex-1 items-center gap-(--spacing-2xs) rounded-full border border-(--border-default) bg-(--bg-placeholder) px-(--spacing-sm)"
      >
        <i
          class="az az-lock shrink-0 text-label-sm text-(--text-muted)"
          aria-hidden="true"
        />
        <span
          dir="ltr"
          class="min-w-0 truncate text-body-code-sm text-(--text-muted)"
          >{{ address }}</span
        >
      </span>
      <Tag
        severity="success"
        size="small"
        >{{ t('consoleMockup.secure') }}</Tag
      >
    </div>
    <div class="min-h-0 flex-1 bg-(--bg-canvas)">
      <slot />
    </div>
  </div>
</template>
