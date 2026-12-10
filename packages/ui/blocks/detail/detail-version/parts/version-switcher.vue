<script setup lang="ts">
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import type { VersionDetailEnvironment, VersionDetailVersion } from '../detail-version.vue'
  import { ADD_VERSION, tagFor } from '../detail-version-states'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface VersionSwitcherProps {
    /** Every version, newest first. */
    versions: VersionDetailVersion[]
    /** The environments; each version names the ones it is live in. */
    environments: VersionDetailEnvironment[]
    /** Id of the version the page is on. */
    viewedId: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<VersionSwitcherProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    pick: [value: unknown]
    add: [event: MouseEvent | KeyboardEvent]
  }>()

  const query = defineModel<string>('query', { required: true })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))

  const matches = computed(() =>
    props.versions.filter((entry) =>
      entry.name.toLowerCase().includes(query.value.trim().toLowerCase())
    )
  )
  const servedIn = (id: string) =>
    props.environments.filter((entry) => entry.serves === id).map((entry) => entry.name)
</script>

<template>
  <Select
    :model-value="viewedId"
    @update:model-value="(value) => emit('pick', value)"
    :display-value="(id) => versions.find((entry) => entry.id === id)?.name ?? String(id ?? '')"
    @update:open="
      (open) => {
        if (!open) query = ''
      }
    "
  >
    <Select.Trigger :aria-label="copy.switchVersion" />
    <Select.Content :no-match="copy.noVersionsMatch(query)">
      <template #search>
        <Input
          v-model="query"
          size="small"
          :placeholder="copy.searchVersions"
          :aria-label="copy.searchVersions"
          @keydown.home.stop
          @keydown.end.stop
        >
          <template #leading>
            <i
              class="az az-search"
              aria-hidden="true"
            />
          </template>
        </Input>
      </template>
      <Select.Group
        v-if="matches.length"
        :label="copy.versionsGroup"
      >
        <Select.Item
          v-for="entry in matches"
          :key="entry.id"
          :value="entry.id"
        >
          {{ entry.name }}
          <span
            v-if="servedIn(entry.id).length"
            class="text-body-xs text-(--text-muted)"
            >{{ copy.liveIn(servedIn(entry.id).join(', ')) }}</span
          >
          <template #tag>
            <Tag
              :label="tagFor(entry, copy).label"
              :variant="tagFor(entry, copy).variant"
              :severity="tagFor(entry, copy).severity"
              :icon="tagFor(entry, copy).icon"
              size="small"
            />
          </template>
        </Select.Item>
      </Select.Group>
      <template #footer>
        <Select.Item
          :value="ADD_VERSION"
          class="w-full"
          @click="(event: MouseEvent) => emit('add', event)"
          @keydown.enter="(event: KeyboardEvent) => emit('add', event)"
        >
          <span class="flex items-center gap-(--spacing-xs)">
            <i
              class="az az-circle-plus"
              aria-hidden="true"
            />
            {{ copy.addVersion }}
          </span>
        </Select.Item>
      </template>
    </Select.Content>
  </Select>
</template>
