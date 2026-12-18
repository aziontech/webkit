<script setup>
  import Breadcrumb from '@aziontech/ui/breadcrumb'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { computed, ref } from 'vue'

  const ADD_ENVIRONMENT = '__add-environment'
  const ADD_VERSION = '__add-version'

  const environments = ref(['production', 'staging', 'preview'])
  const environment = ref('production')
  const environmentQuery = ref('')

  const versions = ref([
    { id: 'v14', name: 'v14', status: 'Live' },
    { id: 'v13', name: 'v13', status: 'Built' },
    { id: 'v12', name: 'v12', status: 'Built' }
  ])
  const version = ref('v14')
  const versionQuery = ref('')

  const environmentMatches = computed(() => {
    const needle = environmentQuery.value.trim().toLowerCase()
    return needle
      ? environments.value.filter((name) => name.toLowerCase().includes(needle))
      : environments.value
  })

  const versionMatches = computed(() => {
    const needle = versionQuery.value.trim().toLowerCase()
    return needle
      ? versions.value.filter((entry) => entry.name.toLowerCase().includes(needle))
      : versions.value
  })

  const pickEnvironment = (value) => {
    if (value === ADD_ENVIRONMENT) {
      const name = `environment-${environments.value.length + 1}`
      environments.value = [...environments.value, name]
      environment.value = name
      return
    }
    environment.value = value
  }

  const pickVersion = (value) => {
    if (value === ADD_VERSION) {
      const name = `v${versions.value.length + 12}`
      versions.value = [{ id: name, name, status: 'Draft' }, ...versions.value]
      version.value = name
      return
    }
    version.value = value
  }
</script>

<template>
  <Breadcrumb class="max-w-[42.5rem]">
    <Breadcrumb.List>
      <li class="inline-flex items-center">
        <Breadcrumb.Item
          label="Applications"
          href="/applications"
        />
      </li>
      <Breadcrumb.Separator />
      <li class="inline-flex items-center">
        <Breadcrumb.Item
          label="acme-store"
          href="/applications/acme-store"
        />
      </li>
      <Breadcrumb.Separator />
      <li class="inline-flex min-w-0 items-center">
        <Select
          :model-value="environment"
          variant="ghost"
          size="small"
          :display-value="(value) => String(value ?? '')"
          @update:model-value="pickEnvironment"
          @update:open="(open) => !open && (environmentQuery = '')"
        >
          <Select.Trigger aria-label="Switch environment" />
          <Select.Content no-match="No environment matches your search.">
            <template #search>
              <Input
                v-model="environmentQuery"
                size="small"
                placeholder="Search environments"
                aria-label="Search environments"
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
              v-if="environmentMatches.length"
              label="Environments"
            >
              <Select.Item
                v-for="name in environmentMatches"
                :key="name"
                :value="name"
                >{{ name }}</Select.Item
              >
            </Select.Group>
            <template #footer>
              <Select.Item
                :value="ADD_ENVIRONMENT"
                class="w-full"
              >
                <span class="flex items-center gap-(--spacing-xs)">
                  <i
                    class="az az-circle-plus"
                    aria-hidden="true"
                  />
                  Add environment
                </span>
              </Select.Item>
            </template>
          </Select.Content>
        </Select>
      </li>
      <Breadcrumb.Separator />
      <li class="inline-flex min-w-0 items-center">
        <Select
          :model-value="version"
          variant="ghost"
          size="small"
          :display-value="(value) => String(value ?? '')"
          @update:model-value="pickVersion"
          @update:open="(open) => !open && (versionQuery = '')"
        >
          <Select.Trigger aria-label="Switch version" />
          <Select.Content no-match="No version matches your search.">
            <template #search>
              <Input
                v-model="versionQuery"
                size="small"
                placeholder="Search versions"
                aria-label="Search versions"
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
              v-if="versionMatches.length"
              label="Versions"
            >
              <Select.Item
                v-for="entry in versionMatches"
                :key="entry.id"
                :value="entry.id"
              >
                {{ entry.name }}
                <template #tag>
                  <StatusIndicator
                    :label="entry.status"
                    :severity="entry.status === 'Live' ? 'success' : 'neutral'"
                  />
                </template>
              </Select.Item>
            </Select.Group>
            <template #footer>
              <Select.Item
                :value="ADD_VERSION"
                class="w-full"
              >
                <span class="flex items-center gap-(--spacing-xs)">
                  <i
                    class="az az-circle-plus"
                    aria-hidden="true"
                  />
                  Add version
                </span>
              </Select.Item>
            </template>
          </Select.Content>
        </Select>
      </li>
    </Breadcrumb.List>
  </Breadcrumb>
</template>
