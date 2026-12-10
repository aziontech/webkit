<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import MultiSelect from '@aziontech/ui/multi-select'
  import PageHeader from '@aziontech/ui/page-header'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { toast } from '@aziontech/ui/toast'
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

  export interface CreateServiceProps {
    /** Starts as the form looks after Save was pressed: each empty required field is flagged. */
    validated?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PageCopy>
  }

  interface PortOption {
    label: string
    value: string
  }

  const props = withDefaults(defineProps<CreateServiceProps>(), {
    validated: false,
    labels: () => ({})
  })

  const copy = computed<PageCopy>(() => ({ ...PAGE_COPY, ...props.labels }))
  const breadcrumb = computed(() => [
    { label: copy.value.services, href: '/services' },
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
    onCreated: () => toast.success(copy.value.created(form.name.trim()))
  })

  onMounted(() => nameEl.value?.focus())
</script>

<template>
  <div class="flex h-dvh flex-col bg-(--bg-canvas)">
    <CreationHeader
      :back-label="copy.backToServices"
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
                      <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                        <div class="flex w-full flex-col gap-(--spacing-xs)">
                          <Input
                            ref="nameEl"
                            v-model="form.name"
                            size="large"
                            class="w-full"
                            :aria-label="copy.nameTitle"
                            :placeholder="copy.serviceNamePlaceholder"
                            required
                            :invalid="!!errors.name"
                            :aria-describedby="errors.name ? 'app-name-error' : undefined"
                            @update:model-value="errors.name = ''"
                          />
                          <FieldError
                            v-if="errors.name"
                            id="app-name-error"
                            >{{ errors.name }}</FieldError
                          >
                        </div>
                      </div>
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
                      <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                        <div class="flex w-full flex-col gap-(--spacing-xs)">
                          <MultiSelect
                            :options="httpPorts"
                            v-model="form.httpPorts"
                            size="large"
                            class="w-full"
                            :placeholder="copy.selectPorts"
                            required
                            :invalid="!!errors.httpPorts"
                            :display-value="portsLabel(httpPorts)"
                            @update:model-value="errors.httpPorts = ''"
                          >
                            <MultiSelect.Trigger
                              id="app-httpPorts"
                              :aria-label="copy.httpPorts"
                              :aria-describedby="
                                errors.httpPorts ? 'app-httpPorts-error' : undefined
                              "
                            />
                            <MultiSelect.Content />
                          </MultiSelect>
                          <FieldError
                            v-if="errors.httpPorts"
                            id="app-httpPorts-error"
                            >{{ errors.httpPorts }}</FieldError
                          >
                        </div>
                      </div>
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
                      <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                        <div class="flex w-full flex-col gap-(--spacing-xs)">
                          <Input
                            v-model="form.address"
                            size="large"
                            class="w-full"
                            :aria-label="copy.address"
                            :placeholder="copy.domainPlaceholder"
                            required
                            :invalid="!!errors.address"
                            :aria-describedby="errors.address ? 'app-address-error' : undefined"
                            @update:model-value="errors.address = ''"
                          />
                          <FieldError
                            v-if="errors.address"
                            id="app-address-error"
                            >{{ errors.address }}</FieldError
                          >
                        </div>
                      </div>
                    </SettingsRow>
                    <SettingsRow
                      required
                      stackable
                      :title="copy.hostHeader"
                      :description="copy.hostHeaderDescription"
                    >
                      <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                        <div class="flex w-full flex-col gap-(--spacing-xs)">
                          <Input
                            v-model="form.hostHeader"
                            size="large"
                            class="w-full"
                            :aria-label="copy.hostHeader"
                            required
                            :invalid="!!errors.hostHeader"
                            :aria-describedby="
                              errors.hostHeader ? 'app-hostHeader-error' : undefined
                            "
                            @update:model-value="errors.hostHeader = ''"
                          />
                          <FieldError
                            v-if="errors.hostHeader"
                            id="app-hostHeader-error"
                            >{{ errors.hostHeader }}</FieldError
                          >
                        </div>
                      </div>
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
