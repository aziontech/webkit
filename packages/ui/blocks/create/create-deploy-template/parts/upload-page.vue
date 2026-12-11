<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import FileSize from '@aziontech/ui/file-size'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { useShortcuts } from '@aziontech/ui/use-shortcuts'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { computed, onMounted, ref } from 'vue'

  import CreateDeployTemplate, { type DeployTemplateLabels } from '../create-deploy-template.vue'
  import { DEPLOY_TEMPLATE_COPY, type DeployTemplateCopy } from '../deploy-template-copy'
  import { sampleUploadedProject } from '../sample'
  import BuildPresetField from './build-preset-field.vue'
  import DeployFooter from './deploy-footer.vue'
  import DeployHeading from './deploy-heading.vue'
  import DiscardDialog from './discard-dialog.vue'

  interface ProjectFile {
    path: string
    bytes: number
    glyph: string
  }

  const files: ProjectFile[] = [
    { path: 'about.html', bytes: 4301, glyph: 'az az-code' },
    { path: 'pricing.html', bytes: 6963, glyph: 'az az-code' },
    { path: 'robots.txt', bytes: 68, glyph: 'az az-file' },
    { path: 'assets/app.js', bytes: 31744, glyph: 'az az-code' },
    { path: 'assets/logo.svg', bytes: 2150, glyph: 'az az-image' },
    { path: 'assets/styles.css', bytes: 12698, glyph: 'az az-palette' },
    { path: 'images/hero.webp', bytes: 188928, glyph: 'az az-image' }
  ]

  export interface UploadPageProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeployTemplateLabels
  }

  const props = withDefaults(defineProps<UploadPageProps>(), { labels: () => ({}) })

  const copy = computed<DeployTemplateCopy>(() => ({ ...DEPLOY_TEMPLATE_COPY, ...props.labels }))

  const FILE_LIMIT = 100
  const folderName = 'acme-landing'

  const { formatNumber, formatFileSize } = useLocale()

  const countFormat = (value: number) => formatNumber(value)

  const totalBytes = files.reduce((sum, file) => sum + file.bytes, 0)
  const folderSummary = computed(
    () =>
      `${folderName} · ${copy.value.fileCount(countFormat(files.length), files.length)} · ${formatFileSize(totalBytes)}`
  )
  const shownFiles = files.slice(0, FILE_LIMIT)
  const hiddenFileCount = files.length - shownFiles.length

  const rootOptions = files
    .filter((file) => !file.path.includes('/'))
    .map((file) => ({ label: file.path, value: file.path }))

  const detectedPreset = ''
  const projectName = ref('acme-landing')
  const preset = ref(detectedPreset)
  const root = ref('')

  const canDeploy = computed(
    () => Boolean(projectName.value.trim()) && (Boolean(preset.value) || Boolean(root.value))
  )

  const guard = useUnsavedChanges(() => ({
    projectName: projectName.value,
    preset: preset.value,
    root: root.value
  }))

  const onLeave = () => guard.confirmLeave()

  const panelEl = ref<HTMLElement | null>(null)

  const deploy = () => {
    if (canDeploy.value) guard.commit()
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.deploy,
    group: () => copy.value.shortcutGroup,
    element: panelEl,
    when: () => canDeploy.value,
    handler: deploy
  })

  onMounted(() =>
    panelEl.value
      ?.querySelector<HTMLElement>(
        '[role="combobox"], input:not([type="hidden"]), textarea, select'
      )
      ?.focus()
  )

  const FILE_REGION_CLASS =
    'max-h-56 overflow-auto overscroll-contain border-t border-(--border-muted) ' +
    'focus-ring-inset'
</script>

<template>
  <CreateDeployTemplate
    data-block="create/create-deploy-template"
    :crumb="copy.uploadCrumb"
    :template="sampleUploadedProject"
    :labels="labels"
    @back="onLeave"
  >
    <div
      ref="panelEl"
      data-phase="form"
      class="flex w-full flex-col items-center gap-(--spacing-xl)"
    >
      <Card class="w-full">
        <template #default>
          <div class="flex flex-col gap-(--spacing-lg)">
            <DeployHeading
              once
              :labels="labels"
            />

            <div class="grid grid-cols-1 items-start gap-(--spacing-lg) sm:grid-cols-2">
              <Field required>
                <Field.Label>{{ copy.projectName }}</Field.Label>
                <Input
                  v-model="projectName"
                  size="large"
                  :placeholder="copy.projectNamePlaceholder"
                />
              </Field>
              <BuildPresetField
                v-model="preset"
                :detected-preset="detectedPreset"
                :labels="labels"
              />
            </div>

            <h3 class="text-heading-2xs text-(--text-default)">{{ copy.projectFiles }}</h3>
            <div class="flex w-full flex-col gap-(--spacing-lg)">
              <div
                class="overflow-hidden rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface-raised)"
              >
                <div class="flex items-center gap-(--spacing-sm) p-(--spacing-sm)">
                  <span
                    class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface)"
                  >
                    <i
                      class="az az-folder-open text-body-md leading-none text-(--text-default)"
                      aria-hidden="true"
                    />
                  </span>
                  <span class="text-label-md text-(--text-default)">
                    {{ folderSummary }}
                  </span>
                </div>
                <div
                  role="region"
                  tabindex="0"
                  :aria-label="copy.filesIn(folderName)"
                  :class="FILE_REGION_CLASS"
                >
                  <ul
                    class="list-none p-0"
                    :aria-label="copy.filesIn(folderName)"
                  >
                    <li
                      v-for="file in shownFiles"
                      :key="file.path"
                      class="flex items-center gap-(--spacing-sm) px-(--spacing-sm) py-(--spacing-xs)"
                    >
                      <i
                        :class="file.glyph"
                        class="shrink-0 text-body-sm leading-none text-(--text-muted)"
                        aria-hidden="true"
                      />
                      <span
                        class="min-w-0 flex-1 truncate text-body-code-sm text-(--text-default)"
                        :title="file.path"
                      >
                        {{ file.path }}
                      </span>
                      <span class="shrink-0 text-body-xs text-(--text-muted)">
                        <FileSize :bytes="file.bytes" />
                      </span>
                    </li>
                  </ul>
                  <p
                    v-if="hiddenFileCount > 0"
                    class="px-(--spacing-sm) py-(--spacing-xs) text-body-xs text-(--text-muted)"
                  >
                    {{ copy.moreFiles(countFormat(hiddenFileCount)) }}
                  </p>
                </div>
              </div>

              <Field
                v-if="!preset"
                required
              >
                <Field.Label>{{ copy.rootLabel }}</Field.Label>
                <Select
                  :options="rootOptions"
                  v-model="root"
                  size="large"
                  :placeholder="copy.rootPlaceholder"
                >
                  <Select.Trigger />
                  <Select.Content />
                </Select>
                <Field.Description>
                  {{ copy.rootDescription }}
                </Field.Description>
              </Field>
            </div>
          </div>
        </template>

        <template #footer>
          <DeployFooter
            :disabled="!canDeploy"
            :labels="labels"
            @deploy="deploy"
          />
        </template>
      </Card>

      <Button
        :label="copy.browseTemplates"
        variant="outline"
        size="medium"
      />
    </div>
  </CreateDeployTemplate>
  <DiscardDialog
    data-block="create/create-deploy-template"
    :guard="guard"
    data-testid="unsaved-changes-dialog"
  />
</template>
