<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import Field from '@aziontech/ui/field'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import PasswordInput from '@aziontech/ui/password-input'
  import { computed, ref } from 'vue'

  import { PERSONAL_TOKENS_COPY, type PersonalTokensCopy } from './account-personal-tokens.personal-tokens-copy'
  import type { PersonalTokensSecret } from './account-personal-tokens.vue'

  const props = withDefaults(
    defineProps<{
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<PersonalTokensCopy>
    }>(),
    { labels: () => ({}) }
  )

  const secretModel = defineModel<PersonalTokensSecret | null>('secret', { required: true })

  const copy = computed<PersonalTokensCopy>(() => ({ ...PERSONAL_TOKENS_COPY, ...props.labels }))

  const revealOpen = computed(() => secretModel.value !== null)
  const revealed = computed(() => secretModel.value ?? { name: '', secret: '' })

  const copied = ref(false)
  const onCopied = () => {
    copied.value = true
  }
  const closeReveal = () => {
    secretModel.value = null
    copied.value = false
  }
</script>

<template>
  <Dialog
    :open="revealOpen"
    size="medium"
    :dismissible="false"
    :closable="false"
    @update:open="(open) => !open && closeReveal()"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <DialogTitle>{{ copy.secretTitle }}</DialogTitle>
      </PanelHeader>
      <PanelBody>
        <div class="flex flex-col gap-(--spacing-md)">
          <DialogDescription>
            {{ copy.secretReady(revealed.name) }}
          </DialogDescription>
          <Alert
            severity="warning"
            size="small"
            :label="copy.secretWarning"
          />
          <Field>
            <Field.Label for="token-secret">{{ copy.secretField }}</Field.Label>
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <div class="min-w-0 grow">
                <PasswordInput
                  id="token-secret"
                  :model-value="revealed.secret"
                  readonly
                  autocomplete="off"
                  class="w-full"
                />
              </div>
              <CopyButton
                :value="revealed.secret"
                variant="outline"
                size="large"
                :aria-label="copy.copyToken"
                :copied-label="copy.tokenCopied"
                @copy="onCopied"
              />
            </div>
            <p
              v-if="copied"
              class="text-body-xs text-(--text-muted)"
              aria-hidden="true"
            >
              {{ copy.copiedToClipboard }}
            </p>
          </Field>
        </div>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full justify-end">
          <Button
            :label="copied ? copy.done : copy.iCopiedToken"
            variant="primary"
            size="medium"
            @click="closeReveal"
          />
        </div>
      </PanelFooter>
    </DialogContent>
  </Dialog>
</template>
