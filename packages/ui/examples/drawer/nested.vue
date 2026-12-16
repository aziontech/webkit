<script setup>
  import Button from '@aziontech/ui/button'
  import Drawer from '@aziontech/ui/drawer'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import Select from '@aziontech/ui/select'
  import Textarea from '@aziontech/ui/textarea'
  import { toast, Toaster } from '@aziontech/ui/toast'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { nextTick, reactive, ref, watch } from 'vue'

  const CREATE_CERTIFICATE = '__create-certificate__'

  const certificates = ref([{ value: 'cert-www', label: 'www.example.com' }])
  const certificateLabel = (value) =>
    certificates.value.find((certificate) => certificate.value === value)?.label ?? ''

  const domainOpen = ref(false)
  const domainFormEl = ref(null)
  const domain = reactive({ address: '', certificate: '' })
  const domainErrors = reactive({ address: '', certificate: '' })
  const domainSubmitting = ref(false)
  const certificateSelectOpen = ref(false)

  const certificateOpen = ref(false)
  const certificateFormEl = ref(null)
  const certificate = reactive({ name: '', pem: '', privateKey: '' })
  const certificateErrors = reactive({ name: '', pem: '', privateKey: '' })
  const certificateSubmitting = ref(false)

  watch(domainOpen, (open) => {
    if (!open) return
    Object.assign(domain, { address: '', certificate: '' })
    Object.assign(domainErrors, { address: '', certificate: '' })
  })

  watch(certificateOpen, (open) => {
    if (!open) return
    Object.assign(certificate, { name: '', pem: '', privateKey: '' })
    Object.assign(certificateErrors, { name: '', pem: '', privateKey: '' })
  })

  const onCertificateModel = (value) => {
    if (value === CREATE_CERTIFICATE) {
      certificateSelectOpen.value = false
      certificateOpen.value = true
      return
    }
    domain.certificate = value
    domainErrors.certificate = ''
  }

  const submitDomain = async () => {
    if (domainSubmitting.value) return
    domainErrors.address = domain.address.trim() ? '' : 'Enter the address of the domain.'
    domainErrors.certificate = domain.certificate ? '' : 'Select or create a certificate.'
    if (domainErrors.address || domainErrors.certificate) {
      await nextTick()
      focusFirstInvalid(domainFormEl.value)
      return
    }
    domainSubmitting.value = true
    try {
      toast.success(`Domain "${domain.address.trim()}" added.`)
      domainOpen.value = false
    } finally {
      domainSubmitting.value = false
    }
  }

  const submitCertificate = async () => {
    if (certificateSubmitting.value) return
    certificateErrors.name = certificate.name.trim() ? '' : 'Enter a name for the certificate.'
    certificateErrors.pem = certificate.pem.trim() ? '' : 'Paste the certificate.'
    certificateErrors.privateKey = certificate.privateKey.trim()
      ? ''
      : 'Paste the private key that signed the certificate.'
    if (certificateErrors.name || certificateErrors.pem || certificateErrors.privateKey) {
      await nextTick()
      focusFirstInvalid(certificateFormEl.value)
      return
    }
    certificateSubmitting.value = true
    try {
      const value = `cert-${certificates.value.length + 1}`
      const label = certificate.name.trim()
      certificates.value = [{ value, label }, ...certificates.value]
      domain.certificate = value
      domainErrors.certificate = ''
      toast.success(`Certificate "${label}" created.`)
      certificateOpen.value = false
    } finally {
      certificateSubmitting.value = false
    }
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  useShortcuts({
    keys: 'meta+enter',
    label: 'Add domain',
    group: 'Drawer',
    element: domainFormEl,
    when: () => domainOpen.value,
    handler: () => domainFormEl.value?.requestSubmit()
  })

  useShortcuts({
    keys: 'meta+enter',
    label: 'Create certificate',
    group: 'Drawer',
    element: certificateFormEl,
    when: () => certificateOpen.value,
    handler: () => certificateFormEl.value?.requestSubmit()
  })
</script>

<template>
  <Toaster position="bottom-end" />

  <Drawer
    v-model:open="domainOpen"
    side="end"
    size="large"
  >
    <Drawer.Trigger>
      <Button
        label="Add domain"
        icon="az az-plus"
        variant="outline"
        size="medium"
      />
    </Drawer.Trigger>
    <Drawer.Content>
      <form
        ref="domainFormEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-label="Add domain"
        novalidate
        @submit.prevent="submitDomain"
      >
        <Drawer.Header class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <Drawer.Title>Add domain</Drawer.Title>
            <Drawer.Description>
              The address this application answers on and the certificate it is served with.
            </Drawer.Description>
          </div>
        </Drawer.Header>
        <Drawer.Body>
          <Field.Set :disabled="domainSubmitting">
            <Field.Legend>Domain</Field.Legend>
            <Field.Description>Requests to this address are served over HTTPS.</Field.Description>
            <Field.Group>
              <Field
                required
                :invalid="!!domainErrors.address"
              >
                <Field.Label>Address</Field.Label>
                <Input
                  v-model="domain.address"
                  name="address"
                  autocomplete="off"
                  :spellcheck="false"
                  placeholder="app.example.com"
                  @update:model-value="domainErrors.address = ''"
                />
                <Field.Description>The hostname you own, without the protocol.</Field.Description>
                <Field.Error v-if="domainErrors.address">{{ domainErrors.address }}</Field.Error>
              </Field>
              <Field
                required
                :invalid="!!domainErrors.certificate"
              >
                <Field.Label>Certificate</Field.Label>
                <Select
                  :model-value="domain.certificate"
                  v-model:open="certificateSelectOpen"
                  placeholder="Select a certificate"
                  :display-value="certificateLabel"
                  @update:model-value="onCertificateModel"
                >
                  <Select.Trigger />
                  <Select.Content>
                    <Select.Item
                      v-for="option in certificates"
                      :key="option.value"
                      :value="option.value"
                    >
                      {{ option.label }}
                    </Select.Item>
                    <template #footer>
                      <Select.Item
                        :value="CREATE_CERTIFICATE"
                        icon="az az-circle-plus"
                        class="w-full"
                      >
                        Create certificate
                      </Select.Item>
                    </template>
                  </Select.Content>
                </Select>
                <Field.Description>
                  The TLS certificate that serves this address over HTTPS.
                </Field.Description>
                <Field.Error v-if="domainErrors.certificate">{{
                  domainErrors.certificate
                }}</Field.Error>
              </Field>
            </Field.Group>
          </Field.Set>
        </Drawer.Body>
        <Drawer.Footer>
          <Button
            type="button"
            label="Cancel"
            variant="outline"
            size="medium"
            :disabled="domainSubmitting"
            @click="domainOpen = false"
          />
          <Button
            type="submit"
            variant="primary"
            size="medium"
            :loading="domainSubmitting"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            Add domain
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </Drawer.Footer>
      </form>
    </Drawer.Content>
  </Drawer>

  <Drawer
    v-model:open="certificateOpen"
    side="end"
    size="medium"
  >
    <Drawer.Content>
      <form
        ref="certificateFormEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-label="Create certificate"
        novalidate
        @submit.prevent="submitCertificate"
      >
        <Drawer.Header class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <Drawer.Title>Create certificate</Drawer.Title>
            <Drawer.Description>
              Import a TLS certificate. Once saved, it is selected in the domain you are adding.
            </Drawer.Description>
          </div>
        </Drawer.Header>
        <Drawer.Body>
          <Field.Group>
            <Field.Set :disabled="certificateSubmitting">
              <Field.Legend>General</Field.Legend>
              <Field.Group>
                <Field
                  required
                  :invalid="!!certificateErrors.name"
                >
                  <Field.Label>Name</Field.Label>
                  <Input
                    v-model="certificate.name"
                    name="certificate-name"
                    autocomplete="off"
                    :spellcheck="false"
                    placeholder="app.example.com"
                    @update:model-value="certificateErrors.name = ''"
                  />
                  <Field.Description>
                    Names the certificate where domains and workloads pick it.
                  </Field.Description>
                  <Field.Error v-if="certificateErrors.name">{{
                    certificateErrors.name
                  }}</Field.Error>
                </Field>
              </Field.Group>
            </Field.Set>
            <Field.Separator />
            <Field.Set :disabled="certificateSubmitting">
              <Field.Legend>Certificate</Field.Legend>
              <Field.Description>Paste both parts in PEM format.</Field.Description>
              <Field.Group>
                <Field
                  required
                  :invalid="!!certificateErrors.pem"
                >
                  <Field.Label>Certificate (PEM)</Field.Label>
                  <Textarea
                    v-model="certificate.pem"
                    name="certificate-pem"
                    :spellcheck="false"
                    monospace
                    placeholder="-----BEGIN CERTIFICATE-----"
                    @update:model-value="certificateErrors.pem = ''"
                  />
                  <Field.Description>
                    Intermediate certificates go after it in the same field.
                  </Field.Description>
                  <Field.Error v-if="certificateErrors.pem">{{
                    certificateErrors.pem
                  }}</Field.Error>
                </Field>
                <Field
                  required
                  :invalid="!!certificateErrors.privateKey"
                >
                  <Field.Label>Private key (PEM)</Field.Label>
                  <Textarea
                    v-model="certificate.privateKey"
                    name="certificate-private-key"
                    :spellcheck="false"
                    monospace
                    placeholder="-----BEGIN PRIVATE KEY-----"
                    @update:model-value="certificateErrors.privateKey = ''"
                  />
                  <Field.Description
                    >The private key that signed the certificate.</Field.Description
                  >
                  <Field.Error v-if="certificateErrors.privateKey">{{
                    certificateErrors.privateKey
                  }}</Field.Error>
                </Field>
              </Field.Group>
            </Field.Set>
          </Field.Group>
        </Drawer.Body>
        <Drawer.Footer>
          <Button
            type="button"
            label="Cancel"
            variant="outline"
            size="medium"
            :disabled="certificateSubmitting"
            @click="certificateOpen = false"
          />
          <Button
            type="submit"
            variant="primary"
            size="medium"
            :loading="certificateSubmitting"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            Create certificate
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </Drawer.Footer>
      </form>
    </Drawer.Content>
  </Drawer>
</template>
