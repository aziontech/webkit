<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useLocale } from '../../../composables/use-locale/use-locale'
  import * as en from '../../../locales/en'

  defineOptions({ name: 'FileSize', inheritAttrs: false })

  export interface FileSizeProps {
    /** Byte count to show; left empty, the component prints its unknown-size placeholder. */
    bytes?: number
  }

  const props = withDefaults(defineProps<FileSizeProps>(), {
    bytes: undefined
  })

  const attrs = useAttrs()
  const { t, formatFileSize } = useLocale({ fileSize: en.fileSize })

  const testId = computed<string>(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'file-size'
  })
  const count = computed<number | null>(() => {
    const value = props.bytes
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null
  })
  const known = computed<boolean>(() => count.value !== null)
  const text = computed<string>(() =>
    count.value === null ? t('fileSize.unknown') : formatFileSize(count.value)
  )
</script>

<template>
  <component
    :is="known ? 'data' : 'span'"
    v-bind="$attrs"
    :value="count ?? undefined"
    dir="auto"
    data-slot="file-size"
    :data-testid="testId"
    :data-unknown="known ? null : ''"
    class="whitespace-nowrap tabular-nums data-[unknown]:whitespace-normal data-[unknown]:text-(--text-muted)"
  >
    {{ text }}
  </component>
</template>
