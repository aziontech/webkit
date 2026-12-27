<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, reactive } from 'vue'

  import { RESOURCE_PICKER_COPY, type ResourcePickerCopy } from './create-resource-picker.resource-picker-copy'
  import { usePagedList } from './create-resource-picker.use-paged-list'
  import PickerOptions from './create-resource-picker-picker-options.vue'

  /** One resource the user can bind. */
  export interface ResourcePickerOption {
    /** Identifier emitted as the selection. */
    value: string
    /** Name shown as the row title. */
    label: string
    /** Secondary fact shown under the name. */
    description?: string
  }

  /** Where the bound resource comes from. */
  export type ResourcePickerMode = 'existing' | 'new'

  /** Copy that replaces the English defaults, key by key. */
  export type ResourcePickerLabels = Partial<ResourcePickerCopy>

  export interface ResourcePickerProps {
    /** The resources that can be bound; searched and paged in the browser. Empty, the card opens on New. */
    projects?: ResourcePickerOption[]
    /** The next page is loading: skeleton rows follow the visible ones and Load more spins. */
    loading?: boolean
    /** The required message shown above the list, or under the Name field in New. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ResourcePickerLabels
  }

  const props = withDefaults(defineProps<ResourcePickerProps>(), {
    projects: () => [],
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Load more was pressed; the next five matches are revealed. */
    'load-more': [event: MouseEvent]
    /** The `#create` slot asked for the app's own create flow. */
    create: [event: Event]
  }>()

  /** The value of the chosen resource. */
  const selected = defineModel<string>()
  /** Whether the user binds an existing resource or creates a new one. */
  const modeModel = defineModel<ResourcePickerMode>('mode')
  /** The name of the resource to create in New. */
  const name = defineModel<string>('name', { default: '' })

  defineSlots<{
    /** Replaces the inline Name field in New; `create(event)` emits `create`, `error` is the required message. */
    create(props: { error: string; create: (event: Event) => void }): unknown
  }>()

  const copy = computed<ResourcePickerCopy>(() => ({ ...RESOURCE_PICKER_COPY, ...props.labels }))

  const projectModes = computed(() => [
    { label: copy.value.existingProject, value: 'existing' },
    { label: copy.value.newProject, value: 'new' }
  ])

  const choosable = computed(() => props.projects.length > 0 || props.loading)

  const mode = computed<ResourcePickerMode>({
    get: () => modeModel.value ?? (choosable.value ? 'existing' : 'new'),
    set: (next) => {
      modeModel.value = next
    }
  })

  const chosen = computed<string>({
    get: () => selected.value ?? '',
    set: (next) => {
      selected.value = next
    }
  })

  const usePicker = () => {
    const loading = computed(() => props.loading)
    const message = computed(() => props.error)
    const { showMore, ...list } = usePagedList(() => props.projects, chosen)

    const loadMore = (event: MouseEvent) => {
      if (loading.value || !list.remaining.value) return
      showMore()
      emit('load-more', event)
    }

    const firstPage = computed(() => loading.value && !props.projects.length)

    return reactive({ ...list, firstPage, chosen, message, loading, loadMore })
  }

  const projectPicker = usePicker()

  const requestCreate = (event: Event) => emit('create', event)
</script>

<template>
  <div
    data-block="create/create-resource-picker"
    class="layout-column-form"
  >
    <Card
      :padded="false"
      :title="copy.projectTitle"
    >
      <template #default>
        <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-md) pb-0">
          <p class="text-body-sm text-(--text-muted)">
            {{ copy.projectIntro }}
          </p>
          <ToggleGroup
            v-if="choosable"
            v-model="mode"
            :options="projectModes"
            size="large"
            fluid
            :aria-label="copy.projectSourceLabel"
          />
          <p
            v-else
            class="text-body-sm text-(--text-muted)"
          >
            {{ copy.noProjectYet }}
          </p>

          <p
            v-if="mode === 'existing'"
            class="text-body-sm text-(--text-muted)"
          >
            {{ copy.existingProjectHint }}
          </p>

          <div
            v-if="mode === 'new'"
            class="pb-(--spacing-md)"
          >
            <slot
              name="create"
              :error="projectPicker.message"
              :create="requestCreate"
            >
              <Field
                required
                :invalid="!!projectPicker.message"
              >
                <Field.Label>{{ copy.nameLabel }}</Field.Label>
                <Input
                  v-model="name"
                  size="large"
                  :placeholder="copy.namePlaceholder"
                />
                <Field.Description>{{ projectPicker.message || copy.nameHint }}</Field.Description>
              </Field>
            </slot>
          </div>
        </div>

        <div
          v-if="mode === 'existing'"
          class="min-w-0 pt-(--spacing-md)"
        >
          <div
            v-if="projectPicker.paged || projectPicker.message"
            :data-field-invalid="projectPicker.message || null"
            class="flex flex-col gap-(--spacing-xs) px-(--spacing-md) pb-(--spacing-md)"
          >
            <Input
              v-if="projectPicker.paged"
              v-model="projectPicker.query"
              size="large"
              class="w-full"
              :placeholder="copy.searchProjects"
              :aria-label="copy.searchProjects"
            >
              <template #leading>
                <i
                  class="az az-search"
                  aria-hidden="true"
                />
              </template>
            </Input>

            <FieldError v-if="projectPicker.message">{{ projectPicker.message }}</FieldError>
          </div>

          <PickerOptions
            v-model="projectPicker.chosen"
            :picker="projectPicker"
            :label="copy.projectsLabel"
            icon="az az-box"
            :no-match="copy.projectNoMatch(projectPicker.query)"
          />
        </div>
      </template>
    </Card>
  </div>
</template>
