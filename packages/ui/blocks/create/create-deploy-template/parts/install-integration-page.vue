<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import Tag from '@aziontech/ui/tag'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { computed, onMounted, reactive, ref } from 'vue'

  import CreateDeployTemplate, { type DeployTemplateLabels } from '../create-deploy-template.vue'
  import { DEPLOY_TEMPLATE_COPY, type DeployTemplateCopy } from '../deploy-template-copy'
  import { type DeployFormSetting, sampleIntegration, sampleIntegrationSettings } from '../sample'
  import DiscardDialog from './discard-dialog.vue'

  export interface InstallIntegrationPageProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeployTemplateLabels
  }

  const props = withDefaults(defineProps<InstallIntegrationPageProps>(), { labels: () => ({}) })

  const copy = computed<DeployTemplateCopy>(() => ({ ...DEPLOY_TEMPLATE_COPY, ...props.labels }))
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const service = 'service-01'
  const originName = `${service}-origin`
  const settings = sampleIntegrationSettings

  const values = reactive<Record<string, string>>(
    Object.fromEntries(settings.map((setting) => [setting.name, '']))
  )
  const submitted = ref(false)

  const errorOf = (setting: DeployFormSetting) =>
    submitted.value && setting.required && !(values[setting.name] ?? '').trim()
      ? copy.value.thisFieldRequired
      : ''

  const preview = computed(() => {
    const origin = (values['originAddress'] ?? '').trim()
    const header = (values['hostHeader'] ?? '').trim()
    return {
      origin: { name: originName, address: origin || copy.value.originNotSet },
      rule: {
        name: copy.value.ruleName,
        description: copy.value.ruleDescription(originName)
      },
      behaviors: [
        copy.value.behaviorSetOrigin,
        ...(header ? [copy.value.behaviorRequestHeader] : []),
        copy.value.behaviorDeliver
      ]
    }
  })

  const install = () => {
    submitted.value = true
  }

  const guard = useUnsavedChanges(() => values)

  const onLeave = () => guard.confirmLeave()

  const panelEl = ref<HTMLElement | null>(null)

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.addTo(service),
    group: () => copy.value.shortcutGroup,
    element: panelEl,
    handler: install
  })

  onMounted(() =>
    panelEl.value
      ?.querySelector<HTMLElement>(
        '[role="combobox"], input:not([type="hidden"]), textarea, select'
      )
      ?.focus()
  )
</script>

<template>
  <CreateDeployTemplate
    data-block="create/create-deploy-template"
    :template="sampleIntegration"
    :labels="labels"
    @back="onLeave"
  >
    <template #details>
      <span class="truncate text-body-2xs text-(--text-muted)">{{ copy.addsTo }}</span>
      <span class="flex h-5 items-center gap-(--spacing-2xs) text-label-sm text-(--text-default)">
        <i
          class="az az-server text-[length:inherit] leading-none"
          aria-hidden="true"
        />
        {{ service }}
      </span>
    </template>
    <template #default>
      <div
        ref="panelEl"
        data-phase="install"
        class="flex w-full flex-col items-center gap-(--spacing-xl)"
      >
        <Card class="w-full">
          <template #default>
            <div class="flex flex-col gap-(--spacing-lg)">
              <div class="flex flex-col gap-(--spacing-2xs)">
                <h1 class="text-title-nested text-(--text-default)">{{ copy.installTitle }}</h1>
                <p class="text-body-sm text-pretty text-(--text-muted)">
                  {{ copy.installDescription }}
                </p>
              </div>

              <Field
                v-for="setting in settings"
                :key="setting.name"
                :required="setting.required"
                :invalid="!!errorOf(setting)"
              >
                <Field.Label :for="'setting-' + setting.name">{{ setting.label }}</Field.Label>
                <Input
                  :id="'setting-' + setting.name"
                  v-model="values[setting.name]"
                  size="large"
                  :placeholder="setting.placeholder"
                />
                <Field.Description>{{ errorOf(setting) || setting.description }}</Field.Description>
              </Field>
            </div>
          </template>
        </Card>

        <Card
          :padded="false"
          :title="copy.whatGetsAdded"
          class="w-full"
        >
          <template #default>
            <p
              class="border-b border-(--border-default) p-(--spacing-md) text-body-sm text-(--text-muted)"
            >
              {{ copy.landsOn(service) }}
            </p>

            <div
              class="flex flex-col gap-(--spacing-sm) border-b border-(--border-default) p-(--spacing-md)"
            >
              <p class="text-label-sm text-(--text-default)">{{ copy.records }}</p>
              <p class="text-body-sm text-(--text-muted)">
                {{ copy.originRecord }}
                <span class="text-(--text-default)">{{ preview.origin.name }}</span>
                →
                {{ preview.origin.address }}
              </p>
            </div>

            <Item.List>
              <Item size="small">
                <Item.Media>
                  <span
                    class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
                  >
                    <i
                      class="az az-sliders-horizontal text-body-md leading-none text-(--text-default)"
                      aria-hidden="true"
                    />
                  </span>
                </Item.Media>
                <Item.Content>
                  <Item.Title>{{ preview.rule.name }}</Item.Title>
                  <Item.Description>{{ preview.rule.description }}</Item.Description>
                </Item.Content>
                <Item.Actions>
                  <Tag
                    :label="copy.requestPhase"
                    severity="neutral"
                    size="small"
                  />
                </Item.Actions>
              </Item>
            </Item.List>

            <ul
              class="m-0 flex list-none flex-wrap gap-(--spacing-2xs) p-(--spacing-md) pt-0"
              :aria-label="copy.behaviorsLabel"
            >
              <li
                v-for="behavior in preview.behaviors"
                :key="behavior"
              >
                <Tag
                  :label="behavior"
                  severity="neutral"
                  size="small"
                />
              </li>
            </ul>
          </template>

          <template #footer>
            <Button
              class="w-full"
              variant="primary"
              size="large"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
              @click="install"
            >
              {{ copy.addTo(service) }}
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </template>
        </Card>

        <Button
          :label="copy.browseTemplates"
          variant="outline"
          size="medium"
        />
      </div>
    </template>
  </CreateDeployTemplate>
  <DiscardDialog
    data-block="create/create-deploy-template"
    :guard="guard"
    data-testid="unsaved-changes-dialog"
  />
</template>
