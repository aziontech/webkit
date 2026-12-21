<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleProjects, sampleSelected } from '../blocks/create-resource-picker.sample'
  import CreateResourcePicker, {
    type ResourcePickerMode
  } from '../blocks/create-resource-picker.vue'
  import { useDemoState } from '../lib/demo-state'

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

  const finish = (label: string) => {
    importing.value = true
    setTimeout(() => {
      importing.value = false
      toast.success(`${label} imported.`, { closable: true })
      router.push('/console/workloads')
    }, 700)
  }

  const onCreate = () => {
    const project = name.value.trim()
    nameError.value = project ? '' : 'Enter a name for the project.'
    if (project) finish(project)
  }

  const onImport = () => {
    if (chosenLabel.value) finish(chosenLabel.value)
    else toast.info('Select a project to import.')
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
              class="flex flex-col items-start gap-(--spacing-md)"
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
                <Field.Description>
                  {{ nameError || 'Lowercase letters, numbers, and hyphens.' }}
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
