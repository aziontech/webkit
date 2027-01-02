<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import FileSize from '@aziontech/ui/file-size'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { useShortcuts } from '@aziontech/ui/use-shortcuts'
  import { computed, ref, watch } from 'vue'

  import CreateDeployTemplate, {
    type DeployTemplateLabels,
    type DeployTemplateTemplate
  } from '../create-deploy-template.vue'
  import { DEPLOY_TEMPLATE_COPY, type DeployTemplateCopy } from '../deploy-template-copy'
  import type { DeployUploadFile } from '../types'
  import { useSeededValues } from '../use-seeded-values'
  import BuildPresetField from './build-preset-field.vue'
  import DeployFooter from './deploy-footer.vue'
  import DeployHeading from './deploy-heading.vue'
  import DiscardDialog from './discard-dialog.vue'

  /** What Deploy hands the page. */
  export interface UploadPageSubmission {
    /** The project the files are deployed to. */
    projectName: string
    /** The build preset; empty for a static project. */
    preset: string
    /** The file served at the root of a static project; empty when a preset builds it. */
    root: string
  }

  export interface UploadPageProps {
    /** The uploaded project: its name in the preview card and the last crumb. Left out, the name of `folder`; with neither, the page says there is nothing to deploy. */
    template?: DeployTemplateTemplate
    /** The files of the folder. */
    files?: DeployUploadFile[]
    /** The name of the folder, the one the project name starts with. Left out, the name of `template`. */
    folder?: string
    /** The preset found in the files, the one the select starts on; empty asks for a root file. */
    detectedPreset?: string
    /** The signed-in account, the avatar label; empty, a neutral avatar. */
    account?: string
    /** Photo URL of the signed-in account; replaces the initials. */
    accountSrc?: string
    /** Where the brand in the header links. Left out, the page's own. */
    homeHref?: string
    /** Where the first crumb leads. */
    crumbHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeployTemplateLabels
  }

  const props = withDefaults(defineProps<UploadPageProps>(), {
    template: undefined,
    files: () => [],
    folder: '',
    detectedPreset: '',
    account: '',
    accountSrc: '',
    homeHref: undefined,
    crumbHref: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Back to Creation Center was pressed and the person agreed to leave an edited form. */
    back: [event: MouseEvent | KeyboardEvent]
    /** The account button was pressed. */
    account: [event: MouseEvent]
    /** Browse templates was pressed. */
    browse: [event: MouseEvent]
    /** Deploy was pressed with a project name and a preset or a root file. */
    deploy: [event: MouseEvent | KeyboardEvent, submission: UploadPageSubmission]
  }>()

  const copy = computed<DeployTemplateCopy>(() => ({ ...DEPLOY_TEMPLATE_COPY, ...props.labels }))

  const FILE_LIMIT = 100
  const project = computed<DeployTemplateTemplate | undefined>(
    () =>
      props.template ??
      (props.folder ? { name: props.folder, description: '', icon: 'az az-folder' } : undefined)
  )
  const folderName = computed(() => props.folder || (project.value?.name ?? ''))

  const { formatNumber, formatFileSize } = useLocale()

  const countFormat = (value: number) => formatNumber(value)

  const totalBytes = computed(() => props.files.reduce((sum, file) => sum + file.bytes, 0))
  const folderSummary = computed(
    () =>
      `${folderName.value}: ${copy.value.fileCount(countFormat(props.files.length), props.files.length)}, ${formatFileSize(totalBytes.value)}`
  )
  const shownFiles = computed(() => props.files.slice(0, FILE_LIMIT))
  const hiddenFileCount = computed(() => props.files.length - shownFiles.value.length)

  const rootOptions = computed(() =>
    props.files
      .filter((file) => !file.path.includes('/'))
      .map((file) => ({ label: file.path, value: file.path }))
  )

  const { values: draft, seed } = useSeededValues(() => ({
    projectName: folderName.value,
    preset: props.detectedPreset,
    root: ''
  }))

  const canDeploy = computed(
    () => Boolean(draft.projectName.trim()) && Boolean(draft.preset || draft.root)
  )

  const guard = useLeaveGuard(() => draft)

  watch(seed, (next) => guard.commit({ ...next }))

  const onLeave = async (event: MouseEvent | KeyboardEvent) => {
    if (await guard.confirmLeave()) emit('back', event)
  }

  const panelEl = ref<HTMLElement | null>(null)

  const deploy = (event: MouseEvent | KeyboardEvent) => {
    if (!canDeploy.value) return
    guard.commit()
    emit('deploy', event, {
      projectName: draft.projectName.trim(),
      preset: draft.preset,
      root: draft.preset ? '' : draft.root
    })
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.deploy,
    group: () => copy.value.shortcutGroup,
    element: panelEl,
    when: () => canDeploy.value,
    handler: deploy
  })

  useEntryFocus(() =>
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
    :template="project"
    :account="account"
    :account-src="accountSrc"
    :home-href="homeHref"
    :crumb-href="crumbHref"
    :labels="labels"
    @back="onLeave"
    @account="(event: MouseEvent) => emit('account', event)"
    @browse="(event: MouseEvent) => emit('browse', event)"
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
                  v-model="draft.projectName"
                  size="large"
                  :placeholder="copy.projectNamePlaceholder"
                />
              </Field>
              <BuildPresetField
                v-model="draft.preset"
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
                    class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface)"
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
                        :class="file.glyph ?? 'az az-file'"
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
                v-if="!draft.preset"
                required
              >
                <Field.Label>{{ copy.rootLabel }}</Field.Label>
                <Select
                  :options="rootOptions"
                  v-model="draft.root"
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
        @click="(event: MouseEvent) => emit('browse', event)"
      />
    </div>
  </CreateDeployTemplate>
  <DiscardDialog
    data-block="create/create-deploy-template"
    :guard="guard"
    data-testid="unsaved-changes-dialog"
  />
</template>
