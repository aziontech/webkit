<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import MultiSelect from '@aziontech/ui/multi-select'
  import PageHeader from '@aziontech/ui/page-header'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed, onMounted, reactive, ref } from 'vue'

  import { PAGE_COPY, type PageCopy } from '../lib/page-copy'
  import {
    httpPortOptions,
    httpsPortOptions,
    protocolPolicyOptions,
    protocolUsageOptions
  } from '../lib/service-options'
  import { useCreateForm } from '../use-create-form'
  import CreationHeader from './creation-header.vue'
  import DiscardDialog from './discard-dialog.vue'
  import ServiceCacheSection from './service-cache-section.vue'
  import ServiceSaveBar from './service-save-bar.vue'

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
    /** Why the create request failed, shown in an inline error with Retry under the page title. */
    error?: string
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
  const errors = reactive({ name: '', httpPorts: '', address: '', hostHeader: '' })
  const nameEl = ref<InstanceType<typeof Input> | null>(null)

  const validate = () => {
    errors.name = form.name.trim() ? '' : copy.value.required
    errors.httpPorts = form.httpPorts.length ? '' : copy.value.httpPortsMissing
    errors.address = form.address.trim() ? '' : copy.value.required
    errors.hostHeader = form.hostHeader.trim() ? '' : copy.value.required
    return !errors.name && !errors.httpPorts && !errors.address && !errors.hostHeader
  }

  if (props.validated) validate()

  const formEl = ref<HTMLFormElement | null>(null)

  const { guard, failure, submitting, submitButton, leave, submit } = useCreateForm({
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

  onMounted(() => nameEl.value?.focus())
</script>

<template>
  <div
    data-block="create/create-page"
    class="flex h-dvh flex-col bg-(--bg-canvas)"
  >
    <CreationHeader
      :back-label="copy.backToServices"
      :home-href="homeHref"
      :breadcrumb="breadcrumb"
      :labels="labels"
      @back="leave"
    />
    <main class="animate-page-enter motion-reduce:animate-none min-h-0 flex-1 overflow-auto">
      <form
        ref="formEl"
        class="flex min-h-full flex-col"
        :aria-label="copy.createService"
        novalidate
        @submit.prevent="submit"
      >
        <div class="layout-column-form-single layout-boundary flex flex-1 flex-col">
          <PageHeader
            :title="copy.createService"
            size="small"
            :description="copy.serviceDescription"
          />

          <Alert
            v-if="failure"
            class="mt-(--layout-section-gap)"
            severity="danger"
            :title="copy.serviceError"
            :label="failure"
            :action-label="copy.retry"
            @action="submit"
          />
          <fieldset
            class="mx-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="submitting"
          >
            <legend class="sr-only">{{ copy.createService }}</legend>

            <section class="layout-section-start flex flex-col gap-(--layout-group-gap)">
              <h2 class="text-title-sm text-(--text-default)">{{ copy.general }}</h2>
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
            </section>

            <section class="layout-section-start flex flex-col gap-(--layout-group-gap)">
              <h2 class="text-title-sm text-(--text-default)">{{ copy.deliverySettings }}</h2>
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
                      stackable
                      :title="copy.httpsPorts"
                      :description="copy.httpsPortsDescription"
                    >
                      <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                        <MultiSelect
                          :options="httpsPorts"
                          v-model="form.httpsPorts"
                          size="large"
                          class="w-full"
                          placeholder="443"
                          :disabled="!httpsEnabled"
                          :display-value="portsLabel(httpsPorts)"
                        >
                          <MultiSelect.Trigger :aria-label="copy.httpsPorts" />
                          <MultiSelect.Content />
                        </MultiSelect>
                      </div>
                    </SettingsRow>
                  </Item.List>
                </template>
              </Card>
            </section>

            <section class="layout-section-start flex flex-col gap-(--layout-group-gap)">
              <h2 class="text-title-sm text-(--text-default)">{{ copy.origins }}</h2>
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
            </section>

            <ServiceCacheSection
              v-model:browser-cache="form.browserCache"
              v-model:browser-max-ttl="form.browserMaxTtl"
              v-model:cache="form.cache"
              v-model:cache-max-ttl="form.cacheMaxTtl"
              :labels="labels"
            />

            <section class="layout-section-start flex flex-col gap-(--layout-group-gap)">
              <h2 class="text-title-sm text-(--text-default)">{{ copy.debugRules }}</h2>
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
            </section>
          </fieldset>
        </div>

        <ServiceSaveBar
          :submitting="submitting"
          :submit-button="submitButton"
          :labels="labels"
          @leave="leave"
          @submit="submit"
        />
      </form>
    </main>
    <DiscardDialog :guard="guard" />
  </div>
</template>
