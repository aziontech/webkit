<script setup lang="ts">
  import { computed, onScopeDispose, useAttrs, watch } from 'vue'

  import ListState from '../../../feedback/list-state/list-state.vue'
  import { useComboboxContext } from '../composables/use-combobox-context'

  defineOptions({ name: 'ComboboxLoadMore', inheritAttrs: false })

  export interface ComboboxLoadMoreProps {
    /** More options exist after the last one: a Load more button under the list emits `load-more`. */
    moreRows?: boolean
    /** The next options are loading: the Load more button shows its loading state and the listbox reports itself busy. */
    loadingMore?: boolean
    /** Options the next load brings. Above zero the button reads Load N more; zero reads Load more. */
    moreCount?: number
  }

  const props = withDefaults(defineProps<ComboboxLoadMoreProps>(), {
    moreRows: false,
    loadingMore: false,
    moreCount: 0
  })

  const emit = defineEmits<{
    'load-more': [event: MouseEvent]
  }>()

  const attrs = useAttrs()
  const ctx = useComboboxContext()

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'combobox-load-more'
  })

  watch(
    () => props.loadingMore,
    (value) => ctx.setLoadingMore(value),
    { immediate: true }
  )
  onScopeDispose(() => ctx.setLoadingMore(false))
</script>

<template>
  <div
    v-if="ctx.ready.value"
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="combobox-load-more"
    class="-mx-(--spacing-2xs) -mb-(--spacing-2xs) flex flex-col empty:hidden"
  >
    <ListState
      size="small"
      :more-rows="moreRows"
      :loading-more="loadingMore"
      :more-count="moreCount"
      :count="ctx.count.value"
      :data-testid="`${testId}__state`"
      @load-more="emit('load-more', $event)"
    />
  </div>
</template>
