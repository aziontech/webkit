<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Alert from '@aziontech/ui/alert'
  import Badge from '@aziontech/ui/badge'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Select from '@aziontech/ui/select'
  import Switch from '@aziontech/ui/switch'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import {
    dependencyCount,
    LATEST,
    resolvedVersion,
    resourceTypes,
    versionLabel
  } from '../lib/release-impact'
  import { RELEASE_IMPACT_COPY, type ReleaseImpactCopy } from '../lib/release-impact-copy'
  import type { ReleaseImpactResource, ReleaseImpactResourceType } from '../types'

  export interface ReleaseResourceCardProps {
    /** A deploy is running: the controls lock. */
    deploying?: boolean
    /** Why the last run refused this resource, shown under its Version field; empty for none. */
    failure?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ReleaseImpactCopy>
  }

  const props = withDefaults(defineProps<ReleaseResourceCardProps>(), {
    deploying: false,
    failure: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** A dependency's version was picked; the page sets it on every resource that references it. */
    'dependency-version': [type: ReleaseImpactResourceType, name: string, versionId: string]
  }>()

  /** The resource, its inclusion and the version it deploys at. */
  const card = defineModel<ReleaseImpactResource>('card', { required: true })

  const { formatRelativeTime: relativeTime, formatList } = useLocale()
  const ago = (value: Date | string) => (value ? relativeTime(new Date(value)) : '')

  const copy = computed<ReleaseImpactCopy>(() => ({ ...RELEASE_IMPACT_COPY, ...props.labels }))

  const typeLabel = (type: ReleaseImpactResource['type']) =>
    String(copy.value[resourceTypes[type].labelKey])
</script>

<template>
  <Card
    :padded="false"
    :aria-label="`${typeLabel(card.type)} ${card.name}`"
    :data-included="card.enabled || null"
    :data-failed="failure ? '' : null"
  >
    <template #header>
      <div class="flex min-w-0 flex-1 items-center justify-between gap-(--spacing-xs)">
        <span class="flex min-w-0 items-center gap-(--spacing-xs)">
          <i
            :class="resourceTypes[card.type].icon"
            class="shrink-0 text-(--text-muted)"
            aria-hidden="true"
          />
          <span class="truncate text-label-md text-(--text-default)">
            {{ typeLabel(card.type) }}
          </span>
        </span>
        <span class="flex shrink-0 items-center gap-(--spacing-xs)">
          <Tag
            key="tag-1"
            v-if="card.readonly"
            :label="copy.readOnly"
            severity="neutral"
            icon="az az-lock"
            size="small"
          />
          <Tag
            key="tag-2"
            v-else-if="card.required"
            :label="copy.required"
            severity="warning"
            size="small"
          />
          <Tooltip
            v-if="card.canToggle"
            :content="card.enabled ? copy.leaveOut(card.name) : copy.include(card.name)"
          >
            <Switch
              v-model="card.enabled"
              :disabled="deploying"
              :aria-label="copy.include(card.name)"
            />
          </Tooltip>
        </span>
      </div>
    </template>
    <template #default>
      <p
        v-if="!card.enabled"
        class="p-(--spacing-md) text-body-sm text-(--text-muted)"
      >
        {{ card.note }}
      </p>

      <div
        v-else
        class="flex min-w-0 flex-col gap-(--spacing-md) p-(--spacing-md)"
      >
        <p
          v-if="card.readonly"
          class="text-body-sm text-(--text-muted)"
        >
          {{ copy.keptFromActive }}
        </p>

        <KeyValueList
          v-if="card.readonly"
          :columns="2"
          :aria-label="copy.releaseOf(card.name)"
          data-testid="release-resource-card__kept"
        >
          <KeyValueList.Item :label="copy.resource">
            <bdi>{{ card.name }}</bdi>
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.version">
            <bdi>{{ versionLabel(card, card.versionId, copy.trackLatest) }}</bdi>
          </KeyValueList.Item>
        </KeyValueList>

        <div
          v-else
          class="grid min-w-0 gap-(--spacing-sm) sm:grid-cols-2"
        >
          <KeyValueList
            :aria-label="copy.resourceOf(card.name)"
            data-testid="release-resource-card__resource"
          >
            <KeyValueList.Item :label="copy.resource">
              <bdi>{{ card.name }}</bdi>
            </KeyValueList.Item>
          </KeyValueList>

          <Field :invalid="!card.versions.length || !!failure">
            <Field.Label>{{ copy.version }}</Field.Label>
            <Select
              v-model="card.versionId"
              size="medium"
              :placeholder="copy.selectVersion"
              :disabled="deploying || !card.versions.length"
              :invalid="!card.versions.length || !!failure"
              :display-value="(value) => versionLabel(card, value, copy.trackLatest)"
            >
              <Select.Trigger class="w-full" />
              <Select.Content>
                <Select.Item
                  :value="LATEST"
                  icon="az az-sync"
                >
                  {{ copy.trackLatest }}
                  <template #tag>
                    <span class="shrink-0 text-body-xs text-(--text-muted)">
                      {{ copy.resolvesAtDeploy }}
                    </span>
                  </template>
                </Select.Item>
                <Select.Group :label="copy.pinVersion">
                  <Select.Item
                    v-for="version in card.versions"
                    :key="version.id"
                    :value="version.id"
                  >
                    {{ version.id }}
                    <template #tag>
                      <span class="flex shrink-0 items-center gap-(--spacing-xs)">
                        <Tag
                          v-if="version.current"
                          :label="copy.current"
                          severity="success"
                          size="small"
                        />
                        <span class="text-body-xs text-(--text-muted)">
                          {{ ago(version.builtAt) }}
                        </span>
                      </span>
                    </template>
                  </Select.Item>
                </Select.Group>
              </Select.Content>
            </Select>
            <Field.Error
              key="field.error-1"
              v-if="!card.versions.length"
            >
              {{ copy.noReadyVersion(card.name) }}
            </Field.Error>
            <Field.Error
              key="field.error-2"
              v-else-if="failure"
              >{{ failure }}</Field.Error
            >
            <Field.Description v-else-if="card.versionId === LATEST">
              {{ copy.resolvesTo(resolvedVersion(card)) }}
            </Field.Description>
          </Field>
        </div>

        <Button
          v-if="!card.versions.length && card.buildHref"
          class="self-start"
          :label="copy.buildVersion"
          variant="ghost"
          size="small"
          icon="az az-arrow-right"
          icon-position="trailing"
          :href="card.buildHref"
        />

        <div
          v-if="card.groups.length"
          class="flex min-w-0 flex-col rounded-(--shape-card) border border-(--border-default)"
        >
          <div
            class="flex min-w-0 items-center gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-md) py-(--spacing-sm)"
          >
            <h3 class="truncate text-label-md text-(--text-default)">{{ copy.dependencies }}</h3>
            <Badge
              :label="String(dependencyCount(card))"
              variant="secondary"
              size="small"
            />
          </div>
          <Accordion
            type="multiple"
            size="medium"
            :default-value="card.groups.map((group) => group.type)"
          >
            <Accordion.Item
              v-for="group in card.groups"
              :key="group.type"
              :value="group.type"
            >
              <Accordion.Trigger>
                <span class="flex min-w-0 flex-1 items-center gap-(--spacing-xs)">
                  <i
                    :class="resourceTypes[group.type].icon"
                    class="shrink-0 text-(--text-muted)"
                    aria-hidden="true"
                  />
                  <span class="truncate text-label-md text-(--text-default)">
                    {{ typeLabel(group.type) }}
                  </span>
                  <Badge
                    :label="String(group.rows.length)"
                    variant="secondary"
                    size="small"
                  />
                </span>
              </Accordion.Trigger>
              <Accordion.Content>
                <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
                  <Alert
                    v-if="group.rows.some((row) => row.sharedWith?.length)"
                    severity="info"
                    size="small"
                    :label="copy.sharedDependency"
                  />
                  <div
                    v-for="row in group.rows"
                    :key="row.name"
                    class="flex min-w-0 flex-col gap-(--spacing-xs) rounded-(--shape-control) border border-(--border-default) p-(--spacing-sm)"
                  >
                    <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                      <span class="truncate text-label-sm text-(--text-default)">
                        {{ row.name }}
                      </span>
                      <Tooltip
                        v-if="row.sharedWith?.length"
                        :content="copy.alsoReferencedBy(formatList(row.sharedWith))"
                      >
                        <span
                          tabindex="0"
                          class="inline-flex shrink-0 rounded-(--shape-control) focus-ring"
                        >
                          <Tag
                            :label="copy.shared"
                            severity="info"
                            icon="az az-link"
                            size="small"
                          />
                        </span>
                      </Tooltip>
                    </div>
                    <Select
                      :model-value="row.versionId"
                      size="medium"
                      :disabled="deploying"
                      :display-value="(value) => versionLabel(row, value, copy.trackLatest)"
                      @update:model-value="
                        (value) => emit('dependency-version', group.type, row.name, String(value))
                      "
                    >
                      <Select.Trigger
                        class="w-full"
                        :aria-label="copy.versionOf(row.name)"
                      />
                      <Select.Content>
                        <Select.Item
                          :value="LATEST"
                          icon="az az-sync"
                        >
                          {{ copy.trackLatest }}
                        </Select.Item>
                        <Select.Group :label="copy.pinVersion">
                          <Select.Item
                            v-for="version in row.versions"
                            :key="version.id"
                            :value="version.id"
                          >
                            {{ version.id }}
                            <template #tag>
                              <span class="flex shrink-0 items-center gap-(--spacing-xs)">
                                <Tag
                                  v-if="version.current"
                                  :label="copy.current"
                                  severity="success"
                                  size="small"
                                />
                                <span class="text-body-xs text-(--text-muted)">
                                  {{ ago(version.builtAt) }}
                                </span>
                              </span>
                            </template>
                          </Select.Item>
                        </Select.Group>
                      </Select.Content>
                    </Select>
                  </div>
                </div>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion>
        </div>
      </div>
    </template>
  </Card>
</template>
