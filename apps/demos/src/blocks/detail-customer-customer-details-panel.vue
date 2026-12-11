<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Link from '@aziontech/ui/link'
  import Rating from '@aziontech/ui/rating'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

  import { CUSTOMER_COPY, type CustomerCopy } from './detail-customer.customer-copy'
  import type { DetailCustomerCustomer, DetailCustomerSatisfaction } from './detail-customer.vue'

  export interface CustomerDetailsPanelProps {
    /** The customer; undefined while loading. */
    customer?: DetailCustomerCustomer
    /** Their satisfaction surveys; undefined while loading. */
    satisfaction?: DetailCustomerSatisfaction
    /** A fixed reference time for the local time; left out, the real clock reads after mount. */
    now?: string | number | Date
    /** Skeletons stand in for the values. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CustomerCopy>
  }

  const props = withDefaults(defineProps<CustomerDetailsPanelProps>(), {
    customer: undefined,
    satisfaction: undefined,
    now: undefined,
    loading: false,
    labels: () => ({})
  })

  const copy = computed<CustomerCopy>(() => ({ ...CUSTOMER_COPY, ...props.labels }))

  const { formatDate, formatNumber } = useLocale()

  const tick = ref<number | undefined>(undefined)
  let timer: ReturnType<typeof setInterval> | undefined
  const mounted = ref(false)
  onMounted(() => {
    mounted.value = true
    tick.value = Date.now()
    timer = setInterval(() => (tick.value = Date.now()), 60_000)
  })
  onBeforeUnmount(() => clearInterval(timer))

  const localTime = computed(() => {
    const at = props.now ?? tick.value
    if (at === undefined || !props.customer) return ''
    return formatDate(at, { timeStyle: 'short', timeZone: props.customer.timeZone })
  })
  const since = computed(() =>
    props.customer
      ? formatDate(props.customer.customerSince, {
          dateStyle: 'long',
          timeZone: props.now === undefined && mounted.value ? undefined : 'UTC'
        })
      : ''
  )
  const score = computed(() =>
    formatNumber(props.satisfaction?.average ?? 0, { maximumFractionDigits: 1 })
  )
  const surveys = computed(() => {
    const count = props.satisfaction?.surveys ?? 0
    return copy.value.surveysCount(count, formatNumber(count))
  })
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Card :title="copy.detailsTitle">
      <KeyValueList
        :loading="loading"
        :aria-label="copy.detailsLabel"
      >
        <KeyValueList.Item :label="copy.email">
          <template v-if="customer">
            <bdi class="min-w-0 truncate">{{ customer.email }}</bdi>
            <CopyButton
              :value="customer.email"
              :aria-label="copy.copyEmail"
              size="small"
            />
          </template>
        </KeyValueList.Item>
        <KeyValueList.Item :label="copy.phone">
          <template v-if="customer?.phone">
            <bdi dir="ltr">{{ customer.phone }}</bdi>
            <CopyButton
              :value="customer.phone"
              :aria-label="copy.copyPhone"
              size="small"
            />
          </template>
        </KeyValueList.Item>
        <KeyValueList.Item :label="copy.localTime">
          <template v-if="customer">
            <bdi v-if="localTime">{{ localTime }}</bdi>
            <span class="text-(--text-muted)"
              ><bdi dir="ltr">{{ customer.timeZone }}</bdi></span
            >
          </template>
        </KeyValueList.Item>
        <KeyValueList.Item :label="copy.language">
          <template v-if="customer">{{ customer.language }}</template>
        </KeyValueList.Item>
        <KeyValueList.Item :label="copy.organization">
          <template v-if="customer">
            <Link
              v-if="customer.organizationHref"
              :href="customer.organizationHref"
              inline
            >
              <bdi>{{ customer.organization }}</bdi>
            </Link>
            <bdi v-else>{{ customer.organization }}</bdi>
          </template>
        </KeyValueList.Item>
        <KeyValueList.Item :label="copy.tags">
          <ul
            v-if="customer?.tags.length"
            class="flex min-w-0 flex-wrap gap-(--spacing-2xs)"
            :aria-label="copy.tags"
          >
            <li
              v-for="tag in customer.tags"
              :key="tag"
            >
              <Tag
                :label="tag"
                severity="neutral"
                size="small"
              />
            </li>
          </ul>
        </KeyValueList.Item>
        <KeyValueList.Item :label="copy.customerSince">
          <template v-if="customer">{{ since }}</template>
        </KeyValueList.Item>
      </KeyValueList>
    </Card>

    <Card :title="copy.satisfactionTitle">
      <Skeleton
        v-if="loading"
        width="12rem"
        height="1.25rem"
      />
      <div
        v-else-if="satisfaction && satisfaction.surveys > 0"
        class="flex flex-wrap items-center gap-(--spacing-xs)"
      >
        <Rating
          :model-value="satisfaction.average"
          readonly
          size="small"
        />
        <p class="text-body-sm text-(--text-muted)">{{ copy.ratingSummary(score, surveys) }}</p>
      </div>
      <p
        v-else
        class="text-body-sm text-(--text-muted)"
      >
        {{ copy.noRatings }}
      </p>
    </Card>
  </div>
</template>
