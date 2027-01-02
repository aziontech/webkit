<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import IconButton from '../../action/icon-button/icon-button.vue'
  import Tooltip from '../../overlay/tooltip/tooltip.vue'
  import type { DocPreviousNextLink } from '../doc-previous-next/doc-previous-next.vue'

  defineOptions({ name: 'DocPager', inheritAttrs: false })

  export interface DocPagerProps {
    /** The page before this one; null renders the previous arrow disabled. */
    previous?: DocPreviousNextLink | null
    /** The page after this one; null renders the next arrow disabled. */
    next?: DocPreviousNextLink | null
    /** Accessible name and tooltip of the previous arrow; {title} is filled with the destination title. Empty uses the catalog. */
    previousAriaLabel?: string
    /** Accessible name and tooltip of the next arrow; {title} is filled with the destination title. Empty uses the catalog. */
    nextAriaLabel?: string
    /** Accessible name of the nav landmark; write it as the aria-label attribute. Empty uses the catalog. */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<DocPagerProps>(), {
    previous: null,
    next: null,
    previousAriaLabel: '',
    nextAriaLabel: '',
    ariaLabel: ''
  })

  const emit = defineEmits<{
    /** Fired when an enabled arrow is activated; page is the side that was clicked. */
    navigate: [event: MouseEvent, page: DocPreviousNextLink]
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ docPager: en.docPager })

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'doc-pager'
  })

  const previousName = computed(() =>
    props.previous
      ? props.previousAriaLabel
        ? props.previousAriaLabel.replaceAll('{title}', props.previous.label)
        : t('docPager.previous', { title: props.previous.label })
      : ''
  )

  const nextName = computed(() =>
    props.next
      ? props.nextAriaLabel
        ? props.nextAriaLabel.replaceAll('{title}', props.next.label)
        : t('docPager.next', { title: props.next.label })
      : ''
  )

  function onPrevious(event: MouseEvent) {
    if (props.previous) emit('navigate', event, props.previous)
  }

  function onNext(event: MouseEvent) {
    if (props.next) emit('navigate', event, props.next)
  }
</script>

<template>
  <nav
    data-slot="doc-pager"
    v-bind="$attrs"
    :data-testid="testId"
    :aria-label="ariaLabel || t('docPager.label')"
    class="inline-flex shrink-0 items-center gap-(--spacing-sm)"
  >
    <Tooltip
      v-if="previous"
      key="previous-link"
      :content="previousName"
    >
      <IconButton
        icon="az az-arrow-left"
        variant="outline"
        size="medium"
        :href="previous.href"
        :aria-label="previousName"
        :data-testid="`${testId}__previous`"
        @click="onPrevious"
      />
    </Tooltip>
    <IconButton
      v-else
      key="previous-disabled"
      icon="az az-arrow-left"
      variant="outline"
      size="medium"
      disabled
      :disabled-reason="t('docPager.noPrevious')"
      :aria-label="t('docPager.previousPage')"
      :data-testid="`${testId}__previous`"
    />
    <Tooltip
      v-if="next"
      key="next-link"
      :content="nextName"
    >
      <IconButton
        icon="az az-arrow-right"
        variant="outline"
        size="medium"
        :href="next.href"
        :aria-label="nextName"
        :data-testid="`${testId}__next`"
        @click="onNext"
      />
    </Tooltip>
    <IconButton
      v-else
      key="next-disabled"
      icon="az az-arrow-right"
      variant="outline"
      size="medium"
      disabled
      :disabled-reason="t('docPager.noNext')"
      :aria-label="t('docPager.nextPage')"
      :data-testid="`${testId}__next`"
    />
  </nav>
</template>
