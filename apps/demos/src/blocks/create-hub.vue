<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import AppHeader from '@aziontech/ui/app-header'
  import AppHeaderAccount from '@aziontech/ui/app-header-account'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import Button from '@aziontech/ui/button'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { computed, ref, shallowRef } from 'vue'

  import type {
    CreateHubAccount,
    CreateHubRepository,
    CreateHubTemplate,
    CreateHubTemplateSection
  } from './create-hub.types'
  import RepositoryList from './create-hub-repository-list.vue'
  import TemplateGallery from './create-hub-template-gallery.vue'

  export type {
    CreateHubAccount,
    CreateHubRepository,
    CreateHubTemplate,
    CreateHubTemplateSection,
    CreateHubTemplateSectionKind
  } from './create-hub.types'

  export interface CreateHubProps {
    /** The connected GitHub accounts; empty, the connect state shows. */
    accounts?: CreateHubAccount[]
    /** The repositories of the selected scope. Left out, the sample loads and renders. */
    repositories?: CreateHubRepository[]
    /** The template sections. Left out, the sample loads and renders. */
    templates?: CreateHubTemplateSection[]
    /** The time the repository dates count from. Left out, the real time, or the sample clock with the sample repositories. */
    now?: string | number | Date
    /** The GitHub authorization is in flight; Continue with GitHub spins. */
    connecting?: boolean
    /** Why the GitHub connection failed, shown under Continue with GitHub. */
    connectError?: string
    /** The repositories of the selected scope are loading; skeleton rows show. */
    loading?: boolean
    /** Why the repositories failed to load; a danger alert with Retry replaces the list. */
    error?: string
    /** Where Back leads: the page Create was opened from (`?from=`), else Home. */
    backHref?: string
    /** Where the brand leads, the console home. */
    homeHref?: string
    /** Where connected Git providers are managed; left out, the link is not shown. */
    providersHref?: string
    /** The signed-in account shown at the bar's end. */
    accountName?: string
    /** Photo URL of the signed-in account; replaces the initials. */
    accountSrc?: string
    /** The link of a template card; defaults to `/create/templates/<slug>`. */
    templateHref?: (template: CreateHubTemplate) => string
  }

  const props = withDefaults(defineProps<CreateHubProps>(), {
    accounts: () => [],
    repositories: undefined,
    templates: undefined,
    now: undefined,
    connecting: false,
    connectError: '',
    loading: false,
    error: '',
    backHref: '/home',
    homeHref: '/home',
    providersHref: '',
    accountName: 'name@example.com',
    accountSrc: '',
    templateHref: undefined
  })

  const emit = defineEmits<{
    connect: [event: MouseEvent]
    retry: [event: MouseEvent]
    import: [event: MouseEvent, repository: CreateHubRepository]
    upload: [event: Event, files: File[]]
  }>()

  const scope = defineModel<string>('scope', { default: '' })

  const breadcrumb = [{ label: 'Creation Center', active: true }]

  const search = ref('')
  const filePicker = useFilePicker({ multiple: true })
  const folderPicker = useFilePicker({ directory: true })

  const accounts = computed(() => props.accounts)
  const activeScope = computed(() => scope.value || props.accounts[0]?.value || '')
  const sample = shallowRef<typeof import('./create-hub.sample')>()
  if (props.repositories === undefined || props.templates === undefined)
    import('./create-hub.sample').then((module) => (sample.value = module))

  const sampleRepos = computed(() => props.repositories === undefined)
  const repos = computed<CreateHubRepository[]>(
    () =>
      props.repositories ??
      (props.loading || props.error ? [] : (sample.value?.sampleRepositories ?? []))
  )
  const listLoading = computed(
    () => props.loading || (sampleRepos.value && !props.error && !sample.value)
  )
  const clock = computed(
    () => props.now ?? (sampleRepos.value ? sample.value?.sampleNow : undefined)
  )
  const sections = computed<CreateHubTemplateSection[]>(
    () => props.templates ?? sample.value?.sampleTemplates ?? []
  )

  const onSelectScope = (value: string) => {
    if (!value || value === '__add-account__' || value === activeScope.value) return
    scope.value = value
  }

  const filteredRepos = computed(() => {
    const q = search.value.trim().toLowerCase()
    if (!q) return repos.value
    return repos.value.filter((repo) => repo.name.toLowerCase().includes(q))
  })
  const clearSearch = () => {
    search.value = ''
  }

  const pickFrom = async (event: MouseEvent, picker: typeof filePicker) => {
    const picked = await picker.open()
    if (picked.length) emit('upload', event, picked)
  }
  const openFilePicker = (event: MouseEvent) => pickFrom(event, filePicker)
  const openFolderPicker = (event: MouseEvent) => pickFrom(event, folderPicker)
</script>

<template>
  <ConfigProvider :now="clock">
    <div class="flex h-dvh flex-col bg-(--bg-canvas)">
      <AppHeader aria-label="Console">
        <AppHeader.Start>
          <IconButton
            icon="az az-chevron-left"
            aria-label="Back"
            variant="outline"
            size="small"
            :href="backHref"
          />
          <AppHeader.Brand
            :href="homeHref"
            aria-label="Azion home"
          >
            <Brand
              variant="default"
              size="small"
            />
          </AppHeader.Brand>
          <Breadcrumb :items="breadcrumb" />
        </AppHeader.Start>
        <AppHeader.Center />
        <AppHeader.End>
          <AppHeaderAccount
            :name="accountName"
            :src="accountSrc"
            aria-label="Account settings"
          />
        </AppHeader.End>
      </AppHeader>

      <main
        class="animate-page-enter motion-reduce:animate-none relative flex min-w-0 flex-1 flex-col overflow-hidden lg:min-h-0"
      >
        <div class="flex min-h-0 flex-1 flex-col overflow-auto lg:overflow-hidden">
          <div class="layout-boundary flex flex-col lg:min-h-0 lg:flex-1">
            <PageHeader
              title="Start a new project"
              size="large"
            >
              <template #description>
                Start from a repository or use a framework template. You can also upload your
                project: select a
                <Button
                  variant="link"
                  inline
                  label="file"
                  @click="openFilePicker"
                />
                or a
                <Button
                  variant="link"
                  inline
                  label="folder"
                  @click="openFolderPicker"
                />.
              </template>
            </PageHeader>

            <div
              class="layout-section-start flex flex-col gap-(--layout-boundary-start) lg:min-h-0 lg:flex-1 lg:flex-row lg:gap-(--layout-section-gap)"
            >
              <section
                class="flex w-full min-w-0 flex-col gap-(--layout-group-gap) lg:min-h-0 lg:flex-1"
              >
                <header class="flex min-h-(--size-8) items-center">
                  <h2 class="text-title-sm text-(--text-default)">Import from GitHub</h2>
                </header>

                <div class="flex flex-col lg:min-h-0 lg:flex-1">
                  <div
                    v-if="!accounts.length"
                    class="flex lg:min-h-0 lg:flex-1"
                  >
                    <EmptyState
                      :heading-level="3"
                      bordered
                      size="medium"
                      title="Connect your repository"
                      description="Select a Git provider to connect your repository and start the deployment process."
                      class="w-full"
                    >
                      <template #icon>
                        <span class="relative flex size-10 items-center justify-center">
                          <span
                            aria-hidden="true"
                            class="absolute left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-card) border border-(--border-strong) bg-(--bg-canvas) opacity-5"
                          />
                          <span
                            aria-hidden="true"
                            class="absolute left-1/2 top-1/2 size-12 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-card) border border-(--border-strong) bg-(--bg-canvas) opacity-10"
                          />
                          <span
                            class="relative flex size-10 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface)"
                          >
                            <i
                              class="az az-github text-body-md leading-none text-(--text-default)"
                              aria-hidden="true"
                            />
                          </span>
                        </span>
                      </template>
                      <template #actions>
                        <Button
                          label="Continue with GitHub"
                          icon="az az-github"
                          variant="secondary"
                          size="large"
                          class="self-center"
                          :loading="connecting"
                          @click="(event: MouseEvent) => emit('connect', event)"
                        />
                        <div
                          v-if="connectError"
                          class="w-(--container-xs) max-w-full"
                          data-testid="create-hub__connect-error"
                        >
                          <Alert
                            severity="danger"
                            size="small"
                            :label="connectError"
                          />
                        </div>
                        <Link
                          v-if="providersHref"
                          label="Manage connected providers"
                          :href="providersHref"
                          size="large"
                          class="self-center"
                        />
                      </template>
                    </EmptyState>
                  </div>

                  <div
                    v-else
                    class="flex flex-col gap-(--layout-group-gap) lg:min-h-0 lg:max-h-full"
                  >
                    <div class="flex flex-col gap-(--spacing-sm) sm:flex-row">
                      <div class="shrink-0 sm:w-(--container-3xs)">
                        <Select
                          :model-value="activeScope"
                          aria-label="Git account scope"
                          size="large"
                          :display-value="
                            (value) =>
                              accounts.find((account) => account.value === value)?.label ?? ''
                          "
                          class="w-full"
                          @update:model-value="onSelectScope"
                        >
                          <Select.Trigger>
                            <template #leading>
                              <i
                                class="az az-github text-body-md leading-none shrink-0 text-(--text-default)"
                                aria-hidden="true"
                              />
                            </template>
                          </Select.Trigger>
                          <Select.Content>
                            <Select.Item
                              v-for="account in accounts"
                              :key="account.value"
                              :value="account.value"
                            >
                              {{ account.label }}
                            </Select.Item>
                            <Select.Item
                              value="__add-account__"
                              icon="az az-circle-plus"
                            >
                              Add GitHub account
                            </Select.Item>
                          </Select.Content>
                        </Select>
                      </div>

                      <div class="flex w-full flex-1">
                        <Input
                          v-model="search"
                          size="large"
                          placeholder="Search repositories or paste a repository URL"
                          aria-label="Search repositories or paste a repository URL"
                          class="w-full"
                        >
                          <template #leading>
                            <i class="az az-search" />
                          </template>
                        </Input>
                      </div>
                    </div>

                    <RepositoryList
                      :repositories="filteredRepos"
                      :query="search"
                      :scope="activeScope"
                      :loading="listLoading"
                      :error="error"
                      @import="
                        (event: MouseEvent, repository: CreateHubRepository) =>
                          emit('import', event, repository)
                      "
                      @retry="(event: MouseEvent) => emit('retry', event)"
                      @clear-search="clearSearch"
                    />
                  </div>
                </div>
              </section>

              <TemplateGallery
                :sections="sections"
                :template-href="templateHref"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  </ConfigProvider>
</template>
