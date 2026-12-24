<script setup lang="ts">
  import Alert, { type AlertSeverity } from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import PasswordInput from '@aziontech/ui/password-input'
  import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
  import { computed, nextTick, ref, watch } from 'vue'

  import { TOKEN_SIGN_IN_COPY, type TokenSignInCopy } from './auth-sign-in.token-sign-in-copy'
  import SignInFrame from './auth-sign-in-sign-in-frame.vue'

  /** Why the API did not let the token in, each with its own copy, severity and Try again rule. */
  export type TokenSignInFailure = 'rejected' | 'no-access' | 'rate-limited' | 'unreachable'

  /** The screen's copy; pass any key to translate or reword it. */
  export type TokenSignInLabels = Partial<TokenSignInCopy>

  export interface TokenSignInProps {
    /** The token is being checked against the API: the field locks and Sign in spins. */
    loading?: boolean
    /** Why the last check failed: a failure kind with its own copy, or a message shown as a danger notice with Try again. */
    error?: TokenSignInFailure | (string & {})
    /** Where the product mark leads. */
    homeHref?: string
    /** Where the Documentation button leads. */
    docsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: TokenSignInLabels
  }

  interface CardNotice {
    severity: AlertSeverity
    label: string
    retry: boolean
  }

  const props = withDefaults(defineProps<TokenSignInProps>(), {
    loading: false,
    error: '',
    homeHref: '/home',
    docsHref: '/docs',
    labels: () => ({})
  })

  const emit = defineEmits<{ 'sign-in': [event: Event, token: string] }>()

  const remember = defineModel<boolean>('remember', { default: false })

  const TOKEN_DOCS = 'https://www.azion.com/en/documentation/products/accounts/personal-tokens/'

  const copy = computed<TokenSignInCopy>(() => ({ ...TOKEN_SIGN_IN_COPY, ...props.labels }))

  const failures = computed<Record<TokenSignInFailure, CardNotice>>(() => ({
    rejected: { severity: 'danger', label: copy.value.rejected, retry: false },
    'no-access': { severity: 'danger', label: copy.value.noAccess, retry: false },
    'rate-limited': { severity: 'warning', label: copy.value.rateLimited, retry: true },
    unreachable: { severity: 'warning', label: copy.value.unreachable, retry: true }
  }))

  const token = ref('')
  const clearsEntry = (error: string) => error === 'rejected' || error === 'no-access'

  const tokenError = ref(
    !props.loading && clearsEntry(props.error)
      ? failures.value[props.error as TokenSignInFailure].label
      : ''
  )

  const notice = computed<CardNotice | null>(() => {
    if (!props.error || props.loading || clearsEntry(props.error)) return null
    return (
      failures.value[props.error as TokenSignInFailure] ?? {
        severity: 'danger',
        label: props.error,
        retry: true
      }
    )
  })

  const focusToken = () => nextTick(() => document.getElementById('personal-token')?.focus())

  useEntryFocus(focusToken)

  watch(
    () => [props.error, props.loading] as const,
    ([error, loading]) => {
      if (loading || !clearsEntry(error)) return
      token.value = ''
      tokenError.value = failures.value[error as TokenSignInFailure].label
      focusToken()
    }
  )

  const signIn = (event: Event) => {
    if (props.loading) return
    const candidate = token.value.trim()
    if (!candidate) tokenError.value = copy.value.tokenRequired
    else if (/\s/.test(candidate)) tokenError.value = copy.value.tokenSpaces
    else tokenError.value = ''
    if (tokenError.value) {
      focusToken()
      return
    }
    emit('sign-in', event, candidate)
  }
</script>

<template>
  <SignInFrame
    data-block="auth/auth-sign-in"
    :home-href="homeHref"
    :docs-href="docsHref"
  >
    <Card
      class="w-full max-w-(--container-sm)"
      :padded="false"
    >
      <template #default>
        <div class="p-(--spacing-lg)">
          <form
            class="flex flex-col gap-(--spacing-lg)"
            :aria-label="copy.form"
            :aria-busy="loading || undefined"
            novalidate
            @submit.prevent="signIn"
          >
            <PageHeader
              :title="copy.title"
              :description="copy.description"
              size="large"
            />

            <Alert
              v-if="notice"
              :key="notice.label"
              :severity="notice.severity"
              size="small"
              :label="notice.label"
            >
              <template
                v-if="notice.retry"
                #actions
              >
                <Button
                  :label="copy.retry"
                  variant="secondary"
                  size="small"
                  @click="signIn"
                />
              </template>
            </Alert>

            <fieldset
              class="m-0 flex min-w-0 flex-col gap-(--spacing-md) border-0 p-0"
              :disabled="loading"
            >
              <legend class="sr-only">{{ copy.legend }}</legend>
              <Field
                required
                :invalid="!!tokenError"
              >
                <Field.Label for="personal-token">{{ copy.tokenLabel }}</Field.Label>
                <PasswordInput
                  id="personal-token"
                  v-model="token"
                  name="token"
                  autocomplete="off"
                  spellcheck="false"
                  monospace
                  :placeholder="copy.tokenPlaceholder"
                  @update:model-value="tokenError = ''"
                />
                <Field.Description>
                  {{ copy.tokenHelp }}
                  <Link
                    inline
                    :href="TOKEN_DOCS"
                    target="_blank"
                    >{{ copy.tokenDocs }}</Link
                  >
                </Field.Description>
                <Field.Error v-if="tokenError">{{ tokenError }}</Field.Error>
              </Field>
              <Field orientation="horizontal">
                <Checkbox
                  v-model="remember"
                  name="remember"
                />
                <Field.Content>
                  <Field.Label>{{ copy.remember }}</Field.Label>
                  <Field.Description>{{ copy.rememberHelp }}</Field.Description>
                </Field.Content>
              </Field>
            </fieldset>

            <Button
              type="submit"
              :label="copy.signIn"
              variant="primary"
              size="large"
              class="w-full"
              :loading="loading"
            />
          </form>
        </div>
      </template>
    </Card>

    <p class="max-w-(--container-sm) text-center text-body-xs text-(--text-muted)">
      {{ copy.footnote }}
    </p>
  </SignInFrame>
</template>
