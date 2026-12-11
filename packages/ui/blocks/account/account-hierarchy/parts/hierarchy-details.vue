<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyText from '@aziontech/ui/copy-text'
  import IconButton from '@aziontech/ui/icon-button'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import type { AccountHierarchyResource } from '../account-hierarchy.vue'
  import { plural, statusSeverity, types } from '../hierarchy-model'
  import HierarchyResourceMark from './hierarchy-resource-mark.vue'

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
  }

  const props = defineProps<HierarchyDetailsProps>()

  const emit = defineEmits<{
    close: [event: MouseEvent]
    move: [event: MouseEvent]
    labels: [event: MouseEvent]
    delete: [event: MouseEvent]
  }>()

  const { formatNumber, formatDate } = useLocale()
  const money = (value: number) => formatNumber(value, { style: 'currency', currency: 'USD' })

  const heading = computed(() =>
    props.focused
      ? props.focused.name
      : `${plural(props.selected.length, 'resource', 'resources')} selected`
  )
  const typeWord = computed(() =>
    props.focused ? types[props.focused.type].label.toLowerCase() : ''
  )
  const shownSelection = computed(() => props.selected.slice(0, 6))

  const sourceLabel = (binding: HierarchyDetailsBinding) =>
    binding.source ? `Inherited from ${binding.source.name}` : `Set on this ${typeWord.value}`

  const impact = computed(() => {
    const parent = props.path.at(-1)
    if (!props.focused || !parent || parent.type !== 'group') return ''
    const lost = props.bindings.filter((binding) => binding.source?.id === parent.id)
    if (!lost.length) return ''
    const roles = lost
      .map(
        (binding) => `${binding.role} access for ${plural(binding.members, 'member', 'members')}`
      )
      .join(' and ')
    return `Moving ${props.focused.name} out of ${parent.name} removes ${roles}.`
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
              aria-live="polite"
            >
              {{ heading }}
            </h2>
            <Tag
              v-if="focused && focused.id === currentId"
              label="Current"
              severity="neutral"
              size="small"
              class="shrink-0"
            />
            <IconButton
              icon="az az-x"
              variant="ghost"
              size="small"
              aria-label="Close details"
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
              :aria-label="`Copy ${typeWord} ID`"
            />
            <KeyValueList
              variant="split"
              :aria-label="`About this ${typeWord}`"
            >
              <template v-if="focused.type === 'workspace'">
                <KeyValueList.Item label="Status">
                  <StatusIndicator
                    v-if="focused.status"
                    :label="focused.status"
                    :severity="statusSeverity(focused.status)"
                  />
                  <span v-else>—</span>
                </KeyValueList.Item>
                <KeyValueList.Item label="Last accessed">{{
                  focused.lastAccessed
                    ? formatDate(focused.lastAccessed, { dateStyle: 'medium' })
                    : '—'
                }}</KeyValueList.Item>
                <KeyValueList.Item label="Month to date">
                  <span class="tabular-nums">{{
                    focused.charges ? money(focused.charges) : '—'
                  }}</span>
                </KeyValueList.Item>
              </template>
              <template v-else>
                <KeyValueList.Item label="Workspaces">{{ totals.workspaces }}</KeyValueList.Item>
                <KeyValueList.Item label="Month to date">
                  <span class="tabular-nums">{{
                    totals.charges ? money(totals.charges) : '—'
                  }}</span>
                </KeyValueList.Item>
              </template>
              <KeyValueList.Item label="Labels">
                <ul
                  v-if="focused.labels?.length"
                  aria-label="Labels"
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
                <span v-else>—</span>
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
                Who has access
              </h3>
              <Button
                label="Manage access"
                icon="az az-key"
                variant="outline"
                size="small"
                href="/account/teams"
              />
            </div>
            <ul
              v-if="bindings.length"
              aria-label="Role bindings"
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
                    plural(binding.members, 'member', 'members')
                  }}</span>
                </span>
                <span
                  class="flex min-w-0 items-center gap-(--spacing-xs) text-body-xs text-(--text-muted)"
                >
                  <HierarchyResourceMark :resource="binding.source ?? focused" />
                  <span class="text-end">{{ sourceLabel(binding) }}</span>
                </span>
              </li>
            </ul>
            <p
              v-else
              class="text-body-sm text-(--text-muted)"
            >
              No role bindings reach this {{ typeWord }}.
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
            Move, label or delete them together. Everything inside a selected organization or group
            goes with it.
          </p>
          <ul
            aria-label="Selected resources"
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
              and {{ selected.length - shownSelection.length }} more
            </li>
          </ul>
        </div>
      </template>

      <template #footer>
        <div class="flex w-full flex-wrap items-center gap-(--spacing-xs)">
          <Button
            label="Move"
            icon="az az-arrow-right-left"
            variant="outline"
            size="small"
            @click="emit('move', $event)"
          />
          <Button
            :label="focused ? 'Edit labels' : 'Labels'"
            icon="az az-tag"
            variant="outline"
            size="small"
            @click="emit('labels', $event)"
          />
          <Button
            label="Delete"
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
