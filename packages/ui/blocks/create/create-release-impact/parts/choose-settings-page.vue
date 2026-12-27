<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import ListState from '@aziontech/ui/list-state'
  import OverflowCount from '@aziontech/ui/overflow-count'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import Skeleton from '@aziontech/ui/skeleton'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tag from '@aziontech/ui/tag'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, onMounted, ref, watch } from 'vue'

  import { RELEASE_IMPACT_COPY, type ReleaseImpactCopy } from '../lib/release-impact-copy'
  import type { ReleaseImpactDeploymentSetting, ReleaseImpactSettingsGroup } from '../types'

  export interface ChooseSettingsPageProps {
    /** The Deployment Settings to pick from, grouped. Left out or empty, the step says there is none yet. */
    groups?: ReleaseImpactSettingsGroup[]
    /** The ids selected when the step opens. */
    defaultSelected?: string[]
    /** Where Cancel goes: the resource the release started from. Left out, Cancel is a button that only emits `cancel`. */
    cancelHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ReleaseImpactCopy>
  }

  const props = withDefaults(defineProps<ChooseSettingsPageProps>(), {
    groups: () => [],
    defaultSelected: () => [],
    cancelHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Continue was pressed; carries the ids of the selected Deployment Settings. */
    continue: [event: MouseEvent, settingIds: string[]]
    /** Cancel was pressed; the page goes back to where the release started. */
    cancel: [event: MouseEvent]
  }>()

  const copy = computed<ReleaseImpactCopy>(() => ({ ...RELEASE_IMPACT_COPY, ...props.labels }))

  const ENVIRONMENT_LIMIT = 3

  const search = ref('')
  const selected = ref<string[]>([...props.defaultSelected])

  const { announce, prepare } = useAnnouncer()
  onMounted(prepare)
  watch(
    () => selected.value.length,
    (count) => announce(copy.value.selectedCount(count))
  )

  const total = computed(() => props.groups.reduce((sum, group) => sum + group.items.length, 0))

  const visibleGroups = computed(() => {
    const query = search.value.trim().toLowerCase()
    return props.groups
      .map((group) => ({
        ...group,
        items: group.items.filter((entry) => entry.name.toLowerCase().includes(query))
      }))
      .filter((group) => group.items.length)
  })

  const selectableIds = computed(() =>
    visibleGroups.value
      .filter((group) => group.selectable)
      .flatMap((group) => group.items.map((entry) => entry.id))
  )

  const allSelected = computed(
    () =>
      selectableIds.value.length > 0 &&
      selectableIds.value.every((id) => selected.value.includes(id))
  )

  const selectAll = () => {
    selected.value = [...new Set([...selected.value, ...selectableIds.value])]
  }

  const extraEnvironments = (entry: ReleaseImpactDeploymentSetting) =>
    entry.environments.slice(ENVIRONMENT_LIMIT)

  const workloadsLine = (count: number) =>
    count ? copy.value.workloadsAffected(count) : copy.value.noWorkloads
</script>

<template>
  <div
    data-block="create/create-release-impact"
    class="flex min-h-dvh flex-col bg-(--bg-canvas)"
  >
    <main class="animate-page-enter motion-reduce:animate-none flex min-h-0 flex-1 flex-col">
      <div
        class="layout-column-focused layout-boundary flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)"
      >
        <PageHeader
          :title="copy.chooseTitle"
          :description="copy.chooseDescription"
          size="large"
        />

        <section
          aria-labelledby="release-impact-settings"
          class="flex min-w-0 flex-col gap-(--layout-group-gap)"
        >
          <h2
            id="release-impact-settings"
            class="sr-only"
          >
            {{ copy.settingsHeading }}
          </h2>

          <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-sm)">
            <Input
              v-model="search"
              size="large"
              :placeholder="copy.searchSettingsPlaceholder(total)"
              :aria-label="copy.searchSettings"
              class="min-w-0 grow basis-(--container-2xs)"
            >
              <template #leading>
                <i
                  class="az az-search"
                  aria-hidden="true"
                />
              </template>
            </Input>
            <div class="flex shrink-0 items-center gap-(--spacing-xs)">
              <span class="text-body-sm text-(--text-muted)">
                {{ copy.selectedCount(selected.length) }}
              </span>
              <Button
                :label="copy.selectAll"
                variant="ghost"
                size="small"
                :disabled="allSelected"
                @click="selectAll"
              />
              <Button
                :label="copy.clear"
                variant="ghost"
                size="small"
                :disabled="!selected.length"
                @click="selected = []"
              />
            </div>
          </div>

          <ListState
            v-if="!visibleGroups.length"
            size="medium"
            :count="visibleGroups.length"
            :filtered="search.trim() !== ''"
            :empty-title="copy.noSettings"
            :empty-description="copy.noSettingsDescription"
            :no-match="copy.noSettingsMatch"
            :no-match-description="copy.noMatchDescription(search)"
          >
            <template #no-match-actions>
              <Button
                :label="copy.clearSearch"
                variant="secondary"
                size="small"
                @click="search = ''"
              />
            </template>
          </ListState>

          <div
            v-else
            class="flex min-w-0 flex-col gap-(--spacing-lg)"
          >
            <div
              v-for="group in visibleGroups"
              :key="group.key"
              role="group"
              :aria-labelledby="`release-impact-group-${group.key}`"
              class="flex min-w-0 flex-col gap-(--spacing-xs)"
            >
              <h3
                :id="`release-impact-group-${group.key}`"
                class="text-label-sm text-(--text-muted)"
              >
                {{ group.label }}
              </h3>

              <template v-if="group.selectable">
                <div
                  v-for="entry in group.items"
                  :key="entry.id"
                  class="min-w-0"
                >
                  <Field.Label>
                    <Field orientation="horizontal">
                      <Checkbox
                        v-model="selected"
                        :value="entry.id"
                        name="release-deployment-settings"
                      />
                      <Field.Content>
                        <Field.Title>
                          <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                            <i
                              class="az az-sitemap shrink-0 text-(--text-muted)"
                              aria-hidden="true"
                            />
                            <span class="truncate">{{ entry.name }}</span>
                            <Tag
                              v-if="entry.shared || entry.managed"
                              :label="entry.shared ? copy.shared : copy.managed"
                              :severity="entry.shared ? 'warning' : 'neutral'"
                              size="small"
                              class="shrink-0"
                            />
                          </span>
                        </Field.Title>
                        <Field.Description>{{ entry.policy }}</Field.Description>
                        <span class="flex min-w-0 flex-wrap items-center gap-(--spacing-2xs)">
                          <Tag
                            v-for="name in entry.environments.slice(0, ENVIRONMENT_LIMIT)"
                            :key="name"
                            :label="name"
                            severity="neutral"
                            size="small"
                          />
                          <OverflowCount
                            v-if="extraEnvironments(entry).length"
                            :items="extraEnvironments(entry)"
                            :noun="{ one: copy.environmentOne, other: copy.environmentOther }"
                          />
                        </span>
                        <span
                          v-if="entry.workloads === null"
                          class="flex"
                        >
                          <span
                            class="flex"
                            aria-hidden="true"
                          >
                            <Skeleton
                              width="var(--size-32)"
                              height="var(--size-4)"
                            />
                          </span>
                          <span class="sr-only">{{ copy.loadingWorkloads }}</span>
                        </span>
                        <span
                          v-else
                          class="text-body-xs text-(--text-muted)"
                        >
                          {{ workloadsLine(entry.workloads) }}
                        </span>
                      </Field.Content>
                    </Field>
                  </Field.Label>
                </div>
              </template>

              <template v-else>
                <div
                  v-for="entry in group.items"
                  :key="entry.id"
                  class="flex min-w-0 flex-col items-start gap-(--spacing-xs) rounded-(--shape-control) border border-dashed border-(--border-default) p-(--spacing-sm)"
                >
                  <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                    <i
                      class="az az-circle-alert shrink-0 text-(--warning-mark)"
                      aria-hidden="true"
                    />
                    <span class="truncate text-label-md text-(--text-default)">
                      {{ entry.name }}
                    </span>
                    <StatusIndicator
                      :label="copy.inactive"
                      severity="neutral"
                      class="shrink-0"
                    />
                  </span>
                  <p class="text-body-sm text-(--text-muted)">{{ group.notice }}</p>
                  <Button
                    :label="group.action ?? ''"
                    :href="group.href ?? ''"
                    variant="ghost"
                    size="small"
                    icon="az az-external-link"
                  />
                </div>
              </template>
            </div>
          </div>
        </section>
      </div>

      <SaveBar
        variant="docked"
        column="focused"
      >
        <template #leading>
          <p
            id="release-impact-settings-hint"
            class="text-body-sm text-(--text-muted)"
          >
            {{ selected.length ? copy.continueHint : copy.selectHint }}
          </p>
        </template>
        <template #actions>
          <Button
            :label="copy.cancel"
            variant="outline"
            size="medium"
            :href="cancelHref"
            @click="(event: MouseEvent) => emit('cancel', event)"
          />
          <Button
            :label="copy.continue"
            variant="primary"
            size="medium"
            icon="az az-arrow-right"
            icon-position="trailing"
            :disabled="!selected.length"
            aria-describedby="release-impact-settings-hint"
            @click="(event: MouseEvent) => emit('continue', event, [...selected])"
          />
        </template>
      </SaveBar>
    </main>
  </div>
</template>
