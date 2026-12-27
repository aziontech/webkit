<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PageHeader from '@aziontech/ui/page-header'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { computed } from 'vue'

  import { CHAT_DRAWER_COPY, type ChatDrawerCopy } from './ai-chat-drawer.chat-drawer-copy'
  import type { AiChatDrawerWorkload } from './ai-chat-drawer.chat-drawer-workload'

  const props = withDefaults(
    defineProps<{
      open: boolean
      /** The workload the page shows behind the drawer; left out, the page says it was not found. */
      workload?: AiChatDrawerWorkload
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ChatDrawerCopy>
    }>(),
    { workload: undefined, labels: () => ({}) }
  )

  const emit = defineEmits<{ open: [] }>()

  const copy = computed<ChatDrawerCopy>(() => ({ ...CHAT_DRAWER_COPY, ...props.labels }))
</script>

<template>
  <div class="layout-column layout-boundary flex min-w-0 flex-col">
    <div class="layout-section-start flex flex-col gap-(--layout-section-gap)">
      <PageHeader
        :title="workload?.name ?? copy.workloadMissing"
        :description="workload?.description ?? copy.workloadMissingDescription"
      >
        <template #actions>
          <Button
            :label="copy.agent"
            variant="outline"
            size="medium"
            icon="az az-ask-azion"
            :aria-expanded="open ? 'true' : 'false'"
            @click="emit('open')"
          />
        </template>
      </PageHeader>
      <Card v-if="workload">
        <template #default>
          <KeyValueList
            :columns="3"
            :aria-label="copy.workloadDetails"
          >
            <KeyValueList.Item :label="copy.status">
              <StatusIndicator
                :severity="workload.severity"
                :label="workload.status"
              />
            </KeyValueList.Item>
            <KeyValueList.Item :label="copy.domains">{{ workload.domains }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.origin">{{ workload.origin }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.cacheHitRatio">{{
              workload.cacheHitRatio
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.lastDeployment">{{
              workload.lastDeployment
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.region">{{ workload.region }}</KeyValueList.Item>
          </KeyValueList>
        </template>
      </Card>
    </div>
  </div>
</template>
