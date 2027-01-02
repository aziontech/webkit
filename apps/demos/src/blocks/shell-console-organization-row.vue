<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import { computed } from 'vue'

  import { CONSOLE_COPY, type ConsoleCopy } from './shell-console.console-copy'
  import type { ShellConsoleSwitchAccount } from './shell-console.console-types'

  const props = withDefaults(
    defineProps<{
      /** The account tree: organizations, their groups and workspaces. */
      hierarchy: ShellConsoleSwitchAccount[]
      /** Id of the account in the tree the console works in. */
      workspaceKey: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ConsoleCopy>
    }>(),
    { labels: () => ({}) }
  )

  const copy = computed<ConsoleCopy>(() => ({ ...CONSOLE_COPY, ...props.labels }))

  const current = computed(() => props.hierarchy.find((entry) => entry.id === props.workspaceKey))

  const organization = computed(() => {
    let entry = current.value
    while (entry?.parentId) {
      const parentId = entry.parentId
      entry = props.hierarchy.find((candidate) => candidate.id === parentId)
    }
    return entry?.type === 'organization' ? entry : undefined
  })

  const organizations = computed(() =>
    props.hierarchy.filter((entry) => entry.type === 'organization' && entry.parentId === null)
  )
</script>

<template>
  <DropdownMenu.Group
    v-if="organization"
    :label="copy.organization"
  >
    <DropdownMenu.Sub>
      <DropdownMenu.SubTrigger>
        <template #leading>
          <Avatar
            :label="organization.name"
            :colors="organization.colors"
            pattern="marble"
            size="small"
            variant="square"
          />
        </template>
        {{ organization.name
        }}<span
          v-if="current && current.id !== organization.id"
          class="text-(--text-muted)"
          >{{ copy.workspaceSuffix(current.name) }}</span
        >
      </DropdownMenu.SubTrigger>
      <DropdownMenu.SubContent>
        <DropdownMenu.Group :label="copy.organizations">
          <DropdownMenu.Item
            v-for="entry in organizations"
            :key="entry.id"
            :value="`organization:${entry.id}`"
            :label="entry.name"
            :selected="entry.id === organization.id"
          >
            <template #leading>
              <Avatar
                :label="entry.name"
                :colors="entry.colors"
                pattern="marble"
                size="small"
                variant="square"
              />
            </template>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
        <DropdownMenu.Group>
          <DropdownMenu.Item
            value="switch-account"
            :label="copy.switchAccount"
          >
            <template #trailing>
              <i
                class="az az-sort"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            value="manage-resources"
            :label="copy.manageResources"
          >
            <template #trailing>
              <i
                class="az az-sitemap"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            value="create-organization"
            :label="copy.createOrganization"
          >
            <template #trailing>
              <i
                class="az az-plus"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
      </DropdownMenu.SubContent>
    </DropdownMenu.Sub>
  </DropdownMenu.Group>
</template>
