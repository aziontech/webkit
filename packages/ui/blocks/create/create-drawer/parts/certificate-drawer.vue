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

  const KINDS: ToggleGroupOption[] = [
    { label: 'Server certificate', value: 'server' },
    { label: 'Trusted CA', value: 'ca' }
  ]
  const KIND_HINTS: Record<string, string> = {
    server:
      'The certificate your domains present, with the private key that signed it. Intermediate certificates go after it in the same field.',
    ca: 'A certificate authority whose client certificates your services accept for mutual TLS.'
  }
  const props = withDefaults(
    defineProps<{
      /** The save is in flight: the fieldset locks and the button spins. The app closes the drawer through `v-model:open` once it succeeds. */
      loading?: boolean
    }>(),
    { loading: false }
  )

  const emit = defineEmits<{
    /** A valid Create certificate, with the parsed expiry: run the request, then close the drawer and confirm it. */
    submit: [values: CertificateForm & { name: string; notAfter: Date }]
  }>()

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
        label: 'Expired',
        message: `This certificate expired on ${formatDate(notAfter)}. Paste a current one.`
      }
    }
    if (daysLeft.value <= RENEW_WITHIN_DAYS) {
      return {
        severity: 'warning',
        label: `Expires in ${daysLeft.value} ${daysLeft.value === 1 ? 'day' : 'days'}`,
        message: 'It can be saved, but renew it before it expires or the domains stop serving TLS.'
      }
    }
    return {
      severity: 'success',
      label: `Valid for ${daysLeft.value} more days`,
      message: ''
    }
  })

  const errors = computed((): FormErrors => {
    if (!submitted.value) return {}
    const list: FormErrors = {}
    if (!form.name.trim()) list.name = 'Name is required.'
    if (!form.certificate.trim()) list.certificate = 'Paste or upload the certificate.'
    else if (!parsed.value || parsed.value.invalid)
      list.certificate =
        'This is not a PEM certificate. It starts with -----BEGIN CERTIFICATE----- and ends with -----END CERTIFICATE-----.'
    else if (expiry.value?.severity === 'danger') list.certificate = expiry.value.message
    if (form.kind === 'server') {
      if (!form.privateKey.trim())
        list.privateKey = 'Paste the private key that signed the certificate.'
      else if (!/-----BEGIN (EC |RSA )?PRIVATE KEY-----/.test(form.privateKey))
        list.privateKey =
          'This is not a PEM private key. It starts with -----BEGIN PRIVATE KEY-----.'
    }
    return list
  })

  const pickCertificate = async () => {
    const [file] = await certificatePicker.open()
    if (!file) return
    form.certificate = await file.text()
    uploadStatus.value = readable.value?.subject
      ? `${file.name} loaded: ${readable.value.subject}.`
      : `${file.name} loaded.`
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
    emit('submit', { ...form, name: form.name.trim(), notAfter: certificate.notAfter })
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
    title="Create certificate"
    description="Import a TLS certificate to serve your domains or to verify client certificates."
    submit-label="Save"
    shortcut-label="Save certificate"
    :busy="submitting"
    @update:open="onOpenChange"
    @submit="submit"
  >
    <template #trigger>
      <DrawerTrigger>
        <div class="w-full md:w-fit">
          <Button
            label="Create certificate"
            icon="az az-plus"
            variant="primary"
            size="large"
            class="w-full"
          />
        </div>
      </DrawerTrigger>
    </template>

    <SettingsGroup
      label="General"
      hint="Names the certificate where domains and workloads pick it."
    >
      <Field
        required
        :invalid="Boolean(errors.name)"
      >
        <Field.Label>Name</Field.Label>
        <Input
          v-model="form.name"
          size="large"
          placeholder="shop.example.com"
          autocomplete="off"
        />
        <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
      </Field>
    </SettingsGroup>

    <SettingsGroup
      label="Certificate"
      :hint="KIND_HINTS[form.kind]"
    >
      <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
        <ToggleGroup
          v-model="form.kind"
          :options="KINDS"
          aria-label="Certificate type"
          size="medium"
        />

        <Field
          required
          :invalid="Boolean(errors.certificate)"
        >
          <div class="flex min-w-0 flex-wrap items-center justify-between gap-(--spacing-xs)">
            <Field.Label>Certificate (PEM)</Field.Label>
            <Button
              type="button"
              label="Upload file"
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
            placeholder="-----BEGIN CERTIFICATE-----"
          />
          <Field.Description
            >Paste the certificate, or upload a .pem, .crt or .cer file.</Field.Description
          >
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
          aria-label="Certificate details"
          data-testid="certificate-details"
        >
          <KeyValueList
            :columns="2"
            aria-label="Certificate details"
          >
            <KeyValueList.Item label="Issued to">{{
              parsed.subject || 'No common name'
            }}</KeyValueList.Item>
            <KeyValueList.Item label="Issued by">{{
              parsed.issuer || 'No common name'
            }}</KeyValueList.Item>
            <KeyValueList.Item label="Valid from">{{
              formatDate(parsed.notBefore)
            }}</KeyValueList.Item>
            <KeyValueList.Item label="Expires">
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
            {{ parsed.chain - 1 }} intermediate
            {{ parsed.chain === 2 ? 'certificate' : 'certificates' }} follow it.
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
          <Field.Label>Private key (PEM)</Field.Label>
          <Textarea
            v-model="form.privateKey"
            :rows="6"
            monospace
            spellcheck="false"
            autocomplete="off"
            placeholder="-----BEGIN PRIVATE KEY-----"
          />
          <Field.Description
            >Stored encrypted and never shown again; paste a new key to replace
            it.</Field.Description
          >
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
