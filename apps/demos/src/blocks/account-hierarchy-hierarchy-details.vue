<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyText from '@aziontech/ui/copy-text'
  import IconButton from '@aziontech/ui/icon-button'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tag from '@aziontech/ui/tag'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, onMounted, watch } from 'vue'

  import { HIERARCHY_COPY, type HierarchyCopy } from './account-hierarchy.hierarchy-copy'
  import { statusLabel, statusSeverity, typeNoun } from './account-hierarchy.hierarchy-model'
  import type { AccountHierarchyResource } from './account-hierarchy.vue'
  import HierarchyResourceMark from './account-hierarchy-hierarchy-resource-mark.vue'

  /** A role binding that reaches the selected resource, with the resource it is set on. */
  export interface HierarchyDetailsBinding {
    /** Role name. */
    role: string
    /** Members bound to the role. */
    members: number
    /** The resource the binding is set on; null when it is set on the selected resource. */
    source: AccountHierarchyResource | null
  }

  /** What an organization or a group holds, summed over everything inside it. */
  export interface HierarchyDetailsTotals {
    /** Workspaces inside, at any depth. */
    workspaces: number
    /** Their month-to-date charges in USD. */
    charges: number
  }

  export interface HierarchyDetailsProps {
    /** The prefix of the ids the panel labels itself with. */
    uid: string
    /** The single selected resource, or null. */
    focused: AccountHierarchyResource | null
    /** Every selected resource. */
    selected: AccountHierarchyResource[]
    /** The ancestors of the focused resource, outermost first. */
    path: AccountHierarchyResource[]
    /** The role bindings that reach the focused resource. */
    bindings: HierarchyDetailsBinding[]
    /** What the focused organization or group holds. */
    totals: HierarchyDetailsTotals
    /** The id of the workspace the person is in. */
    currentId: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HierarchyCopy>
  }

  const props = withDefaults(defineProps<HierarchyDetailsProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    close: [event: MouseEvent]
    move: [event: MouseEvent]
    labels: [event: MouseEvent]
    delete: [event: MouseEvent]
  }>()

  const copy = computed<HierarchyCopy>(() => ({ ...HIERARCHY_COPY, ...props.labels }))
  const { formatNumber, formatDate, formatList } = useLocale()
  const money = (value: number) => formatNumber(value, { style: 'currency', currency: 'USD' })

  const heading = computed(() =>
    props.focused ? props.focused.name : copy.value.selectedCount(props.selected.length)
  )
  const typeWord = computed(() => (props.focused ? typeNoun(copy.value, props.focused.type) : ''))

  const { announce, prepare } = useAnnouncer()
  onMounted(prepare)
  watch(heading, (title) => announce(title))
  const shownSelection = computed(() => props.selected.slice(0, 6))

  const sourceLabel = (binding: HierarchyDetailsBinding) =>
    binding.source
      ? copy.value.inheritedFrom(binding.source.name)
      : copy.value.setOnThis(typeWord.value)

  const impact = computed(() => {
    const parent = props.path.at(-1)
    if (!props.focused || !parent || parent.type !== 'group') return ''
    const lost = props.bindings.filter((binding) => binding.source?.id === parent.id)
    if (!lost.length) return ''
    const roles = formatList(
      lost.map((binding) => copy.value.roleAccess(binding.role, binding.members))
    )
    return copy.value.moveImpact(props.focused.name, parent.name, roles)
  })
</script>

<template>
  <aside
    :id="`${uid}-details`"
    :aria-labelledby="`${uid}-details-heading`"
    class="w-full shrink-0 xl:sticky xl:top-(--spacing-md) xl:w-(--container-xs)"
  >
    <Card :padded="false">
      <template #header>
        <div class="flex w-full min-w-0 flex-col gap-(--spacing-2xs)">
          <div class="flex min-w-0 items-center gap-(--spacing-xs)">
            <HierarchyResourceMark
              v-if="focused"
              :resource="focused"
            />
            <h2
              :id="`${uid}-details-heading`"
              class="truncate text-title-sm text-(--text-default)"
            >
              {{ heading }}
            </h2>
            <Tag
              v-if="focused && focused.id === currentId"
              :label="copy.current"
              severity="neutral"
              size="small"
              class="shrink-0"
            />
            <IconButton
              icon="az az-x"
              variant="ghost"
              size="small"
              :aria-label="copy.closeDetails"
              class="ms-auto"
              @click="emit('close', $event)"
            />
          </div>
          <p
            v-if="focused && path.length"
            class="truncate text-body-sm text-(--text-muted)"
          >
            {{ path.map((item) => item.name).join(' › ') }}
          </p>
        </div>
      </template>

      <template #default>
        <div
          v-if="focused"
          class="flex flex-col"
        >
          <div class="flex flex-col gap-(--spacing-md) p-(--spacing-md)">
            <CopyText
              :value="focused.id"
              size="small"
              :aria-label="copy.copyId(typeWord)"
            />
            <KeyValueList
              variant="split"
              :aria-label="copy.aboutResource(typeWord)"
            >
              <template v-if="focused.type === 'workspace'">
                <KeyValueList.Item :label="copy.columnStatus">
                  <StatusIndicator
                    v-if="focused.status"
                    :label="statusLabel(copy, focused.status)"
                    :severity="statusSeverity(focused.status)"
                  />
                  <span v-else>{{ copy.noValue }}</span>
                </KeyValueList.Item>
                <KeyValueList.Item :label="copy.columnLastAccessed">{{
                  focused.lastAccessed
                    ? formatDate(focused.lastAccessed, { dateStyle: 'medium', timeZone: 'UTC' })
                    : copy.noValue
                }}</KeyValueList.Item>
                <KeyValueList.Item :label="copy.monthToDate">
                  <span class="tabular-nums"
                    ><bdi>{{ focused.charges ? money(focused.charges) : copy.noValue }}</bdi></span
                  >
                </KeyValueList.Item>
              </template>
              <template v-else>
                <KeyValueList.Item :label="copy.workspaces">{{
                  totals.workspaces
                }}</KeyValueList.Item>
                <KeyValueList.Item :label="copy.monthToDate">
                  <span class="tabular-nums"
                    ><bdi>{{ totals.charges ? money(totals.charges) : copy.noValue }}</bdi></span
                  >
                </KeyValueList.Item>
              </template>
              <KeyValueList.Item :label="copy.labels">
                <ul
                  v-if="focused.labels?.length"
                  :aria-label="copy.labels"
                  class="m-0 flex list-none flex-wrap justify-end gap-(--spacing-2xs) p-0"
                >
                  <li
                    v-for="label in focused.labels"
                    :key="label"
                  >
                    <Tag
                      :label="label"
                      severity="neutral"
                      size="small"
                    />
                  </li>
                </ul>
                <span v-else>{{ copy.noValue }}</span>
              </KeyValueList.Item>
            </KeyValueList>
          </div>

          <section
            :aria-labelledby="`${uid}-access-heading`"
            class="flex flex-col gap-(--spacing-sm) border-t-(length:--border-width-default) border-(--border-default) p-(--spacing-md)"
          >
            <div class="flex items-center justify-between gap-(--spacing-sm)">
              <h3
                :id="`${uid}-access-heading`"
                class="text-label-md text-(--text-default)"
              >
                {{ copy.whoHasAccess }}
              </h3>
              <Button
                :label="copy.manageAccess"
                icon="az az-key"
                variant="outline"
                size="small"
                href="/account/teams"
              />
            </div>
            <ul
              v-if="bindings.length"
              :aria-label="copy.roleBindings"
              class="m-0 flex list-none flex-col gap-(--spacing-sm) p-0"
            >
              <li
                v-for="binding in bindings"
                :key="`${binding.role}-${binding.source?.id ?? 'here'}`"
                class="flex items-center justify-between gap-(--spacing-sm)"
              >
                <span class="flex shrink-0 flex-col">
                  <span class="text-label-md text-(--text-default)">{{ binding.role }}</span>
                  <span class="text-body-xs text-(--text-muted)">{{
                    copy.membersCount(binding.members)
                  }}</span>
                </span>
                <span
                  class="flex min-w-0 items-center gap-(--spacing-xs) text-body-xs text-(--text-muted)"
                >
                  <HierarchyResourceMark :resource="binding.source ?? focused" />
                  <span class="text-start">{{ sourceLabel(binding) }}</span>
                </span>
              </li>
            </ul>
            <p
              v-else
              class="text-body-sm text-(--text-muted)"
            >
              {{ copy.noBindings(typeWord) }}
            </p>
            <p
              v-if="impact"
              class="text-body-xs text-(--text-muted)"
            >
              {{ impact }}
            </p>
          </section>
        </div>

        <div
          v-else
          class="flex flex-col gap-(--spacing-sm) p-(--spacing-md)"
        >
          <p class="text-body-sm text-(--text-muted)">
            {{ copy.bulkDescription }}
          </p>
          <ul
            :aria-label="copy.selectedResources"
            class="m-0 flex list-none flex-col gap-(--spacing-xs) p-0"
          >
            <li
              v-for="item in shownSelection"
              :key="item.id"
              class="flex min-w-0 items-center gap-(--spacing-xs)"
            >
              <HierarchyResourceMark :resource="item" />
              <span class="truncate text-label-md text-(--text-default)">{{ item.name }}</span>
            </li>
            <li
              v-if="selected.length > shownSelection.length"
              class="text-body-sm text-(--text-muted)"
            >
              {{ copy.andMore(selected.length - shownSelection.length) }}
            </li>
          </ul>
        </div>
      </template>

      <template #footer>
        <div class="flex w-full flex-wrap items-center gap-(--spacing-xs)">
          <Button
            :label="copy.move"
            icon="az az-arrow-right-left"
            variant="outline"
            size="small"
            @click="emit('move', $event)"
          />
          <Button
            :label="focused ? copy.editLabels : copy.labels"
            icon="az az-tag"
            variant="outline"
            size="small"
            @click="emit('labels', $event)"
          />
          <Button
            :label="copy.delete"
            icon="az az-trash"
            variant="outline"
            size="small"
            class="ms-auto"
            @click="emit('delete', $event)"
          />
        </div>
      </template>
    </Card>
  </aside>
</template>
