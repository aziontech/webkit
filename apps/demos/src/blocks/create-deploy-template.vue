<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import AppHeaderAccount from '@aziontech/ui/app-header-account'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import Link from '@aziontech/ui/link'
  import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
  import { computed } from 'vue'

  import { DEPLOY_TEMPLATE_COPY, type DeployTemplateCopy } from './create-deploy-template.deploy-template-copy'

  export type DeployTemplateLabels = Partial<DeployTemplateCopy>

  /** The template the page deploys. */
  export interface DeployTemplateTemplate {
    /** Display name, the preview card title and the last crumb. */
    name: string
    /** One sentence on what it launches. */
    description: string
    /** Logo glyph class. */
    icon: string
    /** The Git provider it clones from, named in the preview card; left out, the card has no source line. */
    provider?: string
    /** Provider glyph class. */
    providerIcon?: string
    /** The account or organization that publishes it. */
    scope?: string
    /** The folder or repository it clones. */
    path?: string
    /** The source line over the scope and path; left out, Cloning from the provider. */
    source?: string
  }

  export interface DeployTemplateProps {
    /** The template to deploy. Left out, the page says there is nothing to deploy, with Browse templates. */
    template?: DeployTemplateTemplate
    /** The signed-in account, the avatar label; empty, a neutral avatar. */
    account?: string
    /** Photo URL of the signed-in account; replaces the initials. */
    accountSrc?: string
    /** Where Manage connected providers leads. */
    providersHref?: string
    /** The way the page was reached, the first crumb. */
    crumb?: string
    /** Where the first crumb leads. */
    crumbHref?: string
    /** The service the project deploys to, named in the Connect a Git provider step. */
    service?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeployTemplateLabels
    /** Where the Home breadcrumb links. */
    homeHref?: string
  }

  const props = withDefaults(defineProps<DeployTemplateProps>(), {
    template: undefined,
    account: '',
    accountSrc: '',
    providersHref: 'https://example.com/settings/integrations',
    crumb: '',
    crumbHref: '',
    service: '',
    homeHref: '/home',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Back to Creation Center was pressed. */
    back: [event: MouseEvent | KeyboardEvent]
    /** The account menu button was pressed. */
    account: [event: MouseEvent]
    /** Continue with GitHub was pressed. */
    connect: [event: MouseEvent]
    /** Continue without Git was pressed. */
    'skip-git': [event: MouseEvent]
    /** Browse templates was pressed. */
    browse: [event: MouseEvent]
  }>()

  defineSlots<{
    /** The step the flow is on; left empty, the Connect a Git provider step. */
    default?(): unknown
    /** The source line of the preview card; left empty, Cloning from the provider over the scope and path. */
    details?(): unknown
  }>()

  useEscapeToCancel((event) => emit('back', event))

  const copy = computed<DeployTemplateCopy>(() => ({ ...DEPLOY_TEMPLATE_COPY, ...props.labels }))

  const breadcrumb = computed(() => [
    { label: props.crumb || copy.value.crumb, href: props.crumbHref || undefined },
    ...(props.template ? [{ label: props.template.name, active: true }] : [])
  ])

  const connectDescription = computed(() =>
    copy.value.connectDescription(props.template?.name ?? '', props.service)
  )
</script>

<template>
  <div
    data-block="create/create-deploy-template"
    class="flex h-dvh flex-col overflow-hidden bg-(--bg-canvas)"
  >
    <AppHeader :aria-label="copy.headerLabel">
      <AppHeader.Start>
        <IconButton
          icon="az az-chevron-left"
          :aria-label="copy.back"
          variant="outline"
          size="small"
          @click="(event: MouseEvent) => emit('back', event)"
        />
        <AppHeader.Brand
          :href="homeHref"
          :aria-label="copy.home"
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
        <div class="flex min-w-0 [&_[data-slot=label]]:[unicode-bidi:plaintext]">
          <Breadcrumb :items="breadcrumb" />
        </div>
      </AppHeader.Start>
      <AppHeader.Center />
      <AppHeader.End>
        <AppHeaderAccount
          :name="account"
          :src="accountSrc"
          :aria-label="copy.account"
          @click="(event: MouseEvent) => emit('account', event)"
        />
      </AppHeader.End>
    </AppHeader>

    <main
      class="animate-page-enter motion-reduce:animate-none relative min-w-0 flex-1 overflow-auto"
    >
      <div
        class="layout-column-content layout-boundary-inline relative flex min-h-full flex-col items-center gap-(--spacing-xl) py-(--spacing-2xl)"
      >
        <Card
          v-if="template"
          class="w-full"
        >
          <template #default>
            <div class="flex w-full items-start gap-(--spacing-md)">
              <span
                class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
              >
                <i
                  :class="template.icon"
                  class="text-body-lg leading-none text-(--text-default)"
                  aria-hidden="true"
                />
              </span>

              <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-md)">
                <div class="flex w-full min-w-0 flex-col overflow-hidden">
                  <span class="flex items-center gap-(--spacing-xs)">
                    <span class="truncate text-heading-2xs text-(--text-default)">{{
                      template.name
                    }}</span>
                  </span>
                  <span class="text-body-xs text-(--text-muted)">
                    {{ template.description }}
                  </span>
                </div>

                <div
                  v-if="$slots.details || template.provider"
                  class="flex w-full flex-col gap-(--spacing-2xs)"
                >
                  <slot name="details">
                    <span class="truncate text-body-2xs text-(--text-muted)">{{
                      template.source ?? copy.cloningFrom(template.provider ?? '')
                    }}</span>
                    <div class="flex items-center gap-(--spacing-md)">
                      <span
                        class="flex h-5 items-center gap-(--spacing-2xs) text-label-sm text-(--text-default)"
                      >
                        <i
                          :class="template.providerIcon"
                          class="text-[length:inherit] leading-none"
                          aria-hidden="true"
                        />
                        {{ template.scope }}
                      </span>
                      <span
                        class="flex h-5 items-center gap-(--spacing-2xs) text-label-sm text-(--text-muted)"
                      >
                        <i
                          class="az az-folder text-[length:inherit] leading-none"
                          aria-hidden="true"
                        />
                        {{ template.path }}
                      </span>
                    </div>
                  </slot>
                </div>
              </div>
            </div>
          </template>
        </Card>

        <EmptyState
          v-if="!template"
          bordered
          size="medium"
          icon="az az-box"
          :title="copy.emptyTitle"
          :description="copy.emptyDescription"
          class="w-full"
        >
          <template #actions>
            <Button
              :label="copy.browseTemplates"
              variant="outline"
              size="medium"
              @click="(event: MouseEvent) => emit('browse', event)"
            />
          </template>
        </EmptyState>

        <slot v-else>
          <div
            data-phase="connect"
            tabindex="-1"
            role="group"
            :aria-label="copy.connectTitle"
            class="flex w-full outline-none flex-col items-center gap-(--spacing-xl) data-[phase=success]:my-auto motion-reduce:transition-none! motion-reduce:transform-none!"
          >
            <EmptyState
              bordered
              size="medium"
              :title="copy.connectTitle"
              :description="connectDescription"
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
                  :label="copy.connectGithub"
                  icon="az az-github"
                  variant="secondary"
                  size="large"
                  @click="(event: MouseEvent) => emit('connect', event)"
                />
                <Button
                  :label="copy.skipGit"
                  variant="ghost"
                  size="large"
                  @click="(event: MouseEvent) => emit('skip-git', event)"
                />
                <Link
                  :label="copy.manageProviders"
                  :href="providersHref"
                  size="large"
                />
              </template>
            </EmptyState>

            <Button
              :label="copy.browseTemplates"
              variant="outline"
              size="medium"
              @click="(event: MouseEvent) => emit('browse', event)"
            />
          </div>
        </slot>
      </div>
    </main>
  </div>
</template>
