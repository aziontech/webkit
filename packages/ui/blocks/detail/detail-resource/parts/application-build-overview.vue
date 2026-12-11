<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import Link from '@aziontech/ui/link'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { hintSegments, RESOURCE_COPY, type ResourceCopy } from '../resource-copy'
  import { buildApplication as APP } from '../sample'
  import SummaryStateBand from './summary-state-band.vue'
  import SummarySubjectBand from './summary-subject-band.vue'

  export interface ApplicationBuildOverviewProps {
    /** The production branch, named in the facts and the state band. */
    branch: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ApplicationBuildOverviewProps>(), { labels: () => ({}) })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const relativeTime = useLocale().formatRelativeTime
  const ago = (value: Date | string) => (value ? relativeTime(new Date(value)) : '')

  const menu = computed(() => [
    [{ value: 'copy-url', label: copy.value.copyUrl, icon: 'az az-copy' }],
    [{ value: 'settings', label: copy.value.settings, icon: 'az az-settings' }]
  ])

  const CREATED_AT = '2026-11-10T09:00:00Z'
  const AUTHOR = 'Priya Patel'
  const FRAMEWORK = 'Vue'
</script>

<template>
  <section
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
  >
    <Card :padded="false">
      <template #default>
        <SummarySubjectBand
          icon="az az-globe"
          :label="APP.host"
          :href="`https://${APP.host}`"
          :visit="`https://${APP.host}`"
          :actions-label="copy.applicationActions"
          :menu="menu"
          :labels="labels"
        />

        <div
          class="grid grid-cols-1 gap-(--spacing-sm) border-t border-(--border-muted) px-(--spacing-md) py-(--spacing-md) sm:grid-cols-3 lg:grid-cols-6"
        >
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs) lg:col-span-2">
            <span class="text-label-sm text-(--text-muted)">{{ copy.deployment }}</span>
            <div class="flex min-h-7 min-w-0 items-center gap-(--spacing-xs)">
              <Link
                :label="APP.deployment"
                :href="`/deployments/${APP.deployment}`"
                size="small"
              />
              <Tag
                :label="copy.production"
                severity="neutral"
                size="small"
                class="shrink-0"
              />
            </div>
          </div>
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs) lg:col-span-2">
            <span class="text-label-sm text-(--text-muted)">{{ copy.domains }}</span>
            <div class="flex min-h-7 min-w-0 items-center">
              <span class="truncate text-body-sm text-(--text-default)">{{ APP.host }}</span>
            </div>
          </div>
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs) lg:col-span-2">
            <span class="text-label-sm text-(--text-muted)">{{ copy.status }}</span>
            <div class="flex min-h-7 min-w-0 items-center">
              <StatusIndicator
                severity="success"
                :label="copy.ready"
              />
            </div>
          </div>
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs) lg:col-span-2">
            <span class="text-label-sm text-(--text-muted)">{{ copy.created }}</span>
            <div class="flex min-h-7 min-w-0 items-center gap-(--spacing-xs)">
              <span class="truncate text-body-sm text-(--text-default)">{{
                copy.byline(ago(CREATED_AT), AUTHOR)
              }}</span>
              <Avatar
                :alt="AUTHOR"
                :label="AUTHOR"
                size="small"
                variant="square"
                class="shrink-0"
              />
            </div>
          </div>
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs) lg:col-span-2">
            <span class="text-label-sm text-(--text-muted)">{{ copy.source }}</span>
            <div class="flex min-h-7 min-w-0 items-center gap-(--spacing-sm)">
              <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                <i
                  class="az az-github shrink-0 text-(--text-muted)"
                  aria-hidden="true"
                />
                <span class="truncate text-body-sm text-(--text-default)">{{
                  APP.repository
                }}</span>
              </span>
              <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
                <i
                  class="az az-git-branch shrink-0 text-(--text-muted)"
                  aria-hidden="true"
                />
                <span class="truncate text-body-sm text-(--text-default)">{{ branch }}</span>
              </span>
            </div>
          </div>
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs) lg:col-span-2">
            <span class="text-label-sm text-(--text-muted)">{{ copy.framework }}</span>
            <div class="flex min-h-7 min-w-0 items-center gap-(--spacing-xs)">
              <i
                class="az-color az-vue shrink-0 text-body-lg"
                aria-hidden="true"
              />
              <span class="truncate text-body-sm text-(--text-default)">{{ FRAMEWORK }}</span>
            </div>
          </div>
        </div>

        <SummaryStateBand
          docs="https://example.com/docs/cli"
          :labels="labels"
        >
          <p
            class="min-w-0 flex-1 basis-(--container-2xs) text-pretty text-body-sm text-(--text-muted)"
          >
            <template
              v-for="(segment, index) in hintSegments(copy.buildHint)"
              :key="index"
            >
              <span
                v-if="segment.slot === 'drop'"
                class="hidden pointer-fine:inline"
                >{{ copy.buildHintDrop }}</span
              >
              <code
                v-else-if="segment.slot === 'command'"
                class="text-body-code-sm text-(--text-default)"
                >platform deploy</code
              >
              <code
                v-else-if="segment.slot === 'branch'"
                class="text-body-code-sm text-(--text-default)"
                >{{ branch }}</code
              >
              <template v-else>{{ segment.text }}</template>
            </template>
          </p>
        </SummaryStateBand>
      </template>
    </Card>
  </section>
</template>
