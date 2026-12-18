<script setup>
  import Button from '@aziontech/ui/button'
  import Drawer from '@aziontech/ui/drawer'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import MultiSelect from '@aziontech/ui/multi-select'
  import { toast, Toaster } from '@aziontech/ui/toast'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  const domains = ref([
    { value: 'www', label: 'www.example.com' },
    { value: 'app', label: 'app.example.com' },
    { value: 'api', label: 'api.example.com' },
    { value: 'docs', label: 'docs.example.com' }
  ])

  const workloadOpen = ref(false)
  const workloadFormEl = ref(null)
  const workload = reactive({ name: '', domains: [] })
  const workloadErrors = reactive({ name: '', domains: '' })
  const domainsOpen = ref(false)
  const search = ref('')

  const domainOpen = ref(false)
  const domainFormEl = ref(null)
  const domain = reactive({ address: '' })
  const domainErrors = reactive({ address: '' })

  const filtered = computed(() => {
    const query = search.value.trim().toLowerCase()
    if (!query) return domains.value
    return domains.value.filter((option) => option.label.includes(query))
  })

  watch(workloadOpen, (open) => {
    if (!open) return
    Object.assign(workload, { name: '', domains: [] })
    Object.assign(workloadErrors, { name: '', domains: '' })
  })

  watch(domainOpen, (open) => {
    if (!open) return
    domain.address = search.value.trim()
    domainErrors.address = ''
  })

  watch(domainsOpen, (open) => {
    if (!open) search.value = ''
  })

  const onDomains = (value) => {
    workload.domains = value
    workloadErrors.domains = ''
  }

  const openCreateDomain = () => {
    domainOpen.value = true
  }

  const submitWorkload = async () => {
    workloadErrors.name = workload.name.trim() ? '' : 'Enter a name for the workload.'
    workloadErrors.domains = workload.domains.length ? '' : 'Select or create at least one domain.'
    if (workloadErrors.name || workloadErrors.domains) {
      await nextTick()
      focusFirstInvalid(workloadFormEl.value)
      return
    }
    toast.success(`Workload "${workload.name.trim()}" added.`)
    workloadOpen.value = false
  }

  const submitDomain = async () => {
    const address = domain.address.trim().toLowerCase()
    domainErrors.address = address ? '' : 'Enter the address of the domain.'
    if (!domainErrors.address && domains.value.some((option) => option.label === address)) {
      domainErrors.address = 'This domain already exists. Select it in the list.'
    }
    if (domainErrors.address) {
      await nextTick()
      focusFirstInvalid(domainFormEl.value)
      return
    }
    const value = `domain-${domains.value.length + 1}`
    domains.value = [...domains.value, { value, label: address }]
    onDomains([...workload.domains, value])
    toast.success(`Domain "${address}" created.`)
    domainOpen.value = false
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  useShortcuts({
    keys: 'meta+enter',
    label: 'Add workload',
    group: 'Drawer',
    element: workloadFormEl,
    when: () => workloadOpen.value,
    handler: () => workloadFormEl.value?.requestSubmit()
  })

  useShortcuts({
    keys: 'meta+enter',
    label: 'Create domain',
    group: 'Drawer',
    element: domainFormEl,
    when: () => domainOpen.value,
    handler: () => domainFormEl.value?.requestSubmit()
  })
</script>

<template>
  <Toaster position="bottom-end" />

  <Drawer
    v-model:open="workloadOpen"
    side="end"
    size="large"
  >
    <Drawer.Trigger>
      <Button
        label="Add workload"
        icon="az az-plus"
        variant="outline"
        size="medium"
      />
    </Drawer.Trigger>
    <Drawer.Content>
      <form
        ref="workloadFormEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-label="Add workload"
        novalidate
        @submit.prevent="submitWorkload"
      >
        <Drawer.Header class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <Drawer.Title>Add workload</Drawer.Title>
            <Drawer.Description>The domains this workload answers on.</Drawer.Description>
          </div>
        </Drawer.Header>
        <Drawer.Body>
          <Field.Group>
            <Field
              required
              :invalid="!!workloadErrors.name"
            >
              <Field.Label>Name</Field.Label>
              <Input
                v-model="workload.name"
                name="workload-name"
                autocomplete="off"
                :spellcheck="false"
                placeholder="acme-store"
                @update:model-value="workloadErrors.name = ''"
              />
              <Field.Error v-if="workloadErrors.name">{{ workloadErrors.name }}</Field.Error>
            </Field>
            <Field
              required
              :invalid="!!workloadErrors.domains"
            >
              <Field.Label>Domains</Field.Label>
              <MultiSelect
                v-model:open="domainsOpen"
                :model-value="workload.domains"
                variant="chips"
                placeholder="Select domains"
                @update:model-value="onDomains"
              >
                <MultiSelect.Trigger />
                <MultiSelect.Content
                  no-match="No domains match the search."
                  action-label="Create domain"
                  @action="openCreateDomain"
                >
                  <template #search>
                    <Input
                      v-model="search"
                      size="small"
                      placeholder="Search"
                      aria-label="Search domains"
                    >
                      <template #leading>
                        <i
                          class="az az-search"
                          aria-hidden="true"
                        />
                      </template>
                    </Input>
                  </template>
                  <MultiSelect.Item
                    v-for="option in filtered"
                    :key="option.value"
                    :value="option.value"
                    >{{ option.label }}</MultiSelect.Item
                  >
                </MultiSelect.Content>
              </MultiSelect>
              <Field.Description>Requests to these addresses reach the workload.</Field.Description>
              <Field.Error v-if="workloadErrors.domains">{{ workloadErrors.domains }}</Field.Error>
            </Field>
          </Field.Group>
        </Drawer.Body>
        <Drawer.Footer>
          <Button
            type="button"
            label="Cancel"
            variant="outline"
            size="medium"
            @click="workloadOpen = false"
          />
          <Button
            type="submit"
            variant="primary"
            size="medium"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            Add workload
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </Drawer.Footer>
      </form>
    </Drawer.Content>
  </Drawer>

  <Drawer
    v-model:open="domainOpen"
    side="end"
    size="medium"
  >
    <Drawer.Content>
      <form
        ref="domainFormEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-label="Create domain"
        novalidate
        @submit.prevent="submitDomain"
      >
        <Drawer.Header class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <Drawer.Title>Create domain</Drawer.Title>
            <Drawer.Description>
              Once saved, it is selected in the workload you are adding.
            </Drawer.Description>
          </div>
        </Drawer.Header>
        <Drawer.Body>
          <Field
            required
            :invalid="!!domainErrors.address"
          >
            <Field.Label>Address</Field.Label>
            <Input
              v-model="domain.address"
              name="domain-address"
              autocomplete="off"
              :spellcheck="false"
              placeholder="shop.example.com"
              @update:model-value="domainErrors.address = ''"
            />
            <Field.Description>The hostname you own, without the protocol.</Field.Description>
            <Field.Error v-if="domainErrors.address">{{ domainErrors.address }}</Field.Error>
          </Field>
        </Drawer.Body>
        <Drawer.Footer>
          <Button
            type="button"
            label="Cancel"
            variant="outline"
            size="medium"
            @click="domainOpen = false"
          />
          <Button
            type="submit"
            variant="primary"
            size="medium"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            Create domain
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </Drawer.Footer>
      </form>
    </Drawer.Content>
  </Drawer>
</template>
