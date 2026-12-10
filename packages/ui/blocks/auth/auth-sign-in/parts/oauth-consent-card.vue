<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, onScopeDispose, ref } from 'vue'

  import { resolveSignInCopy, type SignInCopy } from '../lib/sign-in-copy'
  import { oauthClient as client, oauthScopes as scopes, signedInAccount } from '../sample'
  import AuthCard from './auth-card.vue'
  import ScopeList from './scope-list.vue'
  import SignedInAs from './signed-in-as.vue'

  export interface OauthConsentCardProps {
    /** Copy that replaces the locale's defaults, key by key. */
    labels?: Partial<SignInCopy>
  }

  const props = withDefaults(defineProps<OauthConsentCardProps>(), { labels: () => ({}) })

  const { locale } = useLocale()
  const copy = computed<SignInCopy>(() => ({
    ...resolveSignInCopy(locale.value),
    ...props.labels
  }))

  const pending = ref<'' | 'allow' | 'deny'>('')
  const outcome = ref<'' | 'allowed' | 'denied'>('')
  let timer: ReturnType<typeof setTimeout> | undefined

  onScopeDispose(() => clearTimeout(timer))

  const settled = computed(() => !!outcome.value)

  const respond = (answer: 'allow' | 'deny') => {
    if (pending.value || settled.value) return
    pending.value = answer
    timer = setTimeout(() => {
      pending.value = ''
      outcome.value = answer === 'allow' ? 'allowed' : 'denied'
    }, 600)
  }
</script>

<template>
  <AuthCard>
    <section
      class="flex flex-col gap-(--spacing-lg) p-(--spacing-lg)"
      aria-labelledby="oauth-consent-title"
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
          title-id="oauth-consent-title"
          :title="copy.authorizeTitle(client.name)"
          :description="copy.authorizeDescription(client.name, client.publisher, client.site)"
        />
      </div>

      <Alert
        key="alert-1"
        v-if="outcome === 'allowed'"
        severity="success"
        size="small"
        :label="copy.accessGranted(client.name)"
      />
      <Alert
        key="alert-2"
        v-else-if="outcome === 'denied'"
        severity="info"
        size="small"
        :label="copy.accessDenied(client.name)"
      />

      <SignedInAs
        :account="signedInAccount"
        :copy="copy"
        :disabled="!!pending || settled"
      />

      <ScopeList
        heading-id="oauth-consent-scopes"
        :client="client.name"
        :copy="copy"
        :scopes="scopes"
      />

      <p class="text-body-sm text-(--text-muted)">
        {{ copy.redirectStart }}
        <span class="text-body-code-sm break-words text-(--text-default)">{{
          client.redirect
        }}</span
        >. {{ copy.revokeStart }}
        <Link
          inline
          href="/account/authorized-apps"
          >{{ copy.authorizedApps }}</Link
        >.
      </p>

      <div class="grid grid-cols-2 gap-(--spacing-sm)">
        <Button
          :label="copy.deny"
          variant="secondary"
          size="large"
          class="w-full"
          :loading="pending === 'deny'"
          :disabled="pending === 'allow' || settled"
          @click="respond('deny')"
        />
        <Button
          :label="copy.allow"
          variant="primary"
          size="large"
          class="w-full"
          :loading="pending === 'allow'"
          :disabled="pending === 'deny' || settled"
          @click="respond('allow')"
        />
      </div>
    </section>
  </AuthCard>
</template>
