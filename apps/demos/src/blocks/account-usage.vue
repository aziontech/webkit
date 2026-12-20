<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { sampleLimits, samplePlan } from './account-usage.sample'
  import { USAGE_COPY, type UsageCopy } from './account-usage.usage-copy'
  import UsageBands from './account-usage-usage-bands.vue'

  /** Copy that replaces the English defaults, key by key. */
  export type AccountUsageLabels = Partial<UsageCopy>

  /** One amount the plan includes each month, with this cycle's usage. */
  export interface UsageLimit {
    /** Stable key. */
    id: string
    /** The product family the limit belongs to; limits of one family share a band. */
    group?: string
    /** What is metered. */
    label: string
    /** How much the account used this cycle. */
    used: number
    /** How much the plan includes. */
    included: number
    /** The unit of both amounts: `M` joins the number (`82M`), any other follows it (`88 GB`). */
    unit: string
    /** What usage past the limit costs, as a sentence. */
    overage?: string
  }

  export interface AccountUsageProps {
    /** What the plan includes and this cycle's usage; `[]` shows the empty state. Left out, the sample renders. */
    limits?: UsageLimit[]
    /** The plan the limits belong to; `null` when the account has no subscription. Left out, the sample plan renders. */
    plan?: string | null
    /** The first load is in flight. */
    loading?: boolean
    /** Why the usage failed to load; shown in a danger Alert with Try again. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: AccountUsageLabels
  }

  const props = withDefaults(defineProps<AccountUsageProps>(), {
    limits: undefined,
    plan: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    'change-plan': [event: MouseEvent]
    retry: [event: MouseEvent]
  }>()

  const copy = computed<UsageCopy>(() => ({ ...USAGE_COPY, ...props.labels }))
  const dataMode = computed(() => props.limits !== undefined || props.plan !== undefined)
  const sampled = computed(() => !dataMode.value && !props.loading && !props.error)
  const limitSource = computed<UsageLimit[]>(
    () => props.limits ?? (sampled.value ? sampleLimits : [])
  )
  const planName = computed(() =>
    props.plan === undefined ? (dataMode.value ? null : samplePlan) : props.plan
  )
  const noSubscription = computed(() => !props.loading && !props.error && planName.value === null)
</script>

<template>
  <div
    class="layout-column-form layout-boundary flex flex-1 flex-col"
    data-block="account/account-usage"
  >
    <PageHeader
      :title="copy.title"
      :description="copy.description"
      size="small"
    >
      <template
        v-if="planName"
        #meta
      >
        <Tag
          :label="copy.planTag(planName)"
          severity="neutral"
          size="small"
          data-testid="account-usage__plan"
        />
      </template>
      <template
        v-if="!noSubscription"
        #actions
      >
        <Button
          :label="copy.changePlan"
          variant="outline"
          size="medium"
          :disabled="loading"
          @click="(event: MouseEvent) => emit('change-plan', event)"
        />
      </template>
    </PageHeader>
    <Transition
      mode="out-in"
      enter-active-class="animate-content-enter motion-reduce:animate-none"
    >
      <div
        v-if="loading"
        class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)"
        role="status"
        aria-busy="true"
        :aria-label="copy.loading"
      >
        <Card
          v-for="group in 3"
          :key="group"
        >
          <template #default>
            <div class="flex flex-col gap-(--spacing-md)">
              <Skeleton
                v-for="row in 2"
                :key="row"
                height="2.5rem"
              />
            </div>
          </template>
        </Card>
      </div>
      <div
        v-else-if="error"
        class="layout-section-start"
      >
        <Alert severity="danger">
          {{ error }}
          <template #actions>
            <Button
              type="button"
              :label="copy.retry"
              variant="secondary"
              size="small"
              @click="(event: MouseEvent) => emit('retry', event)"
            />
          </template>
        </Alert>
      </div>
      <div
        v-else-if="noSubscription"
        class="layout-section-start flex flex-1 flex-col"
      >
        <Card
          :padded="false"
          class="flex-1"
          data-testid="account-usage__no-subscription"
        >
          <EmptyState
            class="flex-1"
            size="medium"
            icon="az az-gauge"
            :title="copy.noPlanTitle"
            :description="copy.noPlanDescription"
          >
            <template #actions>
              <Button
                :label="copy.choosePlan"
                size="medium"
                @click="(event: MouseEvent) => emit('change-plan', event)"
              />
            </template>
          </EmptyState>
        </Card>
      </div>
      <div
        v-else-if="!limitSource.length"
        class="layout-section-start flex flex-1 flex-col"
      >
        <Card
          :padded="false"
          class="flex-1"
          data-testid="account-usage__empty"
        >
          <EmptyState
            class="flex-1"
            size="medium"
            icon="az az-gauge"
            :title="copy.emptyTitle"
            :description="copy.emptyDescription"
          />
        </Card>
      </div>
      <section
        v-else
        class="layout-section-start flex min-w-0 flex-col"
        :aria-label="copy.bandsAriaLabel"
        data-testid="account-usage__bands"
      >
        <UsageBands
          :limits="limitSource"
          :plan="planName ?? ''"
          :labels="labels"
        />
      </section>
    </Transition>
  </div>
</template>
