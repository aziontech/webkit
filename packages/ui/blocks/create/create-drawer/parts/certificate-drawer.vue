<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerTrigger from '@aziontech/ui/drawer-trigger'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import StatusIndicator, { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import Textarea from '@aziontech/ui/textarea'
  import ToggleGroup, { type ToggleGroupOption } from '@aziontech/ui/toggle-group'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { parsePemCertificate } from '@aziontech/ui/utils/pem'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { useDrawerGuard } from '../composables/use-drawer-guard'
  import { DRAWER_COPY, type DrawerCopy } from '../lib/drawer-copy'
  import { sampleCertificatePem } from '../sample'
  import FormDrawer from './form-drawer.vue'
  import UnsavedChangesDialog from './unsaved-changes-dialog.vue'

  interface CertificateForm {
    name: string
    kind: string
    certificate: string
    privateKey: string
  }

  type FormErrors = Partial<Record<'name' | 'certificate' | 'privateKey', string>>

  interface Expiry {
    severity: StatusIndicatorSeverity
    label: string
    message: string
  }

  const props = withDefaults(
    defineProps<{
      /** The save is in flight: the fieldset locks and the button spins. The app closes the drawer through `v-model:open` once it succeeds. */
      loading?: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<DrawerCopy>
    }>(),
    { loading: false, labels: () => ({}) }
  )

  const emit = defineEmits<{
    /** A valid Create certificate, with the parsed expiry: run the request, then close the drawer and confirm it. */
    submit: [event: Event, values: CertificateForm & { name: string; notAfter: Date }]
  }>()

  const copy = computed<DrawerCopy>(() => ({ ...DRAWER_COPY, ...props.labels }))
  const KINDS = computed<ToggleGroupOption[]>(() => [
    { label: copy.value.serverCertificate, value: 'server' },
    { label: copy.value.trustedCa, value: 'ca' }
  ])
  const kindHint = computed(() =>
    form.kind === 'server' ? copy.value.serverHint : form.kind === 'ca' ? copy.value.caHint : ''
  )

  const certificateHeader = '-----BEGIN CERTIFICATE-----'
  const privateKeyHeader = '-----BEGIN PRIVATE KEY-----'

  const DAY = 86_400_000
  const RENEW_WITHIN_DAYS = 30

  const { formatDate: formatLocaleDate } = useLocale()

  const formatDate = (date: Date) =>
    formatLocaleDate(date, { dateStyle: 'medium', timeZone: 'UTC' })

  const blankForm = (): CertificateForm => ({
    name: '',
    kind: 'server',
    certificate: '',
    privateKey: ''
  })
  const open = defineModel<boolean>('open', { default: false })
  const form = reactive(blankForm())
  const submitted = ref(false)
  const submitting = computed(() => props.loading)
  const certificatePicker = useFilePicker({ accept: '.pem,.crt,.cer,application/x-pem-file' })
  const uploadStatus = ref('')
  const NOW = Date.UTC(2026, 10, 10, 12)

  watch(open, (isOpen) => {
    if (!isOpen) return
    Object.assign(form, blankForm(), {
      name: 'shop.example.com',
      certificate: sampleCertificatePem
    })
    submitted.value = false
    uploadStatus.value = ''
    nextTick(() => guard.commit())
  })

  const parsed = computed(() => parsePemCertificate(form.certificate))
  const readable = computed(() => (parsed.value && !parsed.value.invalid ? parsed.value : null))
  const daysLeft = computed(() =>
    readable.value ? Math.floor((readable.value.notAfter.getTime() - NOW) / DAY) : null
  )
  const expiry = computed((): Expiry | null => {
    const notAfter = readable.value?.notAfter
    if (daysLeft.value === null || !notAfter) return null
    if (daysLeft.value < 0) {
      return {
        severity: 'danger',
        label: copy.value.expired,
        message: copy.value.expiredMessage(formatDate(notAfter))
      }
    }
    if (daysLeft.value <= RENEW_WITHIN_DAYS) {
      return {
        severity: 'warning',
        label: copy.value.expiresIn(daysLeft.value),
        message: copy.value.expiresSoonMessage
      }
    }
    return {
      severity: 'success',
      label: copy.value.validFor(daysLeft.value),
      message: ''
    }
  })

  const errors = computed((): FormErrors => {
    if (!submitted.value) return {}
    const list: FormErrors = {}
    if (!form.name.trim()) list.name = copy.value.nameRequired
    if (!form.certificate.trim()) list.certificate = copy.value.certificateMissing
    else if (!parsed.value || parsed.value.invalid) list.certificate = copy.value.certificateInvalid
    else if (expiry.value?.severity === 'danger') list.certificate = expiry.value.message
    if (form.kind === 'server') {
      if (!form.privateKey.trim()) list.privateKey = copy.value.privateKeyMissing
      else if (!/-----BEGIN (EC |RSA )?PRIVATE KEY-----/.test(form.privateKey))
        list.privateKey = copy.value.privateKeyInvalid
    }
    return list
  })

  const pickCertificate = async () => {
    const [file] = await certificatePicker.open()
    if (!file) return
    form.certificate = await file.text()
    uploadStatus.value = copy.value.fileLoaded(file.name, readable.value?.subject ?? '')
  }

  const submit = async (event: Event) => {
    if (submitting.value) return
    submitted.value = true
    const certificate = parsed.value
    if (Object.keys(errors.value).length || !certificate || certificate.invalid) {
      await nextTick()
      const formEl = event.target instanceof HTMLFormElement ? event.target : null
      formEl?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    emit('submit', event, { ...form, name: form.name.trim(), notAfter: certificate.notAfter })
  }

  const { guard, onOpenChange } = useDrawerGuard({
    open,
    busy: () => submitting.value,
    source: () => form,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })
</script>

<template>
  <FormDrawer
    data-block="create/create-drawer"
    :open="open"
    :title="copy.createCertificate"
    :description="copy.certificateDescription"
    :submit-label="copy.save"
    :shortcut-label="copy.saveCertificate"
    :labels="labels"
    :busy="submitting"
    @update:open="onOpenChange"
    @submit="submit"
  >
    <template #trigger>
      <DrawerTrigger>
        <div class="w-full md:w-fit">
          <Button
            :label="copy.createCertificate"
            icon="az az-plus"
            variant="primary"
            size="large"
            class="w-full"
          />
        </div>
      </DrawerTrigger>
    </template>

    <SettingsGroup
      :label="copy.general"
      :hint="copy.certificateGeneralHint"
    >
      <Field
        required
        :invalid="Boolean(errors.name)"
      >
        <Field.Label>{{ copy.nameTitle }}</Field.Label>
        <Input
          v-model="form.name"
          size="large"
          :placeholder="copy.certificateNamePlaceholder"
          autocomplete="off"
        />
        <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
      </Field>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.certificate"
      :hint="kindHint"
    >
      <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
        <ToggleGroup
          v-model="form.kind"
          :options="KINDS"
          :aria-label="copy.certificateType"
          size="medium"
        />

        <Field
          required
          :invalid="Boolean(errors.certificate)"
        >
          <div class="flex min-w-0 flex-wrap items-center justify-between gap-(--spacing-xs)">
            <Field.Label>{{ copy.certificatePem }}</Field.Label>
            <Button
              type="button"
              :label="copy.uploadFile"
              icon="az az-upload"
              variant="outline"
              size="small"
              @click="pickCertificate"
            />
          </div>
          <Textarea
            v-model="form.certificate"
            :rows="8"
            monospace
            spellcheck="false"
            :placeholder="certificateHeader"
          />
          <Field.Description>{{ copy.certificatePemHint }}</Field.Description>
          <Field.Error v-if="errors.certificate">{{ errors.certificate }}</Field.Error>
        </Field>
        <p
          class="sr-only"
          role="status"
          aria-live="polite"
        >
          {{ uploadStatus }}
        </p>

        <section
          v-if="parsed && !parsed.invalid"
          class="flex min-w-0 flex-col gap-(--spacing-sm) rounded-(--shape-card) border border-(--border-muted) bg-(--bg-surface) p-(--spacing-md)"
          :aria-label="copy.certificateDetails"
          data-testid="certificate-details"
        >
          <KeyValueList
            :columns="2"
            :aria-label="copy.certificateDetails"
          >
            <KeyValueList.Item :label="copy.issuedTo">{{
              parsed.subject || copy.noCommonName
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.issuedBy">{{
              parsed.issuer || copy.noCommonName
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.validFrom">{{
              formatDate(parsed.notBefore)
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.expires">
              <span class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
                <span>{{ formatDate(parsed.notAfter) }}</span>
                <StatusIndicator
                  :severity="expiry?.severity"
                  :label="expiry?.label"
                />
              </span>
            </KeyValueList.Item>
          </KeyValueList>
          <p
            v-if="parsed.chain > 1"
            class="m-0 text-body-sm text-(--text-muted)"
          >
            {{ copy.intermediates(parsed.chain - 1) }}
          </p>
          <p
            v-if="expiry?.message && expiry.severity === 'warning'"
            class="m-0 text-body-sm text-(--text-default)"
          >
            {{ expiry.message }}
          </p>
        </section>

        <Field
          v-if="form.kind === 'server'"
          required
          :invalid="Boolean(errors.privateKey)"
        >
          <Field.Label>{{ copy.privateKeyPem }}</Field.Label>
          <Textarea
            v-model="form.privateKey"
            :rows="6"
            monospace
            spellcheck="false"
            autocomplete="off"
            :placeholder="privateKeyHeader"
          />
          <Field.Description>{{ copy.privateKeyHint }}</Field.Description>
          <Field.Error v-if="errors.privateKey">{{ errors.privateKey }}</Field.Error>
        </Field>
      </div>
    </SettingsGroup>
  </FormDrawer>

  <UnsavedChangesDialog
    data-block="create/create-drawer"
    :guard="guard"
    data-testid="unsaved-changes-dialog"
  />
</template>
