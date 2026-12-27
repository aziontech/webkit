<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import OtpInput from '@aziontech/ui/otp-input'
  import PageHeader from '@aziontech/ui/page-header'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, nextTick, ref, useId, watch } from 'vue'

  import { fillCopy, resolveSignInCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'
  import { type AuthCodeFailure, useCodeCheck } from './auth-sign-in.use-code-check'
  import AuthCard from './auth-sign-in-auth-card.vue'
  import ScopeList, { type AuthScope } from './auth-sign-in-scope-list.vue'
  import SignedInAs, { type AuthAccount } from './auth-sign-in-signed-in-as.vue'

  const CODE_BOX_CLASS =
    'flex flex-col items-center gap-(--spacing-xs) rounded-(--shape-control) border border-(--border-default) bg-(--bg-canvas) p-(--spacing-md)'

  /** The sign-in request a device or a terminal started. */
  export interface AuthDeviceRequest {
    /** The 8-character code the terminal printed. */
    code: string
    /** The app that asks, such as a CLI. */
    client: string
    /** The device name. */
    device: string
    /** The IP address the request came from. */
    address: string
    /** When the request was made, formatted for the reader. */
    requested: string
    /** How long the code stays valid, formatted for the reader. */
    expires: string
  }

  /** The answer the app recorded: the device connected or the request canceled. */
  export type DeviceAuthorizationResult = '' | 'connected' | 'canceled'

  export interface DeviceAuthorizationCardProps {
    /** The request to confirm; left out, the card asks for the code. A typed code the app accepts comes back here. */
    request?: AuthDeviceRequest
    /** The signed-in account; left out, no account shows. */
    account?: AuthAccount
    /** The permissions the device asks for; left out, no list shows. */
    scopes?: AuthScope[]
    /** The app is answering the last action: the pressed button spins and the rest locks. */
    loading?: boolean
    /** The app's answer: `rejected` (a typed code, on the field), `unreachable` (a warning with Try again) or a message (a danger notice with Try again). */
    error?: AuthCodeFailure | (string & {})
    /** The answer the app recorded; both buttons stay locked once it is set. */
    result?: DeviceAuthorizationResult
    /** Copy that replaces the locale's defaults, key by key. */
    labels?: Partial<SignInCopy>
  }

  const props = withDefaults(defineProps<DeviceAuthorizationCardProps>(), {
    request: undefined,
    account: undefined,
    scopes: () => [],
    loading: false,
    error: '',
    result: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    confirm: [event: MouseEvent, code: string]
    cancel: [event: MouseEvent, code: string]
    verify: [event: Event, code: string]
  }>()

  const { locale } = useLocale()
  const copy = computed<SignInCopy>(() => ({
    ...resolveSignInCopy(locale.value),
    ...props.labels
  }))

  const titleId = useId()
  const scopesId = useId()
  const codeId = useId()
  const codeEl = ref<{ focus: () => void } | null>(null)
  const entering = ref(false)
  const code = ref('')
  const pressed = ref<'' | 'confirm' | 'cancel' | 'verify'>('')

  const settled = computed(() => !!props.result)
  const pending = computed(() => (props.loading ? pressed.value : ''))
  const requestCode = computed(() => props.request?.code ?? '')
  const grouped = computed(() => `${requestCode.value.slice(0, 4)}-${requestCode.value.slice(4)}`)
  const typing = computed(() => entering.value || !props.request)
  const notice = computed(() => {
    if (props.loading || settled.value || !props.error || props.error === 'rejected') return ''
    return props.error === 'unreachable' ? copy.value.codeUnreachable : props.error
  })

  const focusCode = () => nextTick(() => codeEl.value?.focus())

  const codeCheck = useCodeCheck({
    code,
    length: 8,
    messages: () => ({
      empty: copy.value.deviceCodeEmpty,
      short: copy.value.deviceCodeShort,
      rejected: copy.value.deviceCodeRejected
    }),
    focus: focusCode,
    loading: () => props.loading,
    error: () => props.error,
    onSubmit: (event, entered) => {
      pressed.value = 'verify'
      emit('verify', event, entered)
    }
  })
  const { error: codeError, submit: check } = codeCheck
  const onComplete = () => check(new Event('complete'))

  watch(
    () => props.loading,
    (loading, wasLoading) => {
      if (wasLoading && !loading && pressed.value === 'verify' && !props.error) {
        entering.value = false
      }
    }
  )

  const enterCode = () => {
    entering.value = true
    codeCheck.reset()
    focusCode()
  }

  const respond = (event: MouseEvent, answer: 'confirm' | 'cancel') => {
    if (props.loading || settled.value) return
    pressed.value = answer
    if (answer === 'confirm') emit('confirm', event, requestCode.value)
    else emit('cancel', event, requestCode.value)
  }

  const retry = (event: MouseEvent) => {
    if (pressed.value === 'verify') check(event)
    else if (pressed.value) respond(event, pressed.value)
  }
</script>

<template>
  <AuthCard wide>
    <section
      class="flex flex-col gap-(--spacing-lg) p-(--spacing-lg)"
      :aria-labelledby="titleId"
    >
      <PageHeader
        size="large"
        :title-id="titleId"
        :title="
          request
            ? fillCopy(copy.deviceTitle, { client: request.client })
            : copy.deviceTitleNoClient
        "
        :description="typing ? copy.deviceEnterDescription : copy.deviceCheckDescription"
      />

      <Alert
        key="alert-1"
        v-if="result === 'connected'"
        severity="success"
        size="small"
        :label="copy.deviceConnected"
      />
      <Alert
        key="alert-2"
        v-else-if="result === 'canceled'"
        severity="info"
        size="small"
        :label="copy.deviceCancelled"
      />
      <Alert
        key="alert-3"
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
            @click="retry"
          />
        </template>
      </Alert>

      <form
        v-if="typing"
        class="flex flex-col gap-(--spacing-lg)"
        :aria-label="copy.deviceCodeForm"
        novalidate
        :aria-busy="loading || undefined"
        @submit.prevent="check"
      >
        <Field :invalid="!!codeError">
          <Field.Label :for="codeId">{{ copy.deviceCode }}</Field.Label>
          <OtpInput
            :id="codeId"
            ref="codeEl"
            v-model="code"
            name="code"
            :length="8"
            mode="alphanumeric"
            :group="4"
            :disabled="loading"
            @update:model-value="codeCheck.clearError"
            @complete="onComplete"
          />
          <Field.Description>{{
            codeError ||
            (request ? fillCopy(copy.deviceCodeExpires, { expires: request.expires }) : '')
          }}</Field.Description>
        </Field>
        <Button
          type="submit"
          :label="copy.continue"
          variant="primary"
          size="large"
          class="w-full"
          :loading="pending === 'verify'"
        />
      </form>

      <template v-else-if="request">
        <div :class="CODE_BOX_CLASS">
          <span class="text-label-sm text-(--text-muted)">{{ copy.deviceCode }}</span>
          <span class="text-heading-code-md text-(--text-default)">{{ grouped }}</span>
        </div>

        <KeyValueList
          variant="split"
          :aria-label="copy.requestDetails"
        >
          <KeyValueList.Item :label="copy.application">{{ request.client }}</KeyValueList.Item>
          <KeyValueList.Item :label="copy.device">{{ request.device }}</KeyValueList.Item>
          <KeyValueList.Item :label="copy.ipAddress">{{ request.address }}</KeyValueList.Item>
          <KeyValueList.Item :label="copy.requested">{{ request.requested }}</KeyValueList.Item>
        </KeyValueList>

        <SignedInAs
          v-if="account"
          :account="account"
          :copy="copy"
          :disabled="!!pending || settled"
        />

        <ScopeList
          v-if="scopes.length"
          :heading-id="scopesId"
          :client="request.client"
          :copy="copy"
          :scopes="scopes"
        />

        <div class="grid grid-cols-2 gap-(--spacing-sm)">
          <Button
            :label="copy.cancel"
            variant="secondary"
            size="large"
            class="w-full"
            :loading="pending === 'cancel'"
            :disabled="pending === 'confirm' || settled"
            @click="respond($event, 'cancel')"
          />
          <Button
            :label="copy.confirm"
            variant="primary"
            size="large"
            class="w-full"
            :loading="pending === 'confirm'"
            :disabled="pending === 'cancel' || settled"
            @click="respond($event, 'confirm')"
          />
        </div>

        <p
          v-if="!settled"
          class="flex flex-wrap items-center justify-center gap-x-(--spacing-2xs) text-body-sm text-(--text-muted)"
        >
          {{ copy.codeMismatch }}
          <Button
            variant="link"
            inline
            :label="copy.enterTheCode"
            :disabled="loading"
            @click="enterCode"
          />
        </p>
      </template>
    </section>
  </AuthCard>
</template>
