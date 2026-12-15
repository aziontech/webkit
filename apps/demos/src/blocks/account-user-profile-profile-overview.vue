<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ContributionGraph from '@aziontech/ui/contribution-graph'
  import EmptyState from '@aziontech/ui/empty-state'
  import Select from '@aziontech/ui/select'
  import Skeleton from '@aziontech/ui/skeleton'
  import StatTile from '@aziontech/ui/stat-tile'
  import StatTileGroup from '@aziontech/ui/stat-tile-group'
  import Tag from '@aziontech/ui/tag'
  import Timeline from '@aziontech/ui/timeline'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, nextTick, ref, watch } from 'vue'

  import { USER_PROFILE_COPY, type UserProfileCopy } from './account-user-profile.user-profile-copy'
  import {
    categoryOptions,
    filterHistory,
    type UserProfileContributionCategory,
    type UserProfileYearActivity
  } from './account-user-profile.user-profile-model'

  export interface ProfileOverviewProps {
    /** Every year of activity, newest first. */
    years: UserProfileYearActivity[]
    /** The activity is loading. */
    loading: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UserProfileCopy>
  }

  const props = withDefaults(defineProps<ProfileOverviewProps>(), { labels: () => ({}) })

  const selectedYear = defineModel<number>('selectedYear', { required: true })

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))

  const category = ref<'all' | UserProfileContributionCategory>('all')
  const selectedDate = ref<string | null>(null)

  const activeYear = computed<UserProfileYearActivity | null>(
    () => props.years.find((entry) => entry.year === selectedYear.value) ?? props.years[0] ?? null
  )
  const yearOptions = computed(() =>
    props.years.map((entry) => ({ label: String(entry.year), value: String(entry.year) }))
  )
  const shownYear = computed(() => activeYear.value?.year ?? selectedYear.value)
  const yearValue = computed({
    get: () => String(shownYear.value),
    set: (value: string) => {
      selectedYear.value = Number(value)
    }
  })

  const graphItems = computed(() => {
    const items = activeYear.value?.items ?? []
    return category.value === 'all'
      ? items
      : items.filter((item) => item.category === category.value)
  })

  const history = computed(() =>
    filterHistory(activeYear.value?.months ?? [], category.value, selectedDate.value)
  )
  const filtered = computed(() => selectedDate.value !== null || category.value !== 'all')

  const { formatDate } = useLocale()
  const formatDay = (iso: string) => formatDate(iso, { dateStyle: 'medium', timeZone: 'UTC' })

  watch(selectedYear, () => {
    selectedDate.value = null
  })

  const graphEl = ref<HTMLElement | null>(null)

  async function showAllDays() {
    selectedDate.value = null
    await nextTick()
    graphEl.value?.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]')?.focus()
  }

  const emptyTitle = computed(() => {
    if (!filtered.value) return copy.value.historyEmptyTitle
    if (selectedDate.value && category.value === 'all')
      return copy.value.historyNothingOn(formatDay(selectedDate.value))
    return copy.value.historyNoMatchTitle
  })

  function resetFilters() {
    selectedDate.value = null
    category.value = 'all'
  }
</script>

<template>
  <div class="flex flex-col gap-(--layout-section-gap)">
    <div class="flex flex-col gap-(--layout-group-gap)">
      <div
        v-if="years.length > 1"
        class="flex"
      >
        <ToggleGroup
          v-if="years.length <= 5"
          v-model="yearValue"
          :options="yearOptions"
          size="medium"
          :aria-label="copy.contributionYear"
        />
        <Select
          :options="yearOptions"
          v-else
          v-model="yearValue"
          variant="ghost"
          size="medium"
        >
          <Select.Trigger :aria-label="copy.contributionYear" />
          <Select.Content />
        </Select>
      </div>
      <div
        v-else-if="loading"
        class="flex"
        data-slot="year-loading"
      >
        <Skeleton
          width="12rem"
          height="1.75rem"
        />
      </div>
      <div
        class="grid grid-cols-2 gap-(--layout-group-gap) md:hidden"
        role="group"
        :aria-label="copy.metricsLabel"
        data-slot="metrics-compact"
      >
        <StatTile
          :label="copy.contributions"
          :value="activeYear?.totalContributions ?? 0"
          :delta="activeYear?.contributionsDelta || null"
          :delta-label="copy.contributionsDelta"
          :loading="loading"
        />
        <StatTile
          :label="copy.deployments"
          :value="activeYear?.deployments ?? 0"
          :loading="loading"
        />
        <StatTile
          :label="copy.agentTasks"
          :value="activeYear?.copilotTasks ?? 0"
          :loading="loading"
        />
        <StatTile
          :label="copy.longestStreak"
          :value="activeYear?.longestStreakDays ?? 0"
          :unit="copy.days"
          :loading="loading"
        />
        <StatTile
          class="col-span-2"
          :label="copy.currentStreak"
          :value="activeYear?.currentStreakDays ?? 0"
          :unit="copy.days"
          :loading="loading"
        />
      </div>
      <div class="max-md:hidden">
        <StatTileGroup :aria-label="copy.metricsLabel">
          <StatTile
            :label="copy.contributions"
            :value="activeYear?.totalContributions ?? 0"
            :delta="activeYear?.contributionsDelta || null"
            :delta-label="copy.contributionsDelta"
            :loading="loading"
          />
          <StatTile
            :label="copy.deployments"
            :value="activeYear?.deployments ?? 0"
            :loading="loading"
          />
          <StatTile
            :label="copy.agentTasks"
            :value="activeYear?.copilotTasks ?? 0"
            :loading="loading"
          />
          <StatTile
            :label="copy.longestStreak"
            :value="activeYear?.longestStreakDays ?? 0"
            :unit="copy.days"
            :loading="loading"
          />
          <div class="grid @md/stat-tile-group:@max-3xl/stat-tile-group:col-span-2">
            <StatTile
              :label="copy.currentStreak"
              :value="activeYear?.currentStreakDays ?? 0"
              :unit="copy.days"
              :loading="loading"
            />
          </div>
        </StatTileGroup>
      </div>
    </div>

    <Card>
      <div class="flex flex-col gap-(--spacing-md)">
        <div class="flex flex-wrap items-start justify-between gap-(--spacing-sm)">
          <div class="flex flex-col gap-(--spacing-2xs)">
            <h2 class="text-heading-xs text-(--text-default)">
              {{ copy.contributionsIn(shownYear) }}
            </h2>
            <p class="text-body-sm text-(--text-muted)">
              {{ copy.contributionsDescription }}
            </p>
          </div>
          <ToggleGroup
            v-model="category"
            :options="categoryOptions(copy)"
            size="medium"
            :aria-label="copy.contributionCategory"
          />
        </div>

        <div
          ref="graphEl"
          class="min-w-0"
        >
          <ContributionGraph
            v-model:selected-date="selectedDate"
            :items="graphItems"
            :year="shownYear"
            :loading="loading"
            :aria-label="copy.contributionsIn(shownYear)"
          />
        </div>
      </div>
    </Card>

    <Card>
      <div class="flex flex-col gap-(--spacing-md)">
        <div class="flex flex-wrap items-center gap-(--spacing-xs)">
          <h2 class="text-heading-xs text-(--text-default)">{{ copy.historyTitle }}</h2>
          <Tag
            v-if="selectedDate"
            :label="formatDay(selectedDate)"
          />
          <Button
            v-if="selectedDate"
            type="button"
            :label="copy.showAllDays"
            variant="ghost"
            size="small"
            @click="showAllDays"
          />
        </div>

        <EmptyState
          :heading-level="3"
          v-if="!loading && history.length === 0"
          :title="emptyTitle"
          :description="filtered ? copy.historyNoMatchDescription : copy.historyEmptyDescription"
          icon="az az-history"
          size="small"
        >
          <template
            v-if="filtered"
            #actions
          >
            <Button
              type="button"
              :label="copy.resetFilters"
              variant="outline"
              size="small"
              @click="resetFilters"
            />
          </template>
        </EmptyState>
        <Timeline
          v-else
          :loading="loading"
          :loading-count="5"
          time-format="utc"
          :aria-label="copy.historyTitle"
          :heading-level="3"
        >
          <Timeline.Group
            v-for="month in history"
            :key="month.label"
            :label="month.label"
          >
            <Timeline.Item
              v-for="entry in month.entries"
              :key="entry.id"
              :title="entry.title"
              :description="entry.description"
              :icon="entry.icon"
              :time="entry.time"
            />
          </Timeline.Group>
        </Timeline>
      </div>
    </Card>
  </div>
</template>
