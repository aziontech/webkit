<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import EmptyState from '@aziontech/ui/empty-state'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { computed, ref, watch } from 'vue'

  import { QUERY_EDITOR_COPY, type QueryEditorCopy } from './view-query-editor.query-editor-copy'
  import { type QueryEditorTemplate, sampleTemplates } from './view-query-editor.sample'

  export interface TemplatesDrawerProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<QueryEditorCopy>
  }

  const props = withDefaults(defineProps<TemplatesDrawerProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** A template was picked; carries its SQL. */
    choose: [sql: string]
  }>()

  /** Whether the drawer is open. */
  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<QueryEditorCopy>(() => ({ ...QUERY_EDITOR_COPY, ...props.labels }))

  const templateQuery = ref('')
  const filteredTemplates = computed(() => {
    const term = templateQuery.value.trim().toLowerCase()
    if (!term) return sampleTemplates
    return sampleTemplates.filter(
      (template) =>
        template.title.toLowerCase().includes(term) ||
        template.description.toLowerCase().includes(term)
    )
  })
  watch(open, (value) => {
    if (value) templateQuery.value = ''
  })
  const choose = (template: QueryEditorTemplate) => {
    emit('choose', template.sql)
    open.value = false
  }
</script>

<template>
  <Drawer
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerContent>
      <PanelHeader class="w-full">
        <div
          class="flex min-w-0 flex-col gap-(--spacing-2xs) outline-none"
          tabindex="-1"
          data-autofocus
        >
          <DrawerTitle>{{ copy.templatesTitle }}</DrawerTitle>
          <p class="text-body-sm text-(--text-muted)">{{ copy.templatesDescription }}</p>
        </div>
      </PanelHeader>

      <PanelBody>
        <div class="flex flex-col gap-(--spacing-md)">
          <Input
            v-model="templateQuery"
            size="large"
            class="w-full"
            :placeholder="copy.searchTemplatesPlaceholder"
            :aria-label="copy.searchTemplatesAriaLabel"
          >
            <template #leading>
              <i
                class="az az-search"
                aria-hidden="true"
              />
            </template>
          </Input>

          <div
            v-if="filteredTemplates.length"
            class="grid grid-cols-1 gap-(--spacing-sm) md:grid-cols-2"
          >
            <Item
              v-for="template in filteredTemplates"
              :key="template.title"
              variant="outline"
              clickable
              @click="choose(template)"
            >
              <Item.Media>
                <i
                  :class="template.icon"
                  class="text-(--text-muted)"
                  aria-hidden="true"
                />
              </Item.Media>
              <Item.Content>
                <Item.Title>{{ template.title }}</Item.Title>
                <Item.Description>{{ template.description }}</Item.Description>
              </Item.Content>
            </Item>
          </div>

          <EmptyState
            v-else
            size="small"
            icon="az az-search"
            :title="copy.noTemplatesMatch(templateQuery)"
            :description="copy.noTemplatesDescription"
          >
            <template #actions>
              <Button
                :label="copy.clearSearch"
                variant="outline"
                size="small"
                @click="templateQuery = ''"
              />
            </template>
          </EmptyState>
        </div>
      </PanelBody>
    </DrawerContent>
  </Drawer>
</template>
