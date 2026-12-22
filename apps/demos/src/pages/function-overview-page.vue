<script setup lang="ts">
  import StatTile from '@aziontech/ui/stat-tile'
  import StatTileGroup from '@aziontech/ui/stat-tile-group'
  import Subheader from '@aziontech/ui/subheader'
  import { toast } from '@aziontech/ui/toast'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { copyText } from '@aziontech/ui/utils/clipboard'
  import { computed } from 'vue'
  import { useRouter } from 'vue-router'

  import FunctionSummaryCard from '../components/function-summary-card.vue'
  import { useFunctionPage } from '../lib/function-page'
  import { functionPath } from '../lib/functions'

  const router = useRouter()
  const { record } = useFunctionPage()
  const { formatNumber } = useLocale()

  const base = computed(() => functionPath(record.value.name))
  const errorRate = computed(() =>
    record.value.invocations ? (record.value.errors / record.value.invocations) * 100 : 0
  )
  const argumentCount = computed(() => Object.keys(record.value.defaultArgs).length)

  const onAction = async (_event: Event, value: unknown) => {
    if (value === 'invocations') void router.push(`${base.value}/invocations`)
    if (value === 'source') void router.push(`${base.value}/source`)
    if (value === 'get-started') void router.push(`${base.value}/get-started`)
    if (value !== 'copy-id') return
    if (await copyText(record.value.id)) toast.success('Function ID copied.', { closable: true })
    else toast.error('The function ID could not be copied.', { closable: true })
  }
</script>

<template>
  <div class="layout-column layout-boundary flex min-w-0 flex-col">
    <section
      class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
    >
      <FunctionSummaryCard
        :record="record"
        @action="onAction"
      >
        <p
          class="min-w-0 flex-1 basis-(--container-2xs) text-pretty text-body-sm text-(--text-muted)"
        >
          <template v-if="!record.active">
            {{ record.name }} is inactive: it keeps its code and runs nowhere.
          </template>
          <template v-else-if="record.instances">
            {{ record.name }} runs in {{ formatNumber(record.instances) }}
            {{ record.instances === 1 ? 'instance' : 'instances' }}.
          </template>
          <template v-else>
            No application or firewall runs {{ record.name }} yet. Add it as a function instance to
            start running it.
          </template>
          {{
            argumentCount
              ? `Each instance starts with ${argumentCount} default ${argumentCount === 1 ? 'argument' : 'arguments'}.`
              : 'It takes no default arguments.'
          }}
        </p>
      </FunctionSummaryCard>

      <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
        <Subheader
          title="Last 24 hours"
          size="small"
        />
        <StatTileGroup aria-label="Last 24 hours">
          <StatTile
            label="Invocations"
            :value="record.invocations"
          />
          <StatTile
            label="Errors"
            :value="record.errors"
          />
          <StatTile
            label="Error rate"
            :value="errorRate"
            :format-value="(value: number) => formatNumber(value, { maximumFractionDigits: 2 })"
            unit="%"
          />
          <StatTile
            label="Median duration"
            :value="record.medianDuration"
            unit="ms"
          />
        </StatTileGroup>
      </section>
    </section>
  </div>
</template>
