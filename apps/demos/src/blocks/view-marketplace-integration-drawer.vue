<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Select from '@aziontech/ui/select'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref } from 'vue'

  import { MARKETPLACE_COPY, type MarketplaceCopy } from './view-marketplace.marketplace-copy'
  import type { MarketplaceIntegration } from './view-marketplace.vue'

  export interface IntegrationDrawerRun {
    /** idle, running, succeeded or failed. */
    state: string
    /** The application of the last run. */
    application: string
    /** Why the last run failed. */
    reason: string
  }

  export interface IntegrationDrawerProps {
    /** The integration the drawer shows. */
    integration: MarketplaceIntegration
    /** Display text of where it runs. */
    contextLabel: string
    /** The applications it can still be installed on. */
    available: string[]
    /** The install request is in flight. */
    installing?: boolean
    /** The application field shows its error. */
    invalid?: boolean
    /** The last install run. */
    run: IntegrationDrawerRun
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<MarketplaceCopy>
  }

  const props = withDefaults(defineProps<IntegrationDrawerProps>(), {
    installing: false,
    invalid: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { default: false })
  const application = defineModel<string>('application', { default: '' })

  const copy = computed<MarketplaceCopy>(() => ({ ...MARKETPLACE_COPY, ...props.labels }))

  const installEl = ref<HTMLElement | null>(null)
  const formEl = ref<HTMLFormElement | null>(null)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const submitLabel = computed(() =>
    props.run.state === 'failed' && application.value === props.run.application
      ? copy.value.reinstall
      : copy.value.install
  )

  const chooseApplication = () =>
    installEl.value?.querySelector<HTMLElement>('[role="combobox"], button')?.focus()

  useShortcuts({
    keys: 'meta+enter',
    label: () => submitLabel.value,
    group: copy.value.drawerShortcutGroup,
    element: formEl,
    when: () => open.value && props.available.length > 0 && !props.installing,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="copy.installFormAriaLabel(integration.name)"
        novalidate
        @submit.prevent="(event: Event) => emit('submit', event)"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 items-center gap-(--spacing-sm)">
            <span
              class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
            >
              <i
                :class="integration.logo"
                class="text-body-lg leading-none text-(--text-default)"
                aria-hidden="true"
              />
            </span>
            <div
              class="flex min-w-0 flex-col outline-none"
              tabindex="-1"
              data-autofocus
            >
              <DrawerTitle>{{ integration.name }}</DrawerTitle>
              <span class="text-body-xs text-(--text-muted)"
                >{{ copy.byVendor }} <bdi>{{ integration.vendor }}</bdi></span
              >
            </div>
          </div>
        </PanelHeader>

        <PanelBody>
          <div class="flex flex-col gap-(--layout-section-gap)">
            <Alert
              key="alert-1"
              v-if="run.state === 'succeeded'"
              severity="success"
              :label="copy.installedAlert(integration.name, run.application)"
            />
            <Alert
              key="alert-2"
              v-else-if="run.state === 'failed'"
              severity="danger"
              :label="copy.failedAlert(integration.name, run.application, run.reason)"
              :action-label="available.length ? copy.chooseAnotherApplication : ''"
              @action="chooseApplication"
            />

            <p class="m-0 text-body-sm text-(--text-muted)">{{ integration.description }}</p>

            <KeyValueList
              :columns="2"
              :aria-label="copy.detailsAriaLabel"
            >
              <KeyValueList.Item :label="copy.detailPublisher"
                ><bdi>{{ integration.vendor }}</bdi></KeyValueList.Item
              >
              <KeyValueList.Item :label="copy.detailCategory">{{
                integration.category
              }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.detailContext">{{ contextLabel }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.detailVersion">{{
                integration.version
              }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.detailUpdated">{{
                integration.updated
              }}</KeyValueList.Item>
              <KeyValueList.Item
                v-if="integration.installedOn.length"
                :label="copy.detailInstalledOn"
                >{{ integration.installedOn.join(', ') }}</KeyValueList.Item
              >
            </KeyValueList>

            <section
              class="flex flex-col gap-(--layout-group-gap)"
              aria-labelledby="integration-overview"
            >
              <h3
                id="integration-overview"
                class="text-heading-2xs text-(--text-default)"
              >
                {{ copy.overview }}
              </h3>
              <p class="m-0 text-body-sm text-(--text-default)">{{ copy.overviewBody }}</p>
            </section>

            <section
              class="flex flex-col gap-(--layout-group-gap)"
              aria-labelledby="integration-permissions"
            >
              <h3
                id="integration-permissions"
                class="text-heading-2xs text-(--text-default)"
              >
                {{ copy.permissions }}
              </h3>
              <ul class="m-0 flex list-none flex-col gap-(--spacing-sm) p-0">
                <li
                  v-for="permission in [
                    copy.permissionReadRules,
                    copy.permissionAddInstance,
                    copy.permissionAddRule
                  ]"
                  :key="permission"
                  class="flex items-center gap-(--spacing-sm) text-body-sm text-(--text-muted)"
                >
                  <i
                    class="az az-check shrink-0 text-(--success-foreground)"
                    aria-hidden="true"
                  />
                  {{ permission }}
                </li>
              </ul>
            </section>

            <section
              ref="installEl"
              class="flex flex-col gap-(--layout-group-gap)"
              aria-labelledby="integration-install"
            >
              <h3
                id="integration-install"
                class="text-heading-2xs text-(--text-default)"
              >
                {{ integration.installedOn.length ? copy.installOnAnother : copy.install }}
              </h3>
              <Field
                v-if="available.length"
                :invalid="invalid"
                :disabled="installing"
                required
              >
                <Field.Label>{{ copy.application }}</Field.Label>
                <Select
                  v-model="application"
                  size="medium"
                  :placeholder="copy.selectApplication"
                >
                  <Select.Trigger class="w-full" />
                  <Select.Content>
                    <Select.Item
                      v-for="app in available"
                      :key="app"
                      :value="app"
                      >{{ app }}</Select.Item
                    >
                  </Select.Content>
                </Select>
                <Field.Error v-if="invalid">
                  {{ copy.applicationRequired(integration.name) }}
                </Field.Error>
                <Field.Description v-else>
                  {{ copy.applicationDescription }}
                </Field.Description>
              </Field>
              <p
                v-else
                class="m-0 text-body-sm text-(--text-muted)"
              >
                {{ copy.installedEverywhere(integration.name) }}
              </p>
            </section>
          </div>
        </PanelBody>

        <PanelFooter>
          <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
            <Button
              v-if="integration.installedOn.length && integration.configurable !== false"
              :label="copy.configure"
              icon="az az-settings"
              variant="outline"
              size="medium"
              :href="`/marketplace/${integration.id}/configure`"
            />
            <Button
              key="button-2"
              v-if="available.length"
              variant="primary"
              size="medium"
              type="submit"
              :loading="installing"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              {{ submitLabel }}
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
</template>
