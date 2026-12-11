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
  import { computed, nextTick, onMounted, ref, useId } from 'vue'

  import { mfaAccount, mfaSetupKey, recoveryCodes as sampleRecoveryCodes } from './auth-sign-in.sample'
  import { resolveSignInCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'
  import { type AuthCodeFailure, useCodeCheck } from './auth-sign-in.use-code-check'
  import AuthCard from './auth-sign-in-auth-card.vue'

  export interface MfaSetupCardProps {
    /** The account the authenticator entry is for; empty, the sample account. */
    account?: string
    /** The setup key the API issued, in groups of four; empty, the sample key. */
    setupKey?: string
    /** The recovery codes the API issues once the code is accepted; left out, the sample codes. */
    recoveryCodes?: string[]
    /** The app is checking the code: the field locks and Verify code spins. */
    loading?: boolean
    /** The app's answer: `rejected` (on the field), `unreachable` (a warning with Retry) or a message (a danger notice with Retry). */
    error?: AuthCodeFailure | (string & {})
    /** The app accepted the code: the card shows the recovery codes. */
    verified?: boolean
    /** Where Continue to Console leads once the codes are saved. */
    continueHref?: string
    /** Copy that replaces the locale's defaults, key by key. */
    labels?: Partial<SignInCopy>
  }

  const props = withDefaults(defineProps<MfaSetupCardProps>(), {
    account: '',
    setupKey: '',
    recoveryCodes: () => sampleRecoveryCodes,
    loading: false,
    error: '',
    verified: false,
    continueHref: '/home',
    labels: () => ({})
  })

  const emit = defineEmits<{
    verify: [event: Event, code: string]
  }>()

  const { locale } = useLocale()
  const copy = computed<SignInCopy>(() => ({
    ...resolveSignInCopy(locale.value),
    ...props.labels
  }))

  const account = computed(() => props.account || mfaAccount)
  const setupKey = computed(() => props.setupKey || mfaSetupKey)
  const otpauthUri = computed(
    () =>
      `otpauth://totp/Azion:${encodeURIComponent(account.value)}?secret=${setupKey.value.replaceAll(' ', '')}&issuer=Azion`
  )

  const recoveryText = computed(() => props.recoveryCodes.join('\n'))
  const codesSaved = ref(false)
  const continueHint = computed(() => (codesSaved.value ? '' : copy.value.confirmCodesSaved))

  const downloadCodes = () => {
    const url = URL.createObjectURL(new Blob([`${recoveryText.value}\n`], { type: 'text/plain' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'azion-recovery-codes.txt'
    link.click()
    URL.revokeObjectURL(url)
  }

  const codeId = useId()
  const recoveryTitleId = useId()
  const savedId = useId()
  const continueHintId = useId()
  const codeEl = ref<{ focus: () => void } | null>(null)
  const code = ref('')

  const focusCode = () => nextTick(() => codeEl.value?.focus())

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
    loading: () => props.loading,
    error: () => props.error,
    blocked: () => props.verified,
    onSubmit: (event, entered) => emit('verify', event, entered)
  })
  const { error: codeError, submit: verify } = codeCheck
  const onComplete = () => verify(new Event('complete'))

  const notice = computed(() => {
    if (props.loading || props.verified || !props.error || props.error === 'rejected') return ''
    return props.error === 'unreachable' ? copy.value.mfaUnreachable : props.error
  })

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
        v-if="verified"
        severity="success"
        size="small"
        :label="copy.mfaEnabled"
      />
      <Alert
        key="alert-2"
        v-else-if="notice"
        :severity="error === 'unreachable' ? 'warning' : 'danger'"
        size="small"
      >
        {{ notice }}
        <template #actions>
          <Button
            :label="copy.retry"
            variant="secondary"
            size="small"
            @click="verify"
          />
        </template>
      </Alert>

      <template v-if="!verified">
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
          :aria-busy="loading || undefined"
          @submit.prevent="verify"
        >
          <Field :invalid="!!codeError">
            <Field.Label :for="codeId">{{ copy.authenticationCode }}</Field.Label>
            <OtpInput
              :id="codeId"
              ref="codeEl"
              v-model="code"
              name="code"
              :disabled="loading"
              @update:model-value="codeCheck.clearError"
              @complete="onComplete"
            />
            <Field.Description>{{ codeError || copy.setupCodeDescription }}</Field.Description>
          </Field>

          <Button
            type="submit"
            :label="copy.verifyCode"
            variant="primary"
            size="large"
            class="w-full"
            :loading="loading"
          />
        </form>
      </template>

      <template v-else>
        <section
          class="flex flex-col gap-(--spacing-sm)"
          :aria-labelledby="recoveryTitleId"
        >
          <div class="flex flex-col gap-(--spacing-2xs)">
            <h2
              :id="recoveryTitleId"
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
            :id="savedId"
            v-model="codesSaved"
            name="codesSaved"
          />
          <Field.Content>
            <Field.Label :for="savedId">{{ copy.codesSaved }}</Field.Label>
          </Field.Content>
        </Field>

        <div class="flex flex-col gap-(--spacing-2xs)">
          <Button
            :label="copy.continueToConsole"
            variant="primary"
            size="large"
            class="w-full"
            :disabled="!codesSaved"
            :href="codesSaved ? continueHref : ''"
            :aria-describedby="continueHintId"
          />
          <p
            :id="continueHintId"
            class="text-body-sm text-(--text-muted)"
          >
            {{ continueHint }}
          </p>
        </div>
      </template>
    </div>
  </AuthCard>
</template>
