<script setup lang="ts">
  import { computed, defineAsyncComponent } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'

  defineOptions({ name: 'GenerativeViewHeld', inheritAttrs: false })

  export interface GenerativeViewHeldProps {
    /** Component name the tree gave, cut to 64 characters. */
    name: string
    /** The hosts the node's media loads from; `''` is a path on this site. */
    hosts: string[]
    /** The view's test id, prefix of the held block's id. */
    testId: string
  }

  const props = defineProps<GenerativeViewHeldProps>()

  const emit = defineEmits<{
    /** The reader chose to load the media from the hosts shown. */
    load: [event: MouseEvent]
  }>()

  const Alert = defineAsyncComponent(() => import('../../../feedback/alert/alert.vue'))

  const { t } = useTranslate({ generativeView: en.generativeView })

  const SHOWN = 3

  const isolate = (value: string) => `⁨${value}⁩`

  const hostList = computed(() => {
    const names = props.hosts.map((host) => host || t('generativeView.remoteThisSite'))
    const shown = names.slice(0, SHOWN).map(isolate).join(', ')
    return names.length > SHOWN ? `${shown} +${names.length - SHOWN}` : shown
  })

  const title = computed(() =>
    t('generativeView.remoteTitle', { component: isolate(props.name), hosts: hostList.value })
  )
</script>

<template>
  <Alert
    severity="info"
    size="small"
    role="status"
    icon="az az-shield"
    data-slot="generative-view-held"
    :data-testid="`${testId}__held`"
    :data-hosts="hosts.map((host) => host || 'self').join(' ')"
    :title="title"
    :label="t('generativeView.remoteIssue')"
    :action-label="t('generativeView.remoteLoad')"
    @action="(event: MouseEvent) => emit('load', event)"
  />
</template>
