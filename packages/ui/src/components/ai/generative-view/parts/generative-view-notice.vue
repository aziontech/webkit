<script setup lang="ts">
  import { computed, defineAsyncComponent, onMounted } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'

  defineOptions({ name: 'GenerativeViewNotice', inheritAttrs: false })

  export type GenerativeViewNoticeType =
    'invalid' | 'unknown' | 'load' | 'render' | 'tooLarge' | 'catalog'

  export interface GenerativeViewNoticeProps {
    /** Why the notice replaces the node or the view. */
    type: GenerativeViewNoticeType
    /** Component name the tree gave, cut to 64 characters. */
    name?: string
    /** The prop the first issue is about. */
    prop?: string
    /** The engine's English message, for the developer. */
    issue?: string
    /** The view's test id, prefix of the notice id. */
    testId: string
  }

  const props = withDefaults(defineProps<GenerativeViewNoticeProps>(), {
    name: '',
    prop: '',
    issue: ''
  })

  const Alert = defineAsyncComponent(() => import('../../../feedback/alert/alert.vue'))

  const { t } = useTranslate({ generativeView: en.generativeView })

  const isolate = (value: string) => `⁨${value}⁩`

  const title = computed(() => {
    const component = isolate(props.name)
    if (props.type === 'unknown') return t('generativeView.unknownTitle', { component })
    if (props.type === 'load') return t('generativeView.loadErrorTitle', { component })
    if (props.type === 'tooLarge') return t('generativeView.tooLargeTitle')
    if (props.type === 'catalog') return t('generativeView.catalogErrorTitle')
    return t('generativeView.invalidTitle', { component })
  })

  const text = computed(() => {
    if (props.type === 'unknown') return t('generativeView.unknownIssue')
    if (props.type === 'load') return t('generativeView.loadErrorIssue')
    if (props.type === 'render') return t('generativeView.renderErrorIssue')
    if (props.type === 'catalog') return t('generativeView.catalogErrorIssue')
    if (props.type === 'invalid' && props.prop) {
      return t('generativeView.invalidIssue', { path: isolate(props.prop) })
    }
    return ''
  })

  const dev = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV === true

  onMounted(() => {
    if (dev && props.issue) console.warn(`[azion-ui] GenerativeView: ${props.issue}`)
  })
</script>

<template>
  <Alert
    severity="warning"
    size="small"
    role="status"
    data-slot="generative-view-issue"
    :data-testid="`${testId}__issue`"
    :data-issue="issue || null"
    :data-type="type"
    :title="title"
    :label="text"
  />
</template>
