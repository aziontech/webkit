<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import NumberInput from '@aziontech/ui/number-input'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Subheader from '@aziontech/ui/subheader'
  import Switch from '@aziontech/ui/switch'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'

  import { FORM_VALIDATION_COPY, type FormValidationCopy } from '../form-validation-copy'
  import { sampleOriginError, sampleOrigins } from '../sample'
  import type { FormValidationOrigin, FormValidationService } from '../types'
  import OriginSection from './origin-section.vue'
  import ProtocolSection from './protocol-section.vue'
  import ServiceHeader from './service-header.vue'

  export type { FormValidationOrigin, FormValidationService } from '../types'

  export interface FormValidationSectionProps {
    /** The origins the select offers; a chosen origin missing from the list is cleared and the select turns invalid. Left out, the sample renders. */
    origins?: FormValidationOrigin[]
    /** Why the server refused the save; the danger Alert under the Origin heading says it and the select turns invalid. Left out, the sample message renders; pass an empty string for none. */
    originError?: string
    /** Reload origins is in flight: its button spins, a Skeleton replaces the select and Save is disabled. */
    reloading?: boolean
    /** The save request is in flight: Save spins and the fields are disabled. */
    submitting?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FormValidationCopy>
  }

  const props = withDefaults(defineProps<FormValidationSectionProps>(), {
    origins: undefined,
    originError: undefined,
    reloading: false,
    submitting: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: FormValidationService]
    cancel: [event: MouseEvent]
    'reload-origins': [event: MouseEvent]
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const copy = computed<FormValidationCopy>(() => ({ ...FORM_VALIDATION_COPY, ...props.labels }))
  const origins = computed<FormValidationOrigin[]>(() => props.origins ?? sampleOrigins)
  const rejection = computed(() => props.originError ?? sampleOriginError)
  const form = reactive<FormValidationService>({
    name: 'checkout-web',
    protocolUsage: 'https',
    httpPorts: ['80'],
    compression: true,
    rateLimiting: false,
    imageOptimization: false,
    secondaryCache: false,
    originId: 'origin-web-prod',
    hostHeader: '${host}',
    browserMaxTtl: 0,
    cacheMaxTtl: 60,
    debugRules: false
  })
  const errors = reactive({
    name: '',
    httpPorts: '',
    originId: '',
    hostHeader: ''
  })
  const alertMessage = ref('')

  const focusOrigin = async () => {
    await nextTick()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document
      .querySelector('#ev-origin-heading h2')
      ?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    document.getElementById('ev-origin')?.focus({ preventScroll: true })
  }

  watch(
    rejection,
    (next) => {
      alertMessage.value = next
      if (next) errors.originId = copy.value.originGone
    },
    { immediate: true }
  )

  watch(
    origins,
    (next) => {
      if (form.originId && !next.some((origin) => origin.value === form.originId)) {
        form.originId = ''
        errors.originId = copy.value.originMissing
      }
    },
    { immediate: true }
  )

  watch(rejection, (next) => {
    if (next && !props.reloading) focusOrigin()
  })

  onMounted(() => {
    if (alertMessage.value && !props.reloading) focusOrigin()
  })

  const reloadOrigins = (event: MouseEvent) => {
    if (props.reloading) return
    emit('reload-origins', event)
  }

  const onOriginChange = () => {
    errors.originId = ''
    alertMessage.value = ''
  }

  const validate = () => {
    errors.name = form.name.trim() ? '' : copy.value.nameRequired
    errors.httpPorts = form.httpPorts.length ? '' : copy.value.httpPortsRequired
    errors.originId = form.originId ? '' : copy.value.originRequired
    errors.hostHeader = form.hostHeader.trim() ? '' : copy.value.hostHeaderRequired
    return !errors.name && !errors.httpPorts && !errors.originId && !errors.hostHeader
  }

  const focusFirstError = async () => {
    const id = errors.name
      ? 'ev-name'
      : errors.httpPorts
        ? 'ev-httpPorts'
        : errors.originId
          ? 'ev-origin'
          : 'ev-hostHeader'
    await nextTick()
    document.getElementById(id)?.focus()
  }

  const submit = (event: Event) => {
    if (props.submitting || props.reloading) return
    alertMessage.value = ''
    if (!validate()) {
      focusFirstError()
      return
    }
    emit('submit', event, { ...form, httpPorts: [...form.httpPorts] })
  }
</script>

<template>
  <div
    data-block="state/state-form-validation"
    class="flex h-dvh flex-col bg-(--bg-canvas)"
  >
    <ServiceHeader :labels="labels" />
    <main class="animate-page-enter motion-reduce:animate-none min-h-0 flex-1 overflow-auto">
      <form
        class="flex min-h-full flex-col"
        :aria-label="copy.createService"
        novalidate
        @submit.prevent="submit"
      >
        <div class="layout-column-form-single layout-boundary flex flex-1 flex-col">
          <fieldset
            class="layout-section-start mx-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="submitting"
          >
            <legend class="sr-only">{{ copy.createService }}</legend>

            <section class="flex flex-col gap-(--layout-group-gap)">
              <Subheader :title="copy.general" />
              <Card :padded="false">
                <template #default>
                  <Item.List>
                    <SettingsRow
                      :title="copy.name"
                      required
                      :description="copy.nameDescription"
                    >
                      <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                        <div class="flex w-full flex-col gap-(--spacing-xs)">
                          <Input
                            id="ev-name"
                            v-model="form.name"
                            size="large"
                            class="w-full"
                            :aria-label="copy.name"
                            required
                            :invalid="!!errors.name"
                            :aria-describedby="errors.name ? 'ev-name-error' : undefined"
                            :disabled="submitting"
                            @update:model-value="errors.name = ''"
                          />
                          <FieldError
                            v-if="errors.name"
                            id="ev-name-error"
                            >{{ errors.name }}</FieldError
                          >
                        </div>
                      </div>
                    </SettingsRow>
                  </Item.List>
                </template>
              </Card>
            </section>

            <ProtocolSection
              v-model:form="form"
              v-model:errors="errors"
              :submitting="submitting"
              :labels="labels"
            />

            <section class="layout-section-start flex flex-col gap-(--layout-group-gap)">
              <Subheader :title="copy.features" />
              <Card :padded="false">
                <template #default>
                  <Item.List>
                    <SettingsRow
                      :title="copy.compression"
                      :description="copy.compressionDescription"
                      variant="compact"
                    >
                      <Switch
                        v-model="form.compression"
                        :aria-label="copy.compression"
                        :disabled="submitting"
                      />
                    </SettingsRow>
                    <SettingsRow
                      :title="copy.rateLimiting"
                      :description="copy.rateLimitingDescription"
                      variant="compact"
                    >
                      <Switch
                        v-model="form.rateLimiting"
                        :aria-label="copy.rateLimiting"
                        :disabled="submitting"
                      />
                    </SettingsRow>
                    <SettingsRow
                      :title="copy.imageOptimization"
                      :description="copy.imageOptimizationDescription"
                      variant="compact"
                    >
                      <Switch
                        v-model="form.imageOptimization"
                        :aria-label="copy.imageOptimization"
                        :disabled="submitting"
                      />
                    </SettingsRow>
                    <SettingsRow
                      :title="copy.secondaryCache"
                      :description="copy.secondaryCacheDescription"
                      variant="compact"
                    >
                      <Switch
                        v-model="form.secondaryCache"
                        :aria-label="copy.secondaryCache"
                        :disabled="submitting"
                      />
                    </SettingsRow>
                  </Item.List>
                </template>
              </Card>
            </section>

            <OriginSection
              v-model:form="form"
              :origins="origins"
              :alert-message="alertMessage"
              v-model:errors="errors"
              :reloading="reloading"
              :submitting="submitting"
              :labels="labels"
              @reload="reloadOrigins"
              @origin-change="onOriginChange"
            />

            <section class="layout-section-start flex flex-col gap-(--layout-group-gap)">
              <Subheader :title="copy.cachePolicies" />
              <Card :padded="false">
                <template #default>
                  <Item.List>
                    <SettingsRow
                      :title="copy.browserMaxTtl"
                      :description="copy.browserMaxTtlDescription"
                    >
                      <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                        <NumberInput
                          v-model="form.browserMaxTtl"
                          size="large"
                          class="w-full"
                          :min="0"
                          :disabled="submitting"
                          :aria-label="copy.browserMaxTtlLabel"
                        />
                      </div>
                    </SettingsRow>
                    <SettingsRow
                      :title="copy.cacheMaxTtl"
                      :description="copy.cacheMaxTtlDescription"
                    >
                      <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                        <NumberInput
                          v-model="form.cacheMaxTtl"
                          size="large"
                          class="w-full"
                          :min="0"
                          :disabled="submitting"
                          :aria-label="copy.cacheMaxTtlLabel"
                        />
                      </div>
                    </SettingsRow>
                  </Item.List>
                </template>
              </Card>
            </section>

            <section class="layout-section-start flex flex-col gap-(--layout-group-gap)">
              <Subheader :title="copy.debugRules" />
              <Card :padded="false">
                <template #default>
                  <Item.List>
                    <SettingsRow
                      :title="copy.active"
                      :description="copy.activeDescription"
                      variant="compact"
                    >
                      <Switch
                        v-model="form.debugRules"
                        :aria-label="copy.active"
                        :disabled="submitting"
                      />
                    </SettingsRow>
                  </Item.List>
                </template>
              </Card>
            </section>
          </fieldset>
        </div>

        <SaveBar
          variant="centered"
          shortcut="meta+s"
          @save="submit"
        >
          <template #actions>
            <Button
              type="button"
              :label="copy.cancel"
              variant="outline"
              size="medium"
              :disabled="submitting"
              @click="emit('cancel', $event)"
            />
            <Button
              variant="primary"
              size="medium"
              :loading="submitting"
              :disabled="reloading"
              type="submit"
              :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
            >
              {{ copy.save }}
              <Kbd
                meta
                size="small"
                aria-hidden="true"
                >S</Kbd
              >
            </Button>
          </template>
        </SaveBar>
      </form>
    </main>
  </div>
</template>
