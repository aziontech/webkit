<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Tabs from '@aziontech/ui/tabs'
  import Tag from '@aziontech/ui/tag'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, onMounted, watch } from 'vue'

  import type {
    AccountHierarchyResource,
    AccountHierarchyRoleBinding
  } from '../account-hierarchy.vue'
  import { HIERARCHY_COPY, type HierarchyCopy } from '../hierarchy-copy'
  import { typeLabel, types } from '../hierarchy-model'

  export interface HierarchyDetailsProps {
    /** The prefix of the ids the panel labels itself with. */
    uid: string
    /** What the panel heading says. */
    detailsTitle: string
    /** How many resources are selected. */
    selectedCount: number
    /** The single selected resource, or null. */
    focused: AccountHierarchyResource | null
    /** Role bindings of the selected resource. */
    roleBindings: AccountHierarchyRoleBinding[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HierarchyCopy>
  }

  const props = withDefaults(defineProps<HierarchyDetailsProps>(), {
    labels: () => ({})
  })

  const detailsTab = defineModel<string>('tab', { required: true })

  const emit = defineEmits<{
    'edit-labels': [resource: AccountHierarchyResource]
  }>()

  const copy = computed<HierarchyCopy>(() => ({ ...HIERARCHY_COPY, ...props.labels }))

  const { announce, prepare } = useAnnouncer()
  onMounted(prepare)
  watch(
    () => props.detailsTitle,
    (title) => announce(title)
  )

  const openLabels = ([resource]: AccountHierarchyResource[]) => {
    if (resource) emit('edit-labels', resource)
  }
</script>

<template>
  <aside
    :id="`${uid}-details`"
    :aria-labelledby="`${uid}-details-heading`"
    class="w-full shrink-0 2xl:w-(--container-xs)"
  >
    <Card>
      <template #default>
        <div class="flex flex-col gap-(--spacing-md)">
          <h2
            :id="`${uid}-details-heading`"
            class="text-title-sm text-(--text-default)"
          >
            {{ detailsTitle }}
          </h2>

          <Tabs v-model="detailsTab">
            <div class="flex w-full flex-col">
              <Tabs.List :aria-label="copy.detailsTabs">
                <Tabs.Trigger
                  value="permissions"
                  :label="copy.permissions"
                />
                <Tabs.Trigger
                  value="labels"
                  :label="copy.labels"
                />
              </Tabs.List>
              <div class="relative isolate w-full">
                <Tabs.Content value="permissions">
                  <EmptyState
                    :heading-level="3"
                    v-if="!focused"
                    size="small"
                    icon="az az-sitemap"
                    :title="selectedCount ? copy.severalSelected : copy.selectResource"
                    :description="selectedCount ? copy.selectOneForBindings : copy.selectForDetails"
                  />
                  <div
                    v-else
                    class="flex flex-col gap-(--spacing-sm)"
                  >
                    <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                      <Tag
                        :label="typeLabel(copy, focused.type)"
                        :icon="types[focused.type].icon"
                        :variant="types[focused.type].variant"
                        :severity="types[focused.type].severity"
                        size="small"
                      />
                      <span class="truncate text-label-md text-(--text-default)">{{
                        focused.name
                      }}</span>
                    </div>
                    <KeyValueList
                      variant="split"
                      :aria-label="copy.roleBindings"
                      class="max-w-(--layout-measure-form)"
                    >
                      <KeyValueList.Item
                        v-for="binding in roleBindings"
                        :key="binding.role"
                        :label="binding.role"
                        >{{ copy.membersCount(binding.members) }}</KeyValueList.Item
                      >
                    </KeyValueList>
                  </div>
                </Tabs.Content>
                <Tabs.Content value="labels">
                  <EmptyState
                    :heading-level="3"
                    v-if="!focused"
                    size="small"
                    icon="az az-tag"
                    :title="selectedCount ? copy.severalSelected : copy.selectResource"
                    :description="selectedCount ? copy.selectOneForLabels : copy.selectForDetails"
                  />
                  <div
                    v-else
                    class="flex flex-col gap-(--spacing-sm)"
                  >
                    <ul
                      v-if="focused.labels?.length"
                      :aria-label="copy.labels"
                      class="m-0 flex list-none flex-wrap gap-(--spacing-xs) p-0"
                    >
                      <li
                        v-for="label in focused.labels"
                        :key="label"
                      >
                        <Tag
                          :label="label"
                          severity="neutral"
                          size="medium"
                        />
                      </li>
                    </ul>
                    <EmptyState
                      :heading-level="3"
                      v-else
                      size="small"
                      icon="az az-tag"
                      :title="copy.noLabelsTitle"
                      :description="copy.noLabelsDescription"
                    />
                    <Button
                      :label="copy.editLabels"
                      icon="az az-tag"
                      variant="outline"
                      size="small"
                      class="self-start"
                      @click="openLabels([focused])"
                    />
                  </div>
                </Tabs.Content>
              </div>
            </div>
          </Tabs>
        </div>
      </template>
    </Card>
  </aside>
</template>
