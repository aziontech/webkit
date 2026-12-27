<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import ListState from '@aziontech/ui/list-state'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { onRadioListKeydown, radioListTabIndex } from '@aziontech/ui/utils/radio-list'
  import { computed, reactive } from 'vue'

  import { RESOURCE_PICKER_COPY, type ResourcePickerCopy } from './create-resource-picker.resource-picker-copy'
  import { usePagedList } from './create-resource-picker.use-paged-list'
  import PickerFirstPage from './create-resource-picker-picker-first-page.vue'
  import PickerWireRows from './create-resource-picker-picker-wire-rows.vue'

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

          <div class="border-t border-(--border-default)">
            <PickerFirstPage v-if="projectPicker.firstPage" />
            <template v-else>
              <div
                role="radiogroup"
                :aria-label="copy.projectsLabel"
              >
                <Item.List>
                  <Item
                    v-for="option in projectPicker.visible"
                    :key="option.value"
                    size="small"
                    clickable
                    role="radio"
                    @keydown="onRadioListKeydown"
                    :aria-checked="option.value === projectPicker.chosen"
                    :tabindex="
                      radioListTabIndex(
                        option.value,
                        projectPicker.chosen,
                        projectPicker.visible.map((entry) => entry.value)
                      )
                    "
                    @click="projectPicker.chosen = option.value"
                  >
                    <Item.Media>
                      <span
                        class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
                      >
                        <i
                          class="az az-box text-body-md leading-none text-(--text-default)"
                          aria-hidden="true"
                        />
                      </span>
                    </Item.Media>
                    <Item.Content>
                      <Item.Title>{{ option.label }}</Item.Title>
                      <Item.Description>{{ option.description }}</Item.Description>
                    </Item.Content>
                    <Item.Actions>
                      <i
                        v-if="option.value === projectPicker.chosen"
                        class="az az-circle-on shrink-0 text-(--text-default)"
                        aria-hidden="true"
                      />
                      <i
                        v-else
                        class="az az-circle shrink-0 text-(--text-muted)"
                        aria-hidden="true"
                      />
                    </Item.Actions>
                  </Item>

                  <PickerWireRows
                    v-if="projectPicker.loading"
                    :count="projectPicker.nextBatch"
                  />
                </Item.List>
              </div>

              <div class="px-(--spacing-sm) py-(--spacing-2xs) empty:hidden">
                <ListState
                  size="small"
                  :count="projectPicker.visible.length"
                  :filtered="Boolean(projectPicker.query.trim())"
                  :no-match="copy.projectNoMatch(projectPicker.query)"
                  :more-rows="projectPicker.remaining > 0"
                  :loading-more="projectPicker.loading"
                  @load-more="projectPicker.loadMore"
                />
              </div>
            </template>
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>
