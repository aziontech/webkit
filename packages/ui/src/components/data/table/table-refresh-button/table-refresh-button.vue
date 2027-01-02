<script setup lang="ts">
  import { computed, inject, useAttrs } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import { LazyTooltip } from '../../../overlay/tooltip/lib/lazy-tooltip'
  import { TableInjectionKey } from '../injection-key'

  defineOptions({
    name: 'TableRefreshButton',
    inheritAttrs: false
  })

  export interface TableRefreshButtonProps {
    /** Disables the control. */
    disabled?: boolean
    /** Spins the glyph while a refresh runs and the current rows stay on screen; the control cannot fire again meanwhile. */
    loading?: boolean
    /** Why the action is unavailable. While `disabled`, the control stays focusable and carries this text as its description, shown by the browser on hover. */
    disabledReason?: string
  }

  const props = withDefaults(defineProps<TableRefreshButtonProps>(), {
    disabled: false,
    loading: false,
    disabledReason: ''
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ tableRefreshButton: en.tableRefreshButton })
  const ctx = inject(TableInjectionKey, null)

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'table-refresh-button'
  )

  const isLoading = computed<boolean>(() => props.loading || (ctx?.loading.value ?? false))
  const onClick = (event: MouseEvent): void => ctx?.reload(event)
</script>

<template>
  <LazyTooltip :content="t('tableRefreshButton.label')">
    <IconButton
      data-slot="table-refresh-button"
      v-bind="$attrs"
      :data-testid="testId"
      icon="az az-refresh"
      :aria-label="t('tableRefreshButton.label')"
      variant="outline"
      size="medium"
      :disabled="disabled"
      :disabled-reason="(disabled && disabledReason) || undefined"
      :loading="isLoading"
      @click="onClick"
    />
  </LazyTooltip>
</template>
