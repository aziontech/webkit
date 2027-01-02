<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import MultiSelect from '@aziontech/ui/multi-select'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
  import { computed, reactive, ref } from 'vue'

  import { PAGE_COPY, type PageCopy } from '../lib/page-copy'
  import {
    httpPortOptions,
    httpsPortOptions,
    protocolPolicyOptions,
    protocolUsageOptions
  } from '../lib/service-options'
  import { useCreateForm } from '../use-create-form'
  import CreationFrame from './creation-frame.vue'
  import ServiceCacheSection from './service-cache-section.vue'

  /** The service Create service sends. */
  export interface CreateServiceValues {
    /** What the service is called in the list. */
    name: string
    /** `http`, `https` or `both`. */
    protocolUsage: string
    /** The HTTP ports it listens on. */
    httpPorts: string[]
    /** The HTTPS ports it listens on, when HTTPS is used. */
    httpsPorts: string[]
    /** How it talks to the origin. */
    protocolPolicy: string
    /** The origin address. */
    address: string
    /** The Host header sent to the origin. */
    hostHeader: string
    /** The browser cache setting. */
    browserCache: string
    /** Browser cache maximum TTL in seconds. */
    browserMaxTtl: number
    /** The cache setting. */
    cache: string
    /** Cache maximum TTL in seconds. */
    cacheMaxTtl: number
    /** Whether debug rules are on. */
    debugRules: boolean
  }

  export interface CreateServiceProps {
    /** Starts as the form looks after Save was pressed: each empty required field is flagged. */
    validated?: boolean
    /** The create request is in flight: the form locks and Save spins. */
    loading?: boolean
    /** Why the create request failed, shown in an inline error with Try again under the page title. */
    error?: string
    /** The signed-in account, the avatar label; empty shows a neutral avatar. */
    account?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PageCopy>
    /** Where the list breadcrumb links. */
    listHref?: string
    /** Where the Home breadcrumb links. */
    homeHref?: string
  }

  interface PortOption {
    label: string
    value: string
  }

  const props = withDefaults(defineProps<CreateServiceProps>(), {
    validated: false,
    loading: false,
    error: '',
    account: '',
    listHref: '/services',
    homeHref: '/home',
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: CreateServiceValues]
    cancel: [event: MouseEvent | KeyboardEvent]
  }>()

  const copy = computed<PageCopy>(() => ({ ...PAGE_COPY, ...props.labels }))
  const breadcrumb = computed(() => [
    { label: copy.value.services, href: props.listHref },
    { label: copy.value.createService }
  ])
  const protocolUsageChoices = computed(() => protocolUsageOptions(copy.value))
  const httpPorts = computed(() => httpPortOptions(copy.value))
  const httpsPorts = computed(() => httpsPortOptions(copy.value))
  const protocolPolicies = computed(() => protocolPolicyOptions(copy.value))

  const portsLabel = (list: PortOption[]) => (values: unknown[]) =>
    (values ?? [])
      .map((value) => list.find((option) => option.value === value)?.label ?? value)
      .join(', ')

  const form = reactive({
    name: '',
    protocolUsage: 'http',
    httpPorts: ['80'],
    httpsPorts: ['443'],
    protocolPolicy: 'preserve',
    address: '',
    hostHeader: '${host}',
    browserCache: 'override',
    browserMaxTtl: 0,
    cache: 'override',
    cacheMaxTtl: 60,
    debugRules: false
  })
  const httpsEnabled = computed(() => form.protocolUsage !== 'http')
  const errors = reactive({ name: '', httpPorts: '', httpsPorts: '', address: '', hostHeader: '' })
  const nameEl = ref<InstanceType<typeof Input> | null>(null)

  const validate = () => {
    errors.name = form.name.trim() ? '' : copy.value.required
    errors.httpPorts = form.httpPorts.length ? '' : copy.value.httpPortsMissing
    errors.httpsPorts =
      httpsEnabled.value && !form.httpsPorts.length ? copy.value.httpsPortsMissing : ''
    errors.address = form.address.trim() ? '' : copy.value.required
    errors.hostHeader = form.hostHeader.trim() ? '' : copy.value.required
    return Object.values(errors).every((message) => !message)
  }

  if (props.validated) validate()

  const formEl = ref<HTMLFormElement | null>(null)

  const { guard, failure, attempt, submitting, submitButton, leave, submit } = useCreateForm({
    source: () => form,
    formEl,
    shortcutLabel: () => copy.value.createService,
    copy,
    validate,
    loading: () => props.loading,
    error: () => props.error,
    onSubmit: (event) =>
      emit('submit', event, {
        ...form,
        name: form.name.trim(),
        address: form.address.trim(),
        httpPorts: [...form.httpPorts],
        httpsPorts: httpsEnabled.value ? [...form.httpsPorts] : []
      }),
    onCancel: (event) => emit('cancel', event)
  })

  useEntryFocus(() => nameEl.value?.focus())
</script>

<template>
  <CreationFrame
    :home-href="homeHref"
    :account-label="account"
    data-block="create/create-page"
    :back-label="copy.backToServices"
    :breadcrumb="breadcrumb"
    :title="copy.createService"
    :description="copy.serviceDescription"
    title-id="create-service-title"
    :submit-label="copy.save"
    :submitting="submitting"
    :failure="failure"
    :attempt="attempt"
    :failure-title="copy.serviceError"
    lock-cancel
    :labels="labels"
    :submit-button="submitButton"
    :guard="guard"
    :bind-form="(element) => (formEl = element)"
    @leave="leave"
    @submit="submit"
  >
    <SettingsGroup :label="copy.general">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              required
              stackable
              :title="copy.nameTitle"
              :description="copy.serviceNameDescription"
            >
              <Field :invalid="!!errors.name">
                <Input
                  ref="nameEl"
                  v-model="form.name"
                  size="large"
                  class="w-full"
                  :aria-label="copy.nameTitle"
                  :placeholder="copy.serviceNamePlaceholder"
                  required
                  @update:model-value="errors.name = ''"
                />
                <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
              </Field>
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup :label="copy.deliverySettings">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              variant="stacked"
              :title="copy.protocolUsage"
            >
              <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                <RadioGroup
                  v-model="form.protocolUsage"
                  variant="card"
                  class="w-full"
                  name="protocolUsage"
                  :aria-label="copy.protocolUsage"
                  @update:model-value="errors.httpsPorts = ''"
                >
                  <RadioGroup.Item
                    v-for="option in protocolUsageChoices"
                    :key="option.value"
                    :value="option.value"
                    :description="option.description"
                    >{{ option.label }}</RadioGroup.Item
                  >
                </RadioGroup>
              </div>
            </SettingsRow>
            <SettingsRow
              required
              stackable
              :title="copy.httpPorts"
            >
              <Field :invalid="!!errors.httpPorts">
                <MultiSelect
                  :options="httpPorts"
                  v-model="form.httpPorts"
                  size="large"
                  class="w-full"
                  :placeholder="copy.selectPorts"
                  required
                  :display-value="portsLabel(httpPorts)"
                  @update:model-value="errors.httpPorts = ''"
                >
                  <MultiSelect.Trigger :aria-label="copy.httpPorts" />
                  <MultiSelect.Content />
                </MultiSelect>
                <Field.Error v-if="errors.httpPorts">{{ errors.httpPorts }}</Field.Error>
              </Field>
            </SettingsRow>
            <SettingsRow
              :required="httpsEnabled"
              stackable
              :title="copy.httpsPorts"
              :description="copy.httpsPortsDescription"
            >
              <Field :invalid="!!errors.httpsPorts">
                <MultiSelect
                  :options="httpsPorts"
                  v-model="form.httpsPorts"
                  size="large"
                  class="w-full"
                  :placeholder="copy.selectPorts"
                  :required="httpsEnabled"
                  :disabled="!httpsEnabled"
                  :display-value="portsLabel(httpsPorts)"
                  @update:model-value="errors.httpsPorts = ''"
                >
                  <MultiSelect.Trigger :aria-label="copy.httpsPorts" />
                  <MultiSelect.Content />
                </MultiSelect>
                <Field.Error v-if="errors.httpsPorts">{{ errors.httpsPorts }}</Field.Error>
              </Field>
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup :label="copy.origins">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              stackable
              :title="copy.originType"
              :description="copy.originTypeDescription"
            >
              <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                <Input
                  :model-value="copy.singleOrigin"
                  size="large"
                  class="w-full"
                  :aria-label="copy.originType"
                  readonly
                />
              </div>
            </SettingsRow>
            <SettingsRow
              variant="stacked"
              :title="copy.protocolPolicy"
              :description="copy.protocolPolicyDescription"
            >
              <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                <RadioGroup
                  v-model="form.protocolPolicy"
                  variant="card"
                  class="w-full"
                  name="protocolPolicy"
                  :aria-label="copy.protocolPolicy"
                >
                  <RadioGroup.Item
                    v-for="option in protocolPolicies"
                    :key="option.value"
                    :value="option.value"
                    >{{ option.label }}</RadioGroup.Item
                  >
                </RadioGroup>
              </div>
            </SettingsRow>
            <SettingsRow
              required
              stackable
              :title="copy.address"
              :description="copy.addressDescription"
            >
              <Field :invalid="!!errors.address">
                <Input
                  v-model="form.address"
                  size="large"
                  class="w-full"
                  :aria-label="copy.address"
                  :placeholder="copy.domainPlaceholder"
                  required
                  @update:model-value="errors.address = ''"
                />
                <Field.Error v-if="errors.address">{{ errors.address }}</Field.Error>
              </Field>
            </SettingsRow>
            <SettingsRow
              required
              stackable
              :title="copy.hostHeader"
              :description="copy.hostHeaderDescription"
            >
              <Field :invalid="!!errors.hostHeader">
                <Input
                  v-model="form.hostHeader"
                  size="large"
                  class="w-full"
                  :aria-label="copy.hostHeader"
                  required
                  @update:model-value="errors.hostHeader = ''"
                />
                <Field.Error v-if="errors.hostHeader">{{ errors.hostHeader }}</Field.Error>
              </Field>
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <ServiceCacheSection
      v-model:browser-cache="form.browserCache"
      v-model:browser-max-ttl="form.browserMaxTtl"
      v-model:cache="form.cache"
      v-model:cache-max-ttl="form.cacheMaxTtl"
      :labels="labels"
    />

    <SettingsGroup :label="copy.debugRules">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              :title="copy.active"
              :description="copy.debugRulesDescription"
              variant="compact"
            >
              <Switch
                v-model="form.debugRules"
                :aria-label="copy.active"
              />
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>
  </CreationFrame>
</template>
