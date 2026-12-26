<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Item from '@aziontech/ui/item'
  import ListState from '@aziontech/ui/list-state'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { HEALTH_SCORE_COPY, type HealthScoreCopy } from './dashboard-health-score.health-score-copy'
  import type { HealthScoreIncident } from './dashboard-health-score.vue'

  export interface OpenIncidentsCardProps {
    /** The incidents still open. */
    incidents: HealthScoreIncident[]
    /** The period is loading. */
    loading: boolean
    /** Why the period could not load. */
    error: string
    /** The period in words, for the empty state. */
    phrase: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HealthScoreCopy>
  }

  const props = withDefaults(defineProps<OpenIncidentsCardProps>(), {
    labels: () => ({})
  })

  const copy = computed<HealthScoreCopy>(() => ({ ...HEALTH_SCORE_COPY, ...props.labels }))
</script>

<template>
  <Card
    :title="copy.openIncidents"
    :padded="error !== ''"
  >
    <template #default>
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <Item.List
        key="item.list-2"
        v-else-if="!loading && incidents.length"
      >
        <Item
          v-for="incident in incidents"
          :key="incident.id"
          :href="incident.href"
          size="small"
        >
          <Item.Media type="icon">
            <i
              :class="incident.icon"
              aria-hidden="true"
            />
          </Item.Media>
          <Item.Content>
            <Item.Title>{{ incident.name }}: {{ incident.cause }}</Item.Title>
            <Item.Description>
              {{ incident.scope }}, {{ copy.incidentImpact(incident.devices, incident.share) }}.
              {{ copy.opened }}
              <time :datetime="incident.opened"><bdi>{{ incident.openedLabel }}</bdi></time>
            </Item.Description>
          </Item.Content>
          <Item.Actions>
            <Tag
              :label="incident.band.label"
              :severity="incident.band.severity"
              size="small"
            />
          </Item.Actions>
        </Item>
      </Item.List>
      <ListState
        v-else
        size="medium"
        :loading="loading"
        :count="incidents.length"
        :empty-title="copy.noOpenIncidents(phrase)"
      >
        <template #loading>
          <Item.List
            key="item.list-1"
            aria-busy="true"
          >
            <Item
              v-for="index in 3"
              :key="index"
              size="small"
              role="listitem"
            >
              <Item.Media>
                <Skeleton
                  variant="rectangle"
                  width="2rem"
                  height="2rem"
                />
              </Item.Media>
              <Item.Content>
                <div class="flex flex-col gap-(--spacing-xs)">
                  <Skeleton
                    width="30%"
                    height="1rem"
                  />
                  <Skeleton
                    width="55%"
                    height="0.75rem"
                  />
                </div>
              </Item.Content>
            </Item>
          </Item.List>
        </template>
        <template #empty>
          <div class="p-(--spacing-md)">
            <EmptyState
              role="none"
              :heading-level="3"
              size="small"
              icon="az az-circle-check"
              :title="copy.noOpenIncidents(phrase)"
              :description="copy.noOpenIncidentsDescription"
            />
          </div>
        </template>
      </ListState>
    </template>
  </Card>
</template>
