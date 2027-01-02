<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, useId } from 'vue'

  import { fillCopy, resolveSignInCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'
  import AuthCard from './auth-sign-in-auth-card.vue'
  import RequestMissingCard from './auth-sign-in-request-missing-card.vue'
  import ScopeList, { type AuthScope } from './auth-sign-in-scope-list.vue'
  import SignedInAs, { type AuthAccount } from './auth-sign-in-signed-in-as.vue'

  /** The app that asks for access. */
  export interface AuthOauthClient {
    /** The app's name. */
    name: string
    /** The initials its avatar shows. */
    initials: string
    /** Who publishes the app. */
    publisher: string
    /** The app's site. */
    site: string
    /** Where Allow sends the person. */
    redirect: string
  }

  /** The answer the app recorded: access allowed or denied. */
  export type OauthConsentResult = '' | 'allowed' | 'denied'

  export interface OauthConsentCardProps {
    /** The app that asks for access; left out, the card says the request was not found. */
    client?: AuthOauthClient
    /** The signed-in account; left out, no account shows. */
    account?: AuthAccount
    /** The permissions the app asks for; left out, no list shows. */
    scopes?: AuthScope[]
    /** The app is recording the answer: the pressed button spins and the other locks. */
    loading?: boolean
    /** Why the answer could not be recorded, shown as a danger notice with Try again. */
    error?: string
    /** The answer the app recorded; both buttons stay locked once it is set. */
    result?: OauthConsentResult
    /** Where the person reviews and revokes the apps they authorized; left empty, the page is named without a link. */
    authorizedAppsHref?: string
    /** Copy that replaces the locale's defaults, key by key. */
    labels?: Partial<SignInCopy>
  }

  const props = withDefaults(defineProps<OauthConsentCardProps>(), {
    client: undefined,
    account: undefined,
    scopes: () => [],
    loading: false,
    error: '',
    result: '',
    authorizedAppsHref: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    allow: [event: MouseEvent, scopes: AuthScope[]]
    deny: [event: MouseEvent]
  }>()

  const { locale } = useLocale()
  const copy = computed<SignInCopy>(() => ({
    ...resolveSignInCopy(locale.value),
    ...props.labels
  }))

  const titleId = useId()
  const scopesId = useId()
  const pressed = ref<'' | 'allow' | 'deny'>('')

  const settled = computed(() => !!props.result)
  const pending = computed(() => (props.loading ? pressed.value : ''))
  const notice = computed(() => (props.loading || settled.value ? '' : props.error))

  const respond = (event: MouseEvent, answer: 'allow' | 'deny') => {
    if (props.loading || settled.value) return
    pressed.value = answer
    if (answer === 'allow') emit('allow', event, props.scopes)
    else emit('deny', event)
  }

  const retry = (event: MouseEvent) => {
    if (pressed.value) respond(event, pressed.value)
  }
</script>

<template>
  <RequestMissingCard
    v-if="!client"
    :title="copy.authorizeMissingTitle"
    :description="copy.authorizeMissing"
  />
  <AuthCard
    v-else
    wide
  >
    <section
      class="flex flex-col gap-(--spacing-lg) p-(--spacing-lg)"
      :aria-labelledby="titleId"
    >
      <div class="flex flex-col items-start gap-(--spacing-md)">
        <Avatar
          variant="square"
          size="large"
          :label="client.initials"
          :alt="client.name"
        />
        <PageHeader
          size="large"
          class="w-full"
          :title-id="titleId"
          :title="fillCopy(copy.authorizeTitle, { client: client.name })"
          :description="
            fillCopy(copy.authorizeDescription, {
              client: client.name,
              publisher: client.publisher,
              site: client.site
            })
          "
        />
      </div>

      <Alert
        key="alert-1"
        v-if="result === 'allowed'"
        severity="success"
        size="small"
        :label="fillCopy(copy.accessGranted, { client: client.name })"
      />
      <Alert
        key="alert-2"
        v-else-if="result === 'denied'"
        severity="info"
        size="small"
        :label="fillCopy(copy.accessDenied, { client: client.name })"
      />
      <Alert
        key="alert-3"
        v-else-if="notice"
        severity="danger"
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

      <SignedInAs
        v-if="account"
        :account="account"
        :copy="copy"
        :disabled="!!pending || settled"
      />

      <ScopeList
        v-if="scopes.length"
        :heading-id="scopesId"
        :client="client.name"
        :copy="copy"
        :scopes="scopes"
      />

      <p class="text-body-sm break-words text-(--text-muted)">
        {{ copy.redirectStart }}
        <Link
          inline
          :href="client.redirect"
          target="_blank"
          >{{ client.redirect }}</Link
        >. {{ copy.revokeStart }}
        <Link
          v-if="authorizedAppsHref"
          inline
          :href="authorizedAppsHref"
          >{{ copy.authorizedApps }}</Link
        >
        <template v-else>{{ copy.authorizedApps }}</template>.
      </p>

      <div class="grid grid-cols-2 gap-(--spacing-sm)">
        <Button
          :label="copy.deny"
          variant="secondary"
          size="large"
          class="w-full"
          :loading="pending === 'deny'"
          :disabled="pending === 'allow' || settled"
          @click="respond($event, 'deny')"
        />
        <Button
          :label="copy.allow"
          variant="primary"
          size="large"
          class="w-full"
          :loading="pending === 'allow'"
          :disabled="pending === 'deny' || settled"
          @click="respond($event, 'allow')"
        />
      </div>
    </section>
  </AuthCard>
</template>
