<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Checkbox from '@aziontech/ui/checkbox'
  import CopyButton from '@aziontech/ui/copy-button'
  import Field from '@aziontech/ui/field'
  import OtpInput from '@aziontech/ui/otp-input'
  import PageHeader from '@aziontech/ui/page-header'
  import QrCode from '@aziontech/ui/qr-code'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, nextTick, onMounted, ref } from 'vue'

  import { useCodeCheck } from '../composables/use-code-check'
  import { resolveSignInCopy, type SignInCopy } from '../lib/sign-in-copy'
  import { mfaAccount as account, mfaSetupKey as setupKey, recoveryCodes } from '../sample'
  import AuthCard from './auth-card.vue'

  export interface MfaSetupCardProps {
    /** Copy that replaces the locale's defaults, key by key. */
    labels?: Partial<SignInCopy>
  }

  const props = withDefaults(defineProps<MfaSetupCardProps>(), { labels: () => ({}) })

  const { locale } = useLocale()
  const copy = computed<SignInCopy>(() => ({
    ...resolveSignInCopy(locale.value),
    ...props.labels
  }))

  const otpauthUri = `otpauth://totp/Azion:${encodeURIComponent(account)}?secret=${setupKey.replaceAll(' ', '')}&issuer=Azion`

  const recoveryText = recoveryCodes.join('\n')
  const codesSaved = ref(false)
  const continueHint = computed(() => (codesSaved.value ? '' : copy.value.confirmCodesSaved))

  const downloadCodes = () => {
    const url = URL.createObjectURL(new Blob([`${recoveryText}\n`], { type: 'text/plain' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'azion-recovery-codes.txt'
    link.click()
    URL.revokeObjectURL(url)
  }

  const code = ref('')
  const enabled = ref(false)

  const focusCode = () => nextTick(() => document.getElementById('mfa-setup-code')?.focus())

  onMounted(() => {
    if (window.matchMedia('(pointer: fine)').matches) focusCode()
  })

  const codeCheck = useCodeCheck({
    code,
    length: 6,
    messages: () => ({
      empty: copy.value.appCodeEmpty,
      short: copy.value.appCodeShort,
      rejected: copy.value.appCodeRejected
    }),
    focus: focusCode,
    onAccepted: () => {
      enabled.value = true
    }
  })
  const { error: codeError, checking: verifying, unreachable, check: verify } = codeCheck

  const SETUP_KEY_CLASS =
    'flex items-center justify-between gap-(--spacing-sm) rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface) ps-(--spacing-sm) pe-(--spacing-2xs) ' +
    'py-(--spacing-2xs)'
</script>

<template>
  <AuthCard>
    <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-lg)">
      <PageHeader
        size="large"
        :title="copy.mfaSetupTitle"
        :description="copy.mfaSetupDescription"
      />

      <Alert
        key="alert-1"
        v-if="enabled"
        severity="success"
        size="small"
        :label="copy.mfaEnabled"
      />
      <Alert
        key="alert-2"
        v-else-if="unreachable"
        severity="warning"
        size="small"
      >
        {{ copy.mfaUnreachable }}
        <template #actions>
          <Button
            :label="copy.retry"
            variant="secondary"
            size="small"
            :loading="verifying"
            @click="verify"
          />
        </template>
      </Alert>

      <template v-if="!enabled">
        <ol
          class="flex list-decimal flex-col gap-(--spacing-xs) ps-(--spacing-lg) text-body-sm text-(--text-default)"
        >
          <li>{{ copy.mfaStepInstall }}</li>
          <li>{{ copy.mfaStepAdd }}</li>
          <li>{{ copy.mfaStepScan }}</li>
        </ol>

        <div class="flex flex-col items-center gap-(--spacing-sm)">
          <QrCode
            :value="otpauthUri"
            :aria-label="copy.qrCodeLabel(account)"
          />
          <a
            :href="otpauthUri"
            class="text-link inline-flex min-h-10 items-center text-body-sm"
            >{{ copy.openInApp }}</a
          >
        </div>

        <div class="flex flex-col gap-(--spacing-2xs)">
          <p class="text-label-sm text-(--text-default)">{{ copy.cantScan }}</p>
          <p class="text-body-sm text-(--text-muted)">{{ copy.enterSetupKey }}</p>
          <div :class="SETUP_KEY_CLASS">
            <code
              class="text-label-code-sm text-(--text-default)"
              dir="ltr"
              >{{ setupKey }}</code
            >
            <CopyButton
              :value="setupKey.replaceAll(' ', '')"
              :aria-label="copy.copySetupKey"
              :copied-label="copy.setupKeyCopied"
              size="small"
            />
          </div>
        </div>

        <form
          class="flex flex-col gap-(--spacing-lg)"
          :aria-label="copy.verifyAppForm"
          novalidate
          @submit.prevent="verify"
        >
          <Field :invalid="!!codeError">
            <Field.Label for="mfa-setup-code">{{ copy.authenticationCode }}</Field.Label>
            <OtpInput
              id="mfa-setup-code"
              v-model="code"
              name="code"
              :disabled="verifying"
              @update:model-value="codeCheck.clearError"
              @complete="verify"
            />
            <Field.Description>{{ codeError || copy.setupCodeDescription }}</Field.Description>
          </Field>

          <Button
            type="submit"
            :label="copy.verifyCode"
            variant="primary"
            size="large"
            class="w-full"
            :loading="verifying"
          />
        </form>
      </template>

      <template v-else>
        <section
          class="flex flex-col gap-(--spacing-sm)"
          aria-labelledby="mfa-setup-recovery-title"
        >
          <div class="flex flex-col gap-(--spacing-2xs)">
            <h2
              id="mfa-setup-recovery-title"
              class="text-label-md text-(--text-default)"
            >
              {{ copy.saveRecoveryCodes }}
            </h2>
            <p class="text-body-sm text-(--text-muted)">
              {{ copy.recoveryCodesDescription }}
            </p>
          </div>
          <ul
            class="grid grid-cols-2 gap-x-(--spacing-md) gap-y-(--spacing-2xs) rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface) p-(--spacing-sm)"
            :aria-label="copy.recoveryCodes"
          >
            <li
              v-for="recoveryCode in recoveryCodes"
              :key="recoveryCode"
              class="text-label-code-sm text-(--text-default)"
              dir="ltr"
            >
              <code>{{ recoveryCode }}</code>
            </li>
          </ul>
          <div class="flex flex-wrap items-center gap-(--spacing-xs)">
            <Button
              :label="copy.download"
              variant="outline"
              size="medium"
              icon="az az-download"
              @click="downloadCodes"
            />
            <CopyButton
              :value="recoveryText"
              :aria-label="copy.copyRecoveryCodes"
              :copied-label="copy.recoveryCodesCopied"
              variant="outline"
              size="medium"
            />
          </div>
        </section>

        <Field orientation="horizontal">
          <Checkbox
            id="mfa-setup-codes-saved"
            v-model="codesSaved"
            name="codesSaved"
          />
          <Field.Content>
            <Field.Label for="mfa-setup-codes-saved">{{ copy.codesSaved }}</Field.Label>
          </Field.Content>
        </Field>

        <div class="flex flex-col gap-(--spacing-2xs)">
          <Button
            :label="copy.continueToConsole"
            variant="primary"
            size="large"
            class="w-full"
            :disabled="!codesSaved"
            :href="codesSaved ? '/home' : ''"
            aria-describedby="mfa-setup-continue-hint"
          />
          <p
            id="mfa-setup-continue-hint"
            class="text-body-sm text-(--text-muted)"
          >
            {{ continueHint }}
          </p>
        </div>
      </template>
    </div>
  </AuthCard>
</template>
