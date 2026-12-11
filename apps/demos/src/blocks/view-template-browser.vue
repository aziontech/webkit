<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import { sampleTemplates } from './view-template-browser.sample'
  import { CATEGORIES, FRAMEWORKS } from './view-template-browser.template-catalog'
  import TemplateLoadingSection from './view-template-browser-template-loading-section.vue'
  import TemplatePreviewDrawer from './view-template-browser-template-preview-drawer.vue'
  import TemplateSection from './view-template-browser-template-section.vue'

  /** Where a template is grouped in the catalog. */
  export type TemplateBrowserCategory = 'frameworks' | 'starters' | 'functions'

  /** The framework a template is built on, shown as its badge and in the preview. */
  export type TemplateBrowserFramework =
    'next' | 'astro' | 'nuxt' | 'angular' | 'hugo' | 'vite' | 'hono' | 'javascript'

  /** One template of the catalog. */
  export interface TemplateBrowserTemplate {
    /** Stable slug, passed to the deploy flow. */
    id: string
    /** The name on the tile and the drawer title. */
    title: string
    /** The section the tile is listed in. */
    category: TemplateBrowserCategory
    /** The framework badge and fact. */
    framework: TemplateBrowserFramework
    /** Icon classes of the framework mark. */
    icon: string
    /** One sentence on the tile and in the preview. */
    description: string
    /** When the template changed last, as display text. */
    updated: string
    /** Repository path, linked from View repository. */
    repository: string
  }

  export interface TemplateBrowserProps {
    /** The catalog; filtered in the browser. Left out, the sample renders. */
    templates?: TemplateBrowserTemplate[]
    /** The catalog is loading: the filter disables and skeleton tiles hold the layout. */
    loading?: boolean
    /** Why the catalog could not load, shown in the danger alert with Retry. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** Id of the template whose preview starts open. */
    defaultPreview?: string
  }

  const props = withDefaults(defineProps<TemplateBrowserProps>(), {
    templates: undefined,
    loading: false,
    error: '',
    defaultText: '',
    defaultPreview: ''
  })

  const emit = defineEmits<{
    select: [event: MouseEvent, template: TemplateBrowserTemplate]
    retry: [event: MouseEvent]
  }>()

  defineSlots<{
    /** The page header; left out, the block's own title, description and Documentation link. */
    header(): unknown
  }>()

  const templates = computed<TemplateBrowserTemplate[]>(
    () => props.templates ?? (props.loading || props.error ? [] : sampleTemplates)
  )
  const blocked = computed(() => props.loading || props.error !== '')

  const properties = [
    { key: 'title', label: 'Name' },
    {
      key: 'category',
      label: 'Category',
      options: CATEGORIES.map((category) => ({ value: category.id, label: category.label }))
    },
    {
      key: 'framework',
      label: 'Framework',
      options: Object.entries(FRAMEWORKS).map(([value, label]) => ({ value, label }))
    }
  ]

  const { items, propertyFilterProps, status, clearFilters } = useCollection({
    items: templates,
    filtering: { fields: ['title', 'description'] },
    propertyFiltering: {
      properties,
      defaultQuery: {
        tokens: props.defaultText ? [{ operator: ':', value: props.defaultText }] : [],
        operation: 'and'
      }
    },
    url: true
  })

  const sections = computed(() =>
    CATEGORIES.map((category) => ({
      ...category,
      items: items.value.filter((item) => item.category === category.id)
    })).filter((section) => section.items.length)
  )

  const loadingSections = [
    { tiles: 6, id: 'frameworks' },
    { tiles: 3, id: 'starters' }
  ]

  const initial = templates.value.find((item) => item.id === props.defaultPreview)
  const selected = ref<TemplateBrowserTemplate | undefined>(initial ?? templates.value[0])
  const previewOpen = ref(initial !== undefined)
  const openPreview = (event: MouseEvent, item: TemplateBrowserTemplate) => {
    selected.value = item
    previewOpen.value = true
    emit('select', event, item)
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <slot name="header">
        <PageHeader
          title="Templates"
          description="Start a project from a template and deploy it in a few steps."
        >
          <template #actions>
            <Button
              label="Documentation"
              aria-label="Documentation (opens in a new tab)"
              icon="az az-book"
              variant="outline"
              size="medium"
              href="https://example.com/docs/templates"
              target="_blank"
            />
          </template>
        </PageHeader>
      </slot>

      <section
        class="@container/templates layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)"
        :aria-busy="loading || undefined"
        :aria-label="loading ? 'Loading templates' : undefined"
      >
        <PropertyFilter
          v-bind="propertyFilterProps"
          placeholder="Search templates"
          aria-label="Search templates"
          :disabled="blocked"
        />

        <Transition
          mode="out-in"
          enter-active-class="animate-content-enter motion-reduce:animate-none"
        >
          <div
            v-if="loading"
            class="flex min-w-0 flex-col gap-(--layout-section-gap)"
          >
            <TemplateLoadingSection
              v-for="section in loadingSections"
              :key="section.id"
              :tiles="section.tiles"
            />
          </div>

          <div
            v-else-if="error"
            class="flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)"
          >
            <Alert
              severity="danger"
              :label="error"
              action-label="Retry"
              @action="(event: MouseEvent) => emit('retry', event)"
            />
            <EmptyState
              size="medium"
              class="flex-1"
              icon="az az-layout-grid"
              title="Templates are unavailable"
              description="The catalog shows here once it loads. You can still deploy from your own repository."
            >
              <template #actions>
                <Button
                  label="Import from Git"
                  icon="az az-github"
                  variant="secondary"
                  size="small"
                  href="/create/import"
                />
              </template>
            </EmptyState>
          </div>

          <EmptyState
            v-else-if="status === 'no-match'"
            size="medium"
            class="flex-1"
            icon="az az-filter-off"
            title="No matching templates"
            description="No template matches this search. Remove a filter to widen the results."
          >
            <template #actions>
              <Button
                label="Clear filters"
                variant="outline"
                size="small"
                @click="clearFilters"
              />
            </template>
          </EmptyState>

          <div
            v-else
            class="flex min-w-0 flex-col gap-(--layout-section-gap)"
          >
            <TemplateSection
              v-for="section in sections"
              :key="section.id"
              :category="section.id"
              :label="section.label"
              :items="section.items"
              @select="openPreview"
            />
          </div>
        </Transition>
      </section>
    </div>

    <TemplatePreviewDrawer
      v-if="selected"
      v-model:open="previewOpen"
      :template="selected"
    />
  </div>
</template>
