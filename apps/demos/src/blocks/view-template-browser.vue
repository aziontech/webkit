<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import ListState from '@aziontech/ui/list-state'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref, watch } from 'vue'

  import { sampleTemplates } from './view-template-browser.sample'
  import { TEMPLATE_BROWSER_COPY, type TemplateBrowserCopy } from './view-template-browser.template-browser-copy'
  import { categoriesOf, FRAMEWORKS } from './view-template-browser.template-catalog'
  import TemplateLoadingSection from './view-template-browser-template-loading-section.vue'
  import TemplatePreviewDrawer from './view-template-browser-template-preview-drawer.vue'
  import TemplateSection from './view-template-browser-template-section.vue'

  /** Where a template is grouped in the catalog. */
  export type TemplateBrowserCategory = 'frameworks' | 'starters' | 'functions'

  /** The framework a template is built on, shown as its badge and in the preview. */
  export type TemplateBrowserFramework =
    | 'next'
    | 'astro'
    | 'nuxt'
    | 'angular'
    | 'hugo'
    | 'vite'
    | 'hono'
    | 'javascript'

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
    /** Repository path, shown as a fact. */
    repository: string
    /** Address View repository opens; left out, the action is not shown. */
    repositoryUrl?: string
  }

  /** The page's copy; any key replaces the English default. */
  export type TemplateBrowserLabels = Partial<TemplateBrowserCopy>

  export interface TemplateBrowserProps {
    /** The catalog; filtered in the browser. Left out, the sample renders. */
    templates?: TemplateBrowserTemplate[]
    /** The catalog is loading: the filter disables and skeleton tiles hold the layout. */
    loading?: boolean
    /** Why the catalog could not load, shown in the danger alert with Try again. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** Id of the template whose preview starts open. */
    defaultPreview?: string
    /** Where Import from Git leads when the catalog could not load. */
    importHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: TemplateBrowserLabels
  }

  const props = withDefaults(defineProps<TemplateBrowserProps>(), {
    templates: undefined,
    loading: false,
    error: '',
    defaultText: '',
    defaultPreview: '',
    importHref: '/create/import',
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent, template: TemplateBrowserTemplate]
    retry: [event: MouseEvent]
  }>()

  defineSlots<{
    /** The catalog's page header; left out, the block's own title, description and Documentation link. */
    header(): unknown
    /** The previewed template's README, in the documentation type scale; left out, the preview of your own templates shows no README. */
    readme(props: { template: TemplateBrowserTemplate }): unknown
  }>()

  const copy = computed<TemplateBrowserCopy>(() => ({ ...TEMPLATE_BROWSER_COPY, ...props.labels }))

  const templates = computed<TemplateBrowserTemplate[]>(
    () => props.templates ?? (props.loading || props.error ? [] : sampleTemplates)
  )
  const blocked = computed(() => props.loading || props.error !== '')

  const properties = computed(() => [
    { key: 'title', label: copy.value.propertyName },
    {
      key: 'category',
      label: copy.value.propertyCategory,
      options: categoriesOf(copy.value).map((category) => ({
        value: category.id,
        label: category.label
      }))
    },
    {
      key: 'framework',
      label: copy.value.propertyFramework,
      options: Object.entries(FRAMEWORKS).map(([value, label]) => ({ value, label }))
    }
  ])

  const { items, propertyFilterProps, status, filtersActive, clearFilters } = useCollection({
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
    categoriesOf(copy.value)
      .map((category) => ({
        ...category,
        items: items.value.filter((item) => item.category === category.id)
      }))
      .filter((section) => section.items.length)
  )

  const loadingSections = [
    { tiles: 6, id: 'frameworks' },
    { tiles: 3, id: 'starters' }
  ]

  const defaultTemplate = () => templates.value.find((item) => item.id === props.defaultPreview)
  const initial = defaultTemplate()
  const selected = ref<TemplateBrowserTemplate | undefined>(initial ?? templates.value[0])
  const previewOpen = ref(initial !== undefined)
  if (props.defaultPreview && !templates.value.length) {
    const stop = watch(templates, (loaded) => {
      if (!loaded.length) return
      stop()
      selected.value = defaultTemplate()
      previewOpen.value = selected.value !== undefined
    })
  }
  const openPreview = (event: MouseEvent, item: TemplateBrowserTemplate) => {
    selected.value = item
    previewOpen.value = true
    emit('select', event, item)
  }
</script>

<template>
  <div
    data-block="view/view-template-browser"
    class="layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <slot name="header">
        <PageHeader
          :title="copy.title"
          :description="copy.description"
        >
          <template #actions>
            <Button
              :label="copy.documentation"
              :aria-label="copy.documentationAriaLabel"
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
        :aria-label="loading ? copy.loadingAriaLabel : undefined"
      >
        <PropertyFilter
          v-bind="propertyFilterProps"
          :placeholder="copy.searchPlaceholder"
          :aria-label="copy.searchAriaLabel"
          :disabled="blocked"
        />

        <Transition
          mode="out-in"
          enter-active-class="animate-content-enter motion-reduce:animate-none"
        >
          <div
            v-if="loading || (!error && status === 'no-match')"
            class="flex flex-1 flex-col justify-center"
          >
            <ListState
              class="flex-1"
              size="medium"
              :loading="loading"
              :loading-label="copy.loadingAriaLabel"
              :count="items.length"
              :filtered="filtersActive"
              :no-match="copy.noMatchTitle"
              :no-match-description="copy.noMatchDescription"
            >
              <template #loading>
                <div class="flex min-w-0 flex-col gap-(--layout-section-gap)">
                  <TemplateLoadingSection
                    v-for="section in loadingSections"
                    :key="section.id"
                    :tiles="section.tiles"
                  />
                </div>
              </template>
              <template #no-match-actions>
                <Button
                  :label="copy.clearFilters"
                  variant="secondary"
                  size="small"
                  @click="clearFilters"
                />
              </template>
            </ListState>
          </div>

          <div
            v-else-if="error"
            class="flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)"
          >
            <Alert
              severity="danger"
              :label="error"
              :action-label="copy.retry"
              @action="(event: MouseEvent) => emit('retry', event)"
            />
            <EmptyState
              size="medium"
              class="flex-1"
              icon="az az-layout-grid"
              :title="copy.unavailableTitle"
              :description="copy.unavailableDescription"
            >
              <template #actions>
                <Button
                  :label="copy.importFromGit"
                  icon="az az-github"
                  variant="secondary"
                  size="small"
                  :href="importHref"
                />
              </template>
            </EmptyState>
          </div>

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
      :show-readme="!props.templates || Boolean($slots.readme)"
      :labels="labels"
    >
      <template
        v-if="$slots.readme"
        #readme="slotProps"
      >
        <slot
          name="readme"
          v-bind="slotProps"
        />
      </template>
    </TemplatePreviewDrawer>
  </div>
</template>
