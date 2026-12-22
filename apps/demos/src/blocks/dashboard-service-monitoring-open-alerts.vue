<script setup lang="ts">
  import Item from '@aziontech/ui/item'
  import ListState from '@aziontech/ui/list-state'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, onMounted, onScopeDispose, ref, useId, watch } from 'vue'

  import { SERVICE_MONITORING_COPY, type ServiceMonitoringCopy } from './dashboard-service-monitoring.service-monitoring-copy'
  import type { ServiceMonitoringAlert } from './dashboard-service-monitoring.vue'

  export interface OpenAlertsProps {
    /** The alerts still open. */
    alerts: ServiceMonitoringAlert[]
    /** The alerts are loading. */
    loading?: boolean
    /** Why the alerts could not load; the rail shows a quiet gray band. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ServiceMonitoringCopy>
  }

  const props = withDefaults(defineProps<OpenAlertsProps>(), {
    loading: false,
    error: '',
    labels: () => ({})
  })

  const copy = computed<ServiceMonitoringCopy>(() => ({
    ...SERVICE_MONITORING_COPY,
    ...props.labels
  }))

  const titleId = useId()
  const listEl = ref<HTMLElement | null>(null)
  const scrollable = ref(false)
  let observer: ResizeObserver | null = null

  const measure = () => {
    const el = listEl.value
    scrollable.value = !!el && el.scrollHeight > el.clientHeight + 1
  }

  const observe = () => {
    measure()
    observer?.disconnect()
    if (typeof ResizeObserver === 'undefined' || !listEl.value) return
    observer ??= new ResizeObserver(measure)
    observer.observe(listEl.value)
    if (listEl.value.firstElementChild) observer.observe(listEl.value.firstElementChild)
  }

  onMounted(observe)
  watch(() => [props.loading, props.error, props.alerts.length], observe, { flush: 'post' })
  onScopeDispose(() => observer?.disconnect())

  const relativeTime = useLocale().formatRelativeTime
  const ago = (value: string) => {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? value : relativeTime(date)
  }

  const ROOT_CLASS =
    'flex min-h-0 min-w-0 flex-col overflow-hidden rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) ' +
    'xl:w-(--container-sm) xl:shrink-0 xl:overflow-visible xl:rounded-none xl:border-0 xl:border-s xl:border-(--border-muted)'
</script>

<template>
  <aside
    :aria-labelledby="titleId"
    :class="ROOT_CLASS"
  >
    <div
      class="flex shrink-0 items-center justify-between gap-(--spacing-xs) border-b border-(--border-muted) px-(--spacing-md) bar-xl"
    >
      <h2
        :id="titleId"
        class="m-0 text-label-lg text-(--text-default)"
      >
        {{ copy.openAlerts }}
      </h2>
      <Tag
        v-if="!loading && alerts.length"
        :label="String(alerts.length)"
        severity="neutral"
        size="small"
      />
    </div>
    <div
      ref="listEl"
      class="min-h-0 flex-1 p-(--spacing-md) focus-ring-inset xl:overflow-y-auto"
      :tabindex="scrollable ? 0 : undefined"
      data-testid="open-alerts__list"
    >
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <Item.Group
        v-else-if="!loading && alerts.length"
        :aria-label="copy.openAlerts"
      >
        <Item
          v-for="alert in alerts"
          :key="alert.id"
          :href="`/alerts/${alert.id}`"
          size="small"
        >
          <Item.Content>
            <Item.Title>{{ alert.title }}</Item.Title>
            <Item.Description>{{ alert.service }}</Item.Description>
            <Item.Description>{{ copy.openedAgo(ago(alert.openedAt)) }}</Item.Description>
          </Item.Content>
          <Item.Actions>
            <Tag
              :label="alert.level"
              :severity="alert.severity"
              size="small"
            />
          </Item.Actions>
        </Item>
      </Item.Group>
      <ListState
        v-else
        size="medium"
        :heading-level="3"
        :loading="loading"
        :count="alerts.length"
        empty-icon="az az-circle-check"
        :empty-title="copy.noOpenAlertsTitle"
        :empty-description="copy.noOpenAlertsDescription"
      >
        <template #loading>
          <div class="flex flex-col gap-(--spacing-lg)">
            <Skeleton
              v-for="row in 4"
              :key="row"
              width="100%"
              height="3rem"
            />
          </div>
        </template>
      </ListState>
    </div>
  </aside>
</template>
