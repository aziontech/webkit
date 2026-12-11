<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Link from '@aziontech/ui/link'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './resource-detail.resource-copy'
  import { application as sampleApplication, applicationFacts } from './resource-detail.sample'
  import SummarySubjectBand from './resource-detail-summary-subject-band.vue'

  /** The application the page shows. */
  export interface ApplicationOverviewApplication {
    /** The application name, the page heading. */
    name: string
    /** The host it answers on. */
    host: string
    /** The id of the deployment serving it in Production. */
    deployment: string
    /** The active version. */
    version: string
  }

  export interface ApplicationOverviewProps {
    /** The application to show. Left out, the sample renders. */
    application?: ApplicationOverviewApplication
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ApplicationOverviewProps>(), {
    application: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'open-version': [event: MouseEvent]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const current = computed(() => props.application ?? sampleApplication)
  const facts = computed(() =>
    applicationFacts.map((fact) => (fact.code ? { ...fact, value: current.value.version } : fact))
  )

  const menu = computed(() => [
    [{ value: 'copy-url', label: copy.value.copyUrl, icon: 'az az-copy' }],
    [{ value: 'settings', label: copy.value.settings, icon: 'az az-settings' }]
  ])

  const relativeTime = useLocale().formatRelativeTime
  const ago = (value: Date | string) => (value ? relativeTime(new Date(value)) : '')
</script>

<template>
  <section
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
  >
    <Card :padded="false">
      <template #default>
        <SummarySubjectBand
          icon="az az-box"
          :label="current.host"
          :href="`https://${current.host}`"
          :visit="`https://${current.host}`"
          :actions-label="copy.applicationActions"
          :menu="menu"
          :labels="labels"
          :show-menu-icons="false"
          :container="false"
        />

        <dl
          class="m-0 grid grid-cols-1 gap-(--spacing-sm) border-t border-(--border-muted) p-(--spacing-md) sm:grid-cols-3 lg:grid-cols-6"
        >
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs) lg:col-span-2">
            <dt class="text-label-sm text-(--text-muted)">{{ copy.deployment }}</dt>
            <dd class="m-0 flex min-h-7 min-w-0 items-center gap-(--spacing-xs)">
              <Link
                :label="current.deployment"
                :href="`/deployments/${current.deployment}`"
                size="small"
              />
              <Tag
                :label="copy.production"
                severity="neutral"
                size="small"
                class="shrink-0"
              />
            </dd>
          </div>
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs) lg:col-span-2">
            <dt class="text-label-sm text-(--text-muted)">{{ copy.status }}</dt>
            <dd class="m-0 flex min-h-7 items-center">
              <StatusIndicator
                severity="success"
                :label="copy.ready"
              />
            </dd>
          </div>
          <div
            v-for="fact in facts"
            :key="fact.label"
            class="flex min-w-0 flex-col gap-(--spacing-2xs) lg:col-span-2"
          >
            <dt class="text-label-sm text-(--text-muted)">{{ fact.label }}</dt>
            <dd class="m-0 flex min-h-7 min-w-0 items-center gap-(--spacing-xs)">
              <Avatar
                v-if="fact.author"
                :label="fact.author"
                size="small"
              />
              <span
                class="truncate text-body-sm text-(--text-default) data-[code]:text-body-code-sm"
                :data-code="fact.code || null"
                >{{
                  fact.createdAt ? copy.byline(ago(fact.createdAt), fact.author ?? '') : fact.value
                }}</span
              >
            </dd>
          </div>
        </dl>

        <div
          class="flex flex-wrap items-center justify-between gap-(--spacing-sm) border-t border-(--border-muted) bg-(--bg-canvas) px-(--spacing-md) py-(--spacing-sm)"
        >
          <p class="m-0 text-body-sm text-(--text-muted)">
            {{ copy.openVersionHint }}
          </p>
          <Button
            :label="copy.openActiveVersion"
            variant="outline"
            size="small"
            @click="(event: MouseEvent) => emit('open-version', event)"
          />
        </div>
      </template>
    </Card>
  </section>
</template>
