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

  import { HUB_COPY, type HubCopy } from './create-hub.hub-copy'
  import { searchRepositories } from './create-hub.repository-search'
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

  /** Copy that replaces the English defaults, key by key. */
  export type CreateHubLabels = Partial<HubCopy>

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
    /** Why the repositories failed to load; the failed state with Try again replaces the list. */
    error?: string
    /** The repository search the page opens with. */
    defaultSearch?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: CreateHubLabels
    /** Where Back leads: the page Create was opened from, else Home. */
    backHref?: string
    /** Where the brand leads, the console home. */
    homeHref?: string
    /** Where connected Git providers are managed; left out, the link is not shown. */
    providersHref?: string
    /** Where a project the account already has is imported; left out, the link is not shown. */
    projectsHref?: string
    /** The signed-in account shown at the bar's end. */
    accountName?: string
    /** Photo URL of the signed-in account; replaces the initials. */
    accountSrc?: string
    /** The link of a template card that has no href of its own; left out, the create templates route and the slug. */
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
    defaultSearch: '',
    labels: () => ({}),
    backHref: '/home',
    homeHref: '/home',
    providersHref: '',
    projectsHref: '',
    accountName: 'name@example.com',
    accountSrc: '',
    templateHref: undefined
  })

  const emit = defineEmits<{
    back: [event: MouseEvent, href: string]
    account: [event: MouseEvent]
    connect: [event: MouseEvent]
    'add-account': [event: MouseEvent | KeyboardEvent]
    retry: [event: MouseEvent]
    import: [event: MouseEvent, repository: CreateHubRepository]
    upload: [event: Event, files: File[]]
  }>()

  const scope = defineModel<string>('scope', { default: '' })

  const copy = computed<HubCopy>(() => ({ ...HUB_COPY, ...props.labels }))

  const breadcrumb = computed(() => [{ label: copy.value.breadcrumb, active: true }])

  const search = ref(props.defaultSearch)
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
  const sections = computed<CreateHubTemplateSection[] | undefined>(
    () => props.templates ?? sample.value?.sampleTemplates
  )

  const onSelectScope = (value: string) => {
    if (!value || value === activeScope.value) return
    scope.value = value
  }

  const activeAccount = computed(() =>
    props.accounts.find((account) => account.value === activeScope.value)
  )
  const filteredRepos = computed(() =>
    searchRepositories(repos.value, search.value, activeAccount.value)
  )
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
  <ConfigProvider
    data-block="create/create-hub"
    :now="clock"
  >
    <div class="flex h-dvh flex-col bg-(--bg-canvas)">
      <AppHeader :aria-label="copy.headerLabel">
        <AppHeader.Start>
          <IconButton
            icon="az az-chevron-left"
            :aria-label="copy.back"
            variant="outline"
            size="small"
            :href="backHref"
            @click="(event: MouseEvent) => emit('back', event, backHref)"
          />
          <AppHeader.Brand
            :href="homeHref"
            :aria-label="copy.brandHome"
          >
            <span class="flex max-sm:hidden">
              <Brand
                variant="default"
                size="small"
              />
            </span>
            <span class="flex sm:hidden">
              <Brand
                variant="reduced"
                size="small"
              />
            </span>
          </AppHeader.Brand>
          <Breadcrumb :items="breadcrumb" />
        </AppHeader.Start>
        <AppHeader.Center />
        <AppHeader.End>
          <AppHeaderAccount
            :name="accountName"
            :src="accountSrc"
            :aria-label="copy.accountSettings"
            @click="(event: MouseEvent) => emit('account', event)"
          />
        </AppHeader.End>
      </AppHeader>

      <main
        class="animate-page-enter motion-reduce:animate-none relative flex min-w-0 flex-1 flex-col overflow-hidden lg:min-h-0"
      >
        <div class="flex min-h-0 flex-1 flex-col overflow-auto lg:overflow-hidden">
          <div class="layout-boundary flex flex-col lg:min-h-0 lg:flex-1">
            <PageHeader
              :title="copy.title"
              size="large"
            >
              <template #description>
                {{ copy.uploadIntro }}
                <Button
                  variant="link"
                  inline
                  :label="copy.uploadFile"
                  @click="openFilePicker"
                />
                {{ copy.uploadOr }}
                <Button
                  variant="link"
                  inline
                  :label="copy.uploadFolder"
                  @click="openFolderPicker"
                />{{ copy.uploadEnd }}
              </template>
            </PageHeader>

            <div
              class="layout-section-start flex flex-col gap-(--layout-boundary-start) lg:min-h-0 lg:flex-1 lg:flex-row lg:gap-(--layout-section-gap)"
            >
              <section
                class="flex w-full min-w-0 flex-col gap-(--layout-group-gap) lg:min-h-0 lg:flex-1"
              >
                <header
                  class="flex min-h-(--height-control-md) flex-wrap items-center justify-between gap-x-(--spacing-md)"
                >
                  <h2 class="text-title-sm text-(--text-default)">{{ copy.importTitle }}</h2>
                  <Link
                    v-if="projectsHref"
                    :label="copy.importProject"
                    :href="projectsHref"
                    size="medium"
                  />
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
                      :title="copy.connectTitle"
                      :description="copy.connectDescription"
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
                          :label="copy.continueWithGithub"
                          icon="az az-github"
                          variant="secondary"
                          size="large"
                          class="self-center"
                          :loading="connecting"
                          @click="(event: MouseEvent) => emit('connect', event)"
                        />
                        <div
                          v-if="connectError"
                          class="w-(--container-xs) max-w-full text-start"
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
                          :label="copy.manageProviders"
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
                          :aria-label="copy.scopeLabel"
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
                          <Select.Content
                            :action-label="copy.addAccount"
                            action-icon="az az-circle-plus"
                            @action="
                              (event: MouseEvent | KeyboardEvent) => emit('add-account', event)
                            "
                          >
                            <Select.Item
                              v-for="account in accounts"
                              :key="account.value"
                              :value="account.value"
                            >
                              {{ account.label }}
                            </Select.Item>
                          </Select.Content>
                        </Select>
                      </div>

                      <div class="flex w-full flex-1">
                        <Input
                          v-model="search"
                          size="large"
                          :placeholder="copy.searchRepositoriesPlaceholder"
                          :aria-label="copy.searchRepositories"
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
                      :labels="labels"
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
                :labels="labels"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  </ConfigProvider>
</template>
