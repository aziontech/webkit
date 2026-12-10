<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DocProse from '@aziontech/ui/doc-prose'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { computed } from 'vue'

  import { TEMPLATE_BROWSER_COPY, type TemplateBrowserCopy } from '../lib/template-browser-copy'
  import { categoryLabel, FRAMEWORKS, MARKS } from '../lib/template-catalog'
  import type { TemplateBrowserTemplate } from '../view-template-browser.vue'

  export interface TemplatePreviewDrawerProps {
    /** The template the drawer previews. */
    template: TemplateBrowserTemplate
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TemplateBrowserCopy>
  }

  const props = withDefaults(defineProps<TemplatePreviewDrawerProps>(), {
    labels: () => ({})
  })

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<TemplateBrowserCopy>(() => ({ ...TEMPLATE_BROWSER_COPY, ...props.labels }))
</script>

<template>
  <Drawer
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 items-center gap-(--spacing-sm)">
          <span
            class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
          >
            <i
              :class="[template.icon, MARKS[template.framework]]"
              class="text-body-lg leading-none text-(--text-default)"
              aria-hidden="true"
            />
          </span>
          <DrawerTitle>{{ template.title }}</DrawerTitle>
        </div>
      </PanelHeader>

      <PanelBody>
        <div class="flex flex-col gap-(--layout-section-gap)">
          <p class="m-0 text-body-sm text-(--text-muted)">{{ template.description }}</p>

          <KeyValueList
            :columns="2"
            :aria-label="copy.detailsAriaLabel"
          >
            <KeyValueList.Item :label="copy.detailFramework">{{
              FRAMEWORKS[template.framework]
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.detailCategory">{{
              categoryLabel(copy, template.category)
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.detailRepository"
              ><bdi>{{ template.repository }}</bdi></KeyValueList.Item
            >
            <KeyValueList.Item :label="copy.detailUpdated">{{
              template.updated
            }}</KeyValueList.Item>
          </KeyValueList>

          <section
            class="flex flex-col gap-(--layout-group-gap)"
            aria-labelledby="template-readme"
          >
            <h3
              id="template-readme"
              class="text-heading-2xs text-(--text-default)"
            >
              {{ copy.readme }}
            </h3>
            <Card>
              <template #default>
                <DocProse size="small">
                  <h4>{{ copy.readmeDeployTitle }}</h4>
                  <p>{{ copy.readmeDeployBody }}</p>
                  <h4>{{ copy.readmeLocalTitle }}</h4>
                  <pre><code>npm install
npm run dev</code></pre>
                  <h4>{{ copy.readmeSettingsTitle }}</h4>
                  <ul>
                    <li>{{ copy.readmeSettingsBuild }}</li>
                    <li>{{ copy.readmeSettingsEnvironment }}</li>
                  </ul>
                </DocProse>
              </template>
            </Card>
          </section>
        </div>
      </PanelBody>

      <PanelFooter>
        <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
          <Button
            :label="copy.viewRepository"
            :aria-label="copy.viewRepositoryAriaLabel"
            icon="az az-external-link"
            icon-position="trailing"
            variant="outline"
            size="medium"
            :href="`https://example.com/${template.repository}`"
            target="_blank"
          />
          <Button
            :label="copy.deploy"
            icon="az az-cloud-upload"
            variant="primary"
            size="medium"
            :href="`/create/deploy?template=${template.id}`"
          />
        </div>
      </PanelFooter>
    </DrawerContent>
  </Drawer>
</template>
