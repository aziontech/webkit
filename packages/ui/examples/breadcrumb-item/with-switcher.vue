<script setup>
  import Breadcrumb from '@aziontech/ui/breadcrumb'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import { computed, ref } from 'vue'

  const ADD_ENVIRONMENT = '__add-environment'

  const environments = ref(['production', 'staging', 'preview'])
  const environment = ref('production')
  const query = ref('')

  const matches = computed(() => {
    const needle = query.value.trim().toLowerCase()
    return needle
      ? environments.value.filter((name) => name.toLowerCase().includes(needle))
      : environments.value
  })

  const pick = (value) => {
    if (value === ADD_ENVIRONMENT) {
      const name = `environment-${environments.value.length + 1}`
      environments.value = [...environments.value, name]
      environment.value = name
      return
    }
    environment.value = value
  }

  const onOpenChange = (next) => {
    if (!next) query.value = ''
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
          @update:model-value="pick"
          @update:open="onOpenChange"
        >
          <Select.Trigger aria-label="Switch environment" />
          <Select.Content no-match="No environment matches your search.">
            <template #search>
              <Input
                v-model="query"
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
              v-if="matches.length"
              label="Environments"
            >
              <Select.Item
                v-for="name in matches"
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
    </Breadcrumb.List>
  </Breadcrumb>
</template>
