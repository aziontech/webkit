<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, ref, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleProjects, sampleSelected } from '../blocks/create-resource-picker.sample'
  import CreateResourcePicker, {
    type ResourcePickerMode
  } from '../blocks/create-resource-picker.vue'
  import { useDemoState } from '../lib/demo-state'
  import { createResource, findResource, updateResource, workloads } from '../lib/store'

  const router = useRouter()
  const selected = ref(sampleSelected)
  const { state } = useDemoState()
  const projects = computed(() => (state.value === 'empty' ? [] : sampleProjects))
  const source = ref<ResourcePickerMode>('existing')
  const mode = computed<ResourcePickerMode>({
    get: () => (projects.value.length ? source.value : 'new'),
    set: (next) => (source.value = next)
  })
  const name = ref('')
  const nameError = ref('')
  const formEl = ref<HTMLFormElement | null>(null)
  watch(name, () => {
    nameError.value = ''
  })
  const loading = ref(false)
  const importing = ref(false)
  let loadTimer: ReturnType<typeof setTimeout> | undefined

  const chosenLabel = computed(
    () => sampleProjects.find((project) => project.value === selected.value)?.label ?? ''
  )

  const onLoadMore = () => {
    loading.value = true
    clearTimeout(loadTimer)
    loadTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

  const finish = (label: string, outcome: string) => {
    importing.value = true
    setTimeout(() => {
      importing.value = false
      const existing = findResource(label)
      if (existing) updateResource(existing.id, { workload: true })
      else createResource({ name: label, domain: `${label}.example.com`, dnssec: false })
      toast.success(`${label} ${outcome}.`, { closable: true })
      router.push('/console/workloads')
    }, 700)
  }

  const onCreate = () => {
    const project = name.value.trim()
    nameError.value = !project
      ? 'Enter a name for the project.'
      : !NAME_PATTERN.test(project)
        ? 'Use lowercase letters, numbers, and hyphens.'
        : findResource(project)
          ? `${project} already exists. Enter another name.`
          : ''
    if (nameError.value) void focusFirstInvalid(formEl.value)
    else finish(project, 'created')
  }

  const onImport = () => {
    const label = chosenLabel.value
    if (!label) toast.info('Select a project to import.')
    else if (workloads.value.some((workload) => workload.name === label))
      toast.info(`${label} is already in your workloads.`, {
        closable: true,
        actions: [{ label: 'Open workloads', onClick: () => router.push('/console/workloads') }]
      })
    else finish(label, 'imported')
  }
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
      <PageHeader
        title="Import a project"
        description="Bind an existing project to this service, or create a new one with it."
      />
      <section
        class="layout-section-start flex flex-col items-start gap-(--layout-group-gap) pb-(--layout-section-gap)"
      >
        <CreateResourcePicker
          v-model="selected"
          v-model:mode="mode"
          :projects="projects"
          :loading="loading || state === 'loading'"
          @load-more="onLoadMore"
          @create="onCreate"
        >
          <template #create="{ create }">
            <form
              ref="formEl"
              class="flex flex-col items-start gap-(--spacing-md)"
              novalidate
              @submit.prevent="create"
            >
              <Field
                required
                :invalid="!!nameError"
              >
                <Field.Label>Name</Field.Label>
                <Input
                  v-model="name"
                  size="large"
                  placeholder="my-project"
                />
                <Field.Error v-if="nameError">{{ nameError }}</Field.Error>
                <Field.Description v-else>
                  Lowercase letters, numbers, and hyphens.
                </Field.Description>
              </Field>
              <Button
                type="submit"
                label="Create project"
                variant="primary"
                size="medium"
                :loading="importing"
              />
            </form>
          </template>
        </CreateResourcePicker>
        <Button
          v-if="mode === 'existing'"
          label="Import project"
          variant="primary"
          size="medium"
          :loading="importing"
          @click="onImport"
        />
      </section>
    </div>
  </div>
</template>
