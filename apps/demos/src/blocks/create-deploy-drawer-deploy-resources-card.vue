<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Separator from '@aziontech/ui/separator'
  import Skeleton from '@aziontech/ui/skeleton'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, onMounted, reactive, watch } from 'vue'

  import { DEPLOY_DRAWER_COPY, type DeployDrawerCopy } from './create-deploy-drawer.deploy-drawer-copy'
  import type { DeployDrawerDependency, DeployDrawerResource } from './create-deploy-drawer.types'
  import VersionPicker from './create-deploy-drawer-version-picker.vue'

  export interface DeployResourcesCardProps {
    /** The resources the deployment sends live, each with the resources it references. */
    resources: DeployDrawerResource[]
    /** Opens every Dependencies disclosure. */
    dependenciesOpen?: boolean
    /** Keys of the resources whose dependencies are reloading; skeleton rows stand in. */
    dependenciesLoadingKeys?: string[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeployDrawerCopy>
  }

  const props = withDefaults(defineProps<DeployResourcesCardProps>(), {
    dependenciesOpen: false,
    dependenciesLoadingKeys: () => [],
    labels: () => ({})
  })

  const emit = defineEmits<{
    'load-versions': [event: MouseEvent, key: string]
  }>()

  const copy = computed<DeployDrawerCopy>(() => ({ ...DEPLOY_DRAWER_COPY, ...props.labels }))

  const { formatList } = useLocale()
  const others = (names: string[] | undefined) => formatList(names ?? [])

  /** The picked version id per resource key; a resource with no pick shows its first version. */
  const picks = defineModel<Record<string, string>>('picks', { default: () => ({}) })

  const versionOpen = reactive<Record<string, boolean>>({})

  const versionOf = (row: DeployDrawerDependency) =>
    row.versions.find((entry) => entry.id === picks.value[row.key]) ?? row.versions[0]

  const pickVersion = (row: DeployDrawerDependency, id: string) => {
    picks.value = { ...picks.value, [row.key]: id }
    versionOpen[row.key] = false
  }

  const sharedDependency = (row: DeployDrawerResource) =>
    row.dependencies.find((dependency) => dependency.sharedWith?.length)

  const sharedDependencyLabel = (row: DeployDrawerResource) => {
    const shared = sharedDependency(row)
    return copy.value.sharedDependency(shared?.name ?? '', others(shared?.sharedWith))
  }

  const { announce, prepare } = useAnnouncer()
  onMounted(prepare)
  watch(
    () => props.dependenciesLoadingKeys,
    (now, before) => {
      if (now.some((key) => !before.includes(key))) announce(copy.value.loadingDependencies)
    }
  )

  const dependenciesLoading = (row: DeployDrawerResource) =>
    props.dependenciesLoadingKeys.includes(row.key)

  const firstToBuild = computed(
    () =>
      props.resources
        .flatMap((row) => [
          row,
          ...(row.owner && props.dependenciesOpen && !dependenciesLoading(row)
            ? row.dependencies
            : [])
        ])
        .find((row) => !row.note && !row.versions.length && row.buildHref)?.key ?? ''
  )
</script>

<template>
  <Card :padded="false">
    <template #default>
      <template
        v-for="(row, index) in resources"
        :key="row.key"
      >
        <Separator v-if="index" />
        <Item
          size="small"
          data-testid="deploy-resources-card__row"
        >
          <Item.Media>
            <span
              class="flex size-7 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
            >
              <i
                :class="row.icon"
                class="text-body-xs text-(--text-default)"
                aria-hidden="true"
              />
            </span>
          </Item.Media>
          <Item.Content>
            <span class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
              <span class="shrink-0 text-body-sm text-(--text-muted)">
                {{ row.label }}
              </span>
              <Item.Title>{{ row.name }}</Item.Title>
              <StatusIndicator
                v-if="!row.note"
                :label="row.versions.length ? copy.ready : copy.noReadyVersion"
                :severity="row.versions.length ? 'success' : 'warning'"
                class="shrink-0"
              />
            </span>
            <Item.Description>
              {{ row.note || versionOf(row)?.name }}
            </Item.Description>
          </Item.Content>
          <Item.Actions
            v-if="!row.note"
            class="basis-full sm:basis-auto"
          >
            <VersionPicker
              v-model:open="versionOpen[row.key]"
              :data-autofocus="row.key === firstToBuild || undefined"
              :row="row"
              :selected-key="versionOf(row)?.id"
              :labels="labels"
              @pick="(id: string) => pickVersion(row, id)"
              @load-more="(event: MouseEvent) => emit('load-versions', event, row.key)"
            />
          </Item.Actions>
        </Item>
        <template v-if="row.owner">
          <Separator />
          <Accordion
            type="single"
            collapsible
            size="medium"
            :default-value="dependenciesOpen ? 'dependencies' : undefined"
          >
            <Accordion.Item value="dependencies">
              <Accordion.Trigger>
                <span class="text-label-sm text-(--text-default)">{{ copy.dependencies }}</span>
              </Accordion.Trigger>
              <Accordion.Content>
                <div class="min-w-0">
                  <div
                    v-if="dependenciesLoading(row)"
                    aria-busy="true"
                    class="flex flex-col gap-(--spacing-sm)"
                  >
                    <div
                      v-for="line in row.dependencies.length"
                      :key="line"
                      aria-hidden="true"
                      class="flex min-w-0 items-center gap-(--spacing-sm)"
                    >
                      <Skeleton
                        width="var(--size-4)"
                        height="var(--size-4)"
                      />
                      <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-xs)">
                        <Skeleton
                          width="40%"
                          height="var(--size-3)"
                        />
                        <Skeleton
                          width="70%"
                          height="var(--size-3)"
                        />
                      </div>
                      <Skeleton
                        width="var(--size-24)"
                        height="var(--size-7)"
                      />
                    </div>
                  </div>
                  <p
                    v-else-if="!row.dependencies.length"
                    class="text-body-sm text-(--text-muted)"
                  >
                    {{ copy.noDependencies(row.name) }}
                  </p>
                  <div
                    v-else
                    class="flex flex-col gap-(--spacing-sm)"
                  >
                    <Alert
                      v-if="sharedDependency(row)"
                      severity="info"
                      size="small"
                      :label="sharedDependencyLabel(row)"
                    />
                    <Item.Group>
                      <Item
                        v-for="dependency in row.dependencies"
                        :key="dependency.key"
                        variant="inline"
                        size="small"
                      >
                        <Item.Media>
                          <span class="flex size-5 items-center justify-center">
                            <i
                              :class="dependency.icon"
                              class="text-body-xs text-(--text-muted)"
                              aria-hidden="true"
                            />
                          </span>
                        </Item.Media>
                        <Item.Content>
                          <span class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
                            <span class="shrink-0 text-body-sm text-(--text-muted)">
                              {{ dependency.label }}
                            </span>
                            <Item.Title>{{ dependency.name }}</Item.Title>
                            <Tooltip
                              v-if="dependency.sharedWith?.length"
                              :content="copy.alsoReferencedBy(others(dependency.sharedWith))"
                            >
                              <span
                                tabindex="0"
                                class="inline-flex shrink-0 rounded-(--shape-button) focus-ring"
                                :aria-label="copy.sharedLabel(others(dependency.sharedWith))"
                              >
                                <Tag
                                  :label="copy.shared"
                                  severity="info"
                                  size="small"
                                  icon="az az-link"
                                />
                              </span>
                            </Tooltip>
                            <StatusIndicator
                              v-if="!dependency.note"
                              :label="dependency.versions.length ? copy.ready : copy.noReadyVersion"
                              :severity="dependency.versions.length ? 'success' : 'warning'"
                              class="shrink-0"
                            />
                          </span>
                          <Item.Description>
                            {{
                              dependency.note || versionOf(dependency)?.name || copy.buildToDeploy
                            }}
                          </Item.Description>
                        </Item.Content>
                        <Item.Actions v-if="!dependency.note">
                          <VersionPicker
                            v-model:open="versionOpen[dependency.key]"
                            :data-autofocus="dependency.key === firstToBuild || undefined"
                            :row="dependency"
                            :selected-key="versionOf(dependency)?.id"
                            :labels="labels"
                            @pick="(id: string) => pickVersion(dependency, id)"
                            @load-more="
                              (event: MouseEvent) => emit('load-versions', event, dependency.key)
                            "
                          />
                        </Item.Actions>
                      </Item>
                    </Item.Group>
                  </div>
                </div>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion>
        </template>
      </template>
    </template>
  </Card>
</template>
