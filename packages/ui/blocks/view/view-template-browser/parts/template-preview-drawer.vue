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

  import { categoryLabel, FRAMEWORKS, MARKS } from '../lib/template-catalog'
  import type { TemplateBrowserTemplate } from '../view-template-browser.vue'

  export interface TemplatePreviewDrawerProps {
    /** The template the drawer previews. */
    template: TemplateBrowserTemplate
  }

  defineProps<TemplatePreviewDrawerProps>()

  const open = defineModel<boolean>('open', { default: false })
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
            aria-label="Template details"
          >
            <KeyValueList.Item label="Framework">{{
              FRAMEWORKS[template.framework]
            }}</KeyValueList.Item>
            <KeyValueList.Item label="Category">{{
              categoryLabel(template.category)
            }}</KeyValueList.Item>
            <KeyValueList.Item label="Repository"
              ><bdi>{{ template.repository }}</bdi></KeyValueList.Item
            >
            <KeyValueList.Item label="Updated">{{ template.updated }}</KeyValueList.Item>
          </KeyValueList>

          <section
            class="flex flex-col gap-(--layout-group-gap)"
            aria-labelledby="template-readme"
          >
            <h3
              id="template-readme"
              class="text-heading-2xs text-(--text-default)"
            >
              README
            </h3>
            <Card>
              <template #default>
                <DocProse>
                  <p>{{ template.description }}</p>
                  <h4>Deploy</h4>
                  <p>
                    Deploy creates a copy of this repository in your Git account, builds it and
                    publishes it. Every push to the main branch deploys again.
                  </p>
                  <h4>Run it locally</h4>
                  <pre><code>npm install
npm run dev</code></pre>
                  <h4>Settings</h4>
                  <ul>
                    <li>The build command and the output folder are read from the project.</li>
                    <li>Environment variables can be added after the first deploy.</li>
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
            label="View repository"
            aria-label="View repository (opens in a new tab)"
            icon="az az-external-link"
            icon-position="trailing"
            variant="outline"
            size="medium"
            :href="`https://example.com/${template.repository}`"
            target="_blank"
          />
          <Button
            label="Deploy"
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
