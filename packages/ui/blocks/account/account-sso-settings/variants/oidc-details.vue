<script setup lang="ts">
  import AccountSsoSettings, { type SsoSettingsConnection } from '../account-sso-settings.vue'
  import { samplePage } from '../sample'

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
    v-bind="samplePage"
    :connection="connection"
    editing
  />
</template>
