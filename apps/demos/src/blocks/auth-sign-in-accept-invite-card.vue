<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import PageHeader from '@aziontech/ui/page-header'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'

  import { type InviteCopy, resolveInviteCopy } from './auth-sign-in.invite-copy'
  import { resolveSignInCopy } from './auth-sign-in.sign-in-copy'
  import { type CardNotice, newPasswordError } from './auth-sign-in.sign-in-rules'
  import AuthCard from './auth-sign-in-auth-card.vue'
  import PasswordField from './auth-sign-in-password-field.vue'
  import SignInNotice from './auth-sign-in-sign-in-notice.vue'

  /** An invitation to join an account, as the invite link resolves it. */
  export interface AuthInvitation {
    /** The account the person is invited to. */
    organization: string
    /** Who sent the invitation. */
    inviter: string
    /** The address the invitation went to; the new user signs in with it. */
    email: string
    /** The role the person gets in the account. */
    role: string
    /** The link is past its expiry: the card explains who to ask instead of showing the form. */
    expired: boolean
  }

  /** What Accept invitation sends. */
  export interface AcceptInviteValues {
    /** The full name the person typed. */
    name: string
    /** The password the person chose for the new user. */
    password: string
  }

  export interface AcceptInviteCardProps {
    /** The invitation the link resolved to. */
    invitation: AuthInvitation
    /** Accepting is in flight: the fieldset locks, the form is busy and Accept invitation spins. */
    loading?: boolean
    /** Why accepting failed, shown as a danger notice with Retry; empty shows none. */
    error?: string
    /** Where Return to sign in leads when the invitation expired. */
    signInHref?: string
    /** Focus the name field when the card mounts. */
    autofocus?: boolean
    /** Copy that replaces the locale's defaults, key by key. */
    labels?: Partial<InviteCopy>
  }

  const props = withDefaults(defineProps<AcceptInviteCardProps>(), {
    loading: false,
    error: '',
    signInHref: '/login',
    autofocus: true,
    labels: () => ({})
  })

  const emit = defineEmits<{
    accept: [event: Event, values: AcceptInviteValues]
  }>()

  const { locale } = useLocale()
  const copy = computed<InviteCopy>(() => ({ ...resolveInviteCopy(locale.value), ...props.labels }))

  const name = ref('')
  const password = ref('')
  const errors = reactive({ name: '', password: '' })

  const errorNotice = (): CardNotice | null =>
    props.error ? { severity: 'danger', label: props.error, retry: true } : null
  const failure = ref<CardNotice | null>(errorNotice())

  watch(
    () => props.error,
    () => (failure.value = errorNotice())
  )
  watch(
    () => props.loading,
    (now, before) => {
      if (before && !now) failure.value = errorNotice()
    }
  )

  const notice = computed<CardNotice | null>(() =>
    props.invitation.expired
      ? { severity: 'warning', label: copy.value.expired(props.invitation) }
      : failure.value
  )

  const focusField = (id: string) => nextTick(() => document.getElementById(id)?.focus())

  onMounted(() => {
    if (props.autofocus && !props.invitation.expired) focusField('invite-name')
  })

  const passwordError = (value: string) =>
    newPasswordError(value, {
      ...resolveSignInCopy(locale.value),
      passwordRequired: copy.value.passwordRequired,
      weakPassword: copy.value.weakPassword
    })

  const accept = (event: Event) => {
    if (props.loading) return
    errors.name = name.value.trim() ? '' : copy.value.nameRequired
    errors.password = passwordError(password.value)
    if (errors.name || errors.password) {
      focusField(errors.name ? 'invite-name' : 'invite-password')
      return
    }
    emit('accept', event, { name: name.value.trim(), password: password.value })
  }
</script>

<template>
  <AuthCard>
    <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-lg)">
      <PageHeader
        size="large"
        :title="copy.title(invitation)"
        :description="invitation.expired ? '' : copy.description(invitation)"
      />

      <SignInNotice
        v-if="notice"
        :key="notice.label"
        :notice="notice"
        :retry-label="copy.retry"
        :loading="loading"
        @retry="accept"
      />

      <Button
        v-if="invitation.expired"
        :label="copy.returnToSignIn"
        variant="secondary"
        size="large"
        class="w-full"
        :href="signInHref"
      />

      <form
        v-else
        class="flex flex-col gap-(--spacing-lg)"
        :aria-label="copy.form"
        :aria-busy="loading || undefined"
        novalidate
        @submit.prevent="accept"
      >
        <fieldset
          class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 p-0"
          :disabled="loading"
        >
          <legend class="sr-only">{{ copy.legend }}</legend>

          <Field>
            <Field.Label for="invite-email">{{ copy.email }}</Field.Label>
            <Input
              id="invite-email"
              :model-value="invitation.email"
              name="email"
              type="email"
              size="large"
              autocomplete="username"
              readonly
              class="w-full"
            />
          </Field>

          <Field
            required
            :invalid="!!errors.name"
          >
            <Field.Label for="invite-name">{{ copy.name }}</Field.Label>
            <Input
              id="invite-name"
              v-model="name"
              name="name"
              size="large"
              autocomplete="name"
              class="w-full"
              @update:model-value="errors.name = ''"
            />
            <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
          </Field>

          <PasswordField
            id="invite-password"
            v-model="password"
            name="password"
            :label="copy.password"
            autocomplete="new-password"
            :placeholder="copy.passwordPlaceholder"
            :error="errors.password"
            show-requirements
            @update:model-value="errors.password = ''"
          />
        </fieldset>

        <Button
          :label="copy.accept"
          variant="primary"
          size="large"
          class="w-full"
          type="submit"
          :loading="loading"
        />
      </form>
    </div>
  </AuthCard>
</template>
