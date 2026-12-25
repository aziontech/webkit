<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Textarea from '@aziontech/ui/textarea'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, reactive, ref } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import type { FieldProblems } from './edit-resource.use-deploy-on-save'
  import type { ProtocolsCertificateUpload } from './edit-resource.use-protocols-settings'

  export interface ProtocolsUploadDrawerProps {
    /** The names the account already uses; a certificate cannot take one of them. */
    taken?: string[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ProtocolsUploadDrawerProps>(), {
    taken: () => [],
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** A valid certificate to store. */
    upload: [event: Event, certificate: ProtocolsCertificateUpload]
  }>()

  const uploadOpen = defineModel<boolean>('open', { default: false })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const upload = reactive({ name: '', pem: '' })
  const uploadErrors = reactive<FieldProblems>({})

  const nameProblem = (name: string) =>
    name
      ? { type: 'invalid' as const, message: copy.value.uploadNameInvalid }
      : { type: 'required' as const, message: copy.value.uploadNameRequired }
  const pemProblem = (pem: string) =>
    pem
      ? {
          type: 'invalid' as const,
          message: copy.value.uploadPemInvalid
        }
      : { type: 'required' as const, message: copy.value.uploadPemRequired }

  const submitUpload = (event: Event) => {
    Object.keys(uploadErrors).forEach((key) => delete uploadErrors[key])
    const name = upload.name.trim()
    if (!/^[a-z0-9-]+$/.test(name)) uploadErrors.name = nameProblem(name)
    else if (props.taken.includes(name))
      uploadErrors.name = { type: 'invalid', message: copy.value.uploadNameTaken }
    if (!upload.pem.includes('BEGIN CERTIFICATE')) uploadErrors.pem = pemProblem(upload.pem.trim())
    if (Object.keys(uploadErrors).length) return
    emit('upload', event, { name, pem: upload.pem.trim() })
    upload.name = ''
    upload.pem = ''
    uploadOpen.value = false
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.uploadCertificate,
    group: copy.value.shortcutGroupDrawer,
    element: formEl,
    when: () => uploadOpen.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    v-model:open="uploadOpen"
    side="end"
    size="large"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex h-full min-h-0 flex-col"
        novalidate
        @submit.prevent="submitUpload"
      >
        <PanelHeader class="w-full">
          <DrawerTitle>{{ copy.uploadCertificate }}</DrawerTitle>
        </PanelHeader>
        <PanelBody>
          <div class="flex flex-col gap-(--spacing-md)">
            <DrawerDescription>
              {{ copy.uploadDescription }}
            </DrawerDescription>
            <Field>
              <Field.Label for="protocols-upload-name">
                <span class="text-label-md">{{ copy.nameTitle }}</span>
              </Field.Label>
              <Input
                id="protocols-upload-name"
                v-model="upload.name"
                size="large"
                class="w-full"
                :placeholder="copy.uploadNamePlaceholder"
                autocomplete="off"
                required
                :invalid="!!uploadErrors.name"
                :aria-describedby="uploadErrors.name ? 'protocols-upload-name-message' : undefined"
              />
              <FieldError
                v-if="uploadErrors.name"
                id="protocols-upload-name-message"
                >{{ uploadErrors.name.message }}</FieldError
              >
            </Field>
            <Field>
              <Field.Label for="protocols-upload-pem">
                <span class="text-label-md">{{ copy.uploadCertificateLabel }}</span>
              </Field.Label>
              <Textarea
                id="protocols-upload-pem"
                v-model="upload.pem"
                class="w-full"
                :rows="8"
                :placeholder="copy.uploadPemPlaceholder"
                required
                :invalid="!!uploadErrors.pem"
                :aria-describedby="uploadErrors.pem ? 'protocols-upload-pem-message' : undefined"
              />
              <FieldError
                v-if="uploadErrors.pem"
                id="protocols-upload-pem-message"
                >{{ uploadErrors.pem.message }}</FieldError
              >
            </Field>
          </div>
        </PanelBody>
        <PanelFooter>
          <Button
            type="button"
            :label="copy.cancel"
            variant="outline"
            @click="uploadOpen = false"
          />
          <Button
            type="submit"
            variant="primary"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            {{ copy.upload }}
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
</template>
