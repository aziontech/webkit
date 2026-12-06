<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Checkbox from '@aziontech/ui/checkbox'
  import CopyButton from '@aziontech/ui/copy-button'
  import Field from '@aziontech/ui/field'
  import OtpInput from '@aziontech/ui/otp-input'
  import PageHeader from '@aziontech/ui/page-header'
  import QrCode from '@aziontech/ui/qr-code'
  import { computed, nextTick, onMounted, ref } from 'vue'

  import { type CodeCheckAnswer, useCodeCheck } from '../composables/use-code-check'
  import AuthCard from './auth-card.vue'

  export interface MfaSetupCardProps {
    /** The account the authenticator is for. */
    account: string
    /** The secret the API returns: the setup key the app takes when the QR code can't be scanned. */
    setupKey: string
    /** The one-time recovery codes the API returns with the secret. */
    recoveryCodes: string[]
    /** Where Continue to Console leads once the codes are saved. */
    continueHref?: string
    /** Checks the first code with the server; left out, the sample server answers. */
    verify?: (code: string) => Promise<CodeCheckAnswer>
  }

  const props = withDefaults(defineProps<MfaSetupCardProps>(), {
    continueHref: '/home',
    verify: undefined
  })

  const emit = defineEmits<{
    /** The server accepted the first code. */
    verified: [code: string]
  }>()

  const otpauthUri = computed(
    () =>
      `otpauth://totp/Azion:${encodeURIComponent(props.account)}?secret=${props.setupKey.replaceAll(' ', '')}&issuer=Azion`
  )

  const recoveryText = computed(() => props.recoveryCodes.join('\n'))
  const codesSaved = ref(false)
  const continueHint = computed(() =>
    codesSaved.value ? '' : 'Confirm that you saved the recovery codes to continue.'
  )

  const downloadCodes = () => {
    const url = URL.createObjectURL(new Blob([`${recoveryText.value}\n`], { type: 'text/plain' }))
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
    messages: {
      empty: 'Enter the 6-digit code from the app.',
      short: 'Enter all 6 digits of the code.',
      rejected:
        'That code is not valid. Enter the current code; the app changes it every 30 seconds.'
    },
    focus: focusCode,
    verify: props.verify,
    onAccepted: (value: string) => {
      emit('verified', value)
      enabled.value = true
    }
  })
  const { error: codeError, checking: verifying, unreachable, check: checkCode } = codeCheck

  const SETUP_KEY_CLASS =
    'flex items-center justify-between gap-(--spacing-sm) rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface) ps-(--spacing-sm) pe-(--spacing-2xs) ' +
    'py-(--spacing-2xs)'
</script>

<template>
  <AuthCard>
    <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-lg)">
      <PageHeader
        size="large"
        title="Set up multi-factor authentication"
        description="Add a second step to sign in: a code from an authenticator app on your phone."
      />

      <Alert
        key="alert-1"
        v-if="enabled"
        severity="success"
        size="small"
        label="Multi-factor authentication is on. Save your recovery codes before you continue."
      />
      <Alert
        key="alert-2"
        v-else-if="unreachable"
        severity="warning"
        size="small"
      >
        We could not check the code, and multi-factor authentication is still off. Try again in a
        moment.
        <template #actions>
          <Button
            label="Retry"
            variant="secondary"
            size="small"
            :loading="verifying"
            @click="checkCode"
          />
        </template>
      </Alert>

      <template v-if="!enabled">
        <ol
          class="flex list-decimal flex-col gap-(--spacing-xs) ps-(--spacing-lg) text-body-sm text-(--text-default)"
        >
          <li>Install an authenticator app, such as Google Authenticator, on your phone.</li>
          <li>In the app, add an account and choose to scan a QR code.</li>
          <li>
            Scan this code, or open it in the app on this phone, then enter the 6-digit code the app
            shows.
          </li>
        </ol>

        <div class="flex flex-col items-center gap-(--spacing-sm)">
          <QrCode
            :value="otpauthUri"
            :aria-label="`QR code to add ${account} to an authenticator app`"
          />
          <a
            :href="otpauthUri"
            class="text-link inline-flex min-h-10 items-center text-body-sm"
            >Open in authenticator app</a
          >
        </div>

        <div class="flex flex-col gap-(--spacing-2xs)">
          <p class="text-label-sm text-(--text-default)">Can't scan the code?</p>
          <p class="text-body-sm text-(--text-muted)">Enter this setup key in the app instead.</p>
          <div :class="SETUP_KEY_CLASS">
            <code
              class="text-label-code-sm text-(--text-default)"
              dir="ltr"
              >{{ setupKey }}</code
            >
            <CopyButton
              :value="setupKey.replaceAll(' ', '')"
              aria-label="Copy setup key"
              copied-label="Setup key copied"
              size="small"
            />
          </div>
        </div>

        <form
          class="flex flex-col gap-(--spacing-lg)"
          aria-label="Verify the authenticator app"
          novalidate
          @submit.prevent="checkCode"
        >
          <Field :invalid="!!codeError">
            <Field.Label for="mfa-setup-code">Authentication code</Field.Label>
            <OtpInput
              id="mfa-setup-code"
              v-model="code"
              name="code"
              :disabled="verifying"
              @update:model-value="codeCheck.clearError"
              @complete="checkCode"
            />
            <Field.Description>{{
              codeError || 'The 6-digit code from the app, after you scan.'
            }}</Field.Description>
          </Field>

          <Button
            type="submit"
            label="Verify code"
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
              Save your recovery codes
            </h2>
            <p class="text-body-sm text-(--text-muted)">
              If you lose your phone, sign in with one of these codes. Each code works once. Keep
              them somewhere safe, such as a password manager; they are not shown again.
            </p>
          </div>
          <ul
            class="grid grid-cols-2 gap-x-(--spacing-md) gap-y-(--spacing-2xs) rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface) p-(--spacing-sm)"
            aria-label="Recovery codes"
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
              label="Download"
              variant="outline"
              size="medium"
              icon="az az-download"
              @click="downloadCodes"
            />
            <CopyButton
              :value="recoveryText"
              aria-label="Copy recovery codes"
              copied-label="Recovery codes copied"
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
            <Field.Label for="mfa-setup-codes-saved">I saved these codes</Field.Label>
          </Field.Content>
        </Field>

        <div class="flex flex-col gap-(--spacing-2xs)">
          <Button
            label="Continue to Console"
            variant="primary"
            size="large"
            class="w-full"
            :disabled="!codesSaved"
            :href="codesSaved ? continueHref : ''"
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
