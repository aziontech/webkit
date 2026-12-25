<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import DrawerTrigger from '@aziontech/ui/drawer-trigger'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Skeleton from '@aziontech/ui/skeleton'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref, watch } from 'vue'

  import { DEPLOY_DRAWER_COPY, type DeployDrawerCopy } from './create-deploy-drawer.deploy-drawer-copy'

  export interface DeployDrawerFrameProps {
    /** Drawer title and form name. */
    title?: string
    /** One line under the title; empty for none. */
    description?: string
    /** The deploy targets are loading: skeletons stand in for the body. */
    loading?: boolean
    /** Deploy cannot run: the button is disabled and submit does nothing. */
    blocked?: boolean
    /** The id of the footer text that says why Deploy cannot run. */
    reasonId?: string
    /** Asked before Cancel, Esc or the overlay closes the drawer; resolves false to keep it open. */
    confirmClose?: () => Promise<boolean>
    /** Renders the Deploy trigger button; false leaves opening to `v-model:open`. */
    trigger?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeployDrawerCopy>
  }

  const props = withDefaults(defineProps<DeployDrawerFrameProps>(), {
    title: '',
    description: '',
    loading: false,
    blocked: false,
    reasonId: '',
    confirmClose: undefined,
    trigger: true,
    labels: () => ({})
  })

  const copy = computed<DeployDrawerCopy>(() => ({ ...DEPLOY_DRAWER_COPY, ...props.labels }))
  const heading = computed(() => props.title || copy.value.deploy)

  const emit = defineEmits<{
    submit: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  defineSlots<{
    /** The sections of the drawer body. */
    default(): unknown
    /** What sits before Cancel and Deploy in the footer, such as why Deploy cannot run. */
    'footer-start'(): unknown
  }>()

  const { announce } = useAnnouncer()
  watch(
    () => open.value && props.loading,
    (now) => {
      if (now) announce(copy.value.loadingTargets)
    },
    { immediate: true }
  )

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)

  const requestOpen = async (next: boolean) => {
    if (next || !props.confirmClose || (await props.confirmClose())) open.value = next
  }

  const onSubmit = (event: Event) => {
    if (props.blocked) return
    emit('submit', event)
    open.value = false
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.deploy,
    group: () => copy.value.shortcutGroup,
    element: formEl,
    when: () => open.value && !props.blocked,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    data-block="create/create-deploy-drawer"
    :open="open"
    size="large"
    side="end"
    @update:open="requestOpen"
  >
    <DrawerTrigger v-if="trigger">
      <Button
        :label="copy.deploy"
        variant="outline"
        size="medium"
        icon="az az-cloud-upload"
      />
    </DrawerTrigger>

    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="heading"
        novalidate
        @submit.prevent="onSubmit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ heading }}</DrawerTitle>
            <p
              v-if="description"
              class="text-body-sm text-(--text-muted)"
            >
              {{ description }}
            </p>
          </div>
        </PanelHeader>

        <PanelBody>
          <div
            v-if="loading"
            class="flex min-w-0 flex-col"
            aria-busy="true"
          >
            <SettingsGroup
              :label="copy.resources"
              :hint="copy.frameResourcesHint"
            >
              <div aria-hidden="true">
                <Skeleton height="var(--size-40)" />
              </div>
            </SettingsGroup>

            <SettingsGroup
              :label="copy.environment"
              :hint="copy.frameEnvironmentHint"
            >
              <div
                class="flex min-w-0 flex-col gap-(--spacing-xs)"
                aria-hidden="true"
              >
                <Skeleton
                  v-for="row in 2"
                  :key="row"
                  height="var(--size-16)"
                />
              </div>
            </SettingsGroup>

            <span class="sr-only">
              {{ copy.loadingTargets }}
            </span>
          </div>
          <slot v-else />
        </PanelBody>

        <PanelFooter>
          <div class="flex w-full flex-wrap items-center justify-between gap-(--spacing-sm)">
            <slot name="footer-start">
              <div class="flex min-w-0 items-center gap-(--spacing-sm)" />
            </slot>
            <div class="ms-auto flex items-center gap-(--spacing-sm)">
              <Button
                type="button"
                :label="copy.cancel"
                variant="outline"
                size="medium"
                @click="requestOpen(false)"
              />
              <Button
                variant="primary"
                size="medium"
                type="submit"
                data-testid="create-deploy-drawer__deploy"
                :disabled="blocked"
                :aria-describedby="reasonId || undefined"
                :aria-keyshortcuts="
                  shortcutsEnabled && !blocked ? toAriaKeyshortcuts('meta+enter') : undefined
                "
              >
                {{ copy.deploy }}
                <Kbd
                  v-if="!blocked"
                  meta
                  key-name="enter"
                  size="small"
                  aria-hidden="true"
                />
              </Button>
            </div>
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
</template>
