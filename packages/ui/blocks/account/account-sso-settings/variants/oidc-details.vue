<script setup lang="ts">
  import AccountSsoSettings, { type SsoSettingsConnection } from '../account-sso-settings.vue'
  import { useSampleSsoSettings } from '../sample-requests'

  const { page, on } = useSampleSsoSettings()

  const connection: SsoSettingsConnection = {
    name: 'Auth0',
    protocol: 'oidc',
    details: {
      clientId: 'acme-console',
      authorizationUrl: 'https://idp.example.com/authorize',
      tokenUrl: 'https://idp.example.com/oauth/token',
      userInfoUrl: 'https://idp.example.com/userinfo',
      scopes: 'openid email profile'
    },
    secretSaved: true
  }
</script>

<template>
  <AccountSsoSettings
    v-bind="page"
    :connection="connection"
    editing
    v-on="on"
  />
</template>
