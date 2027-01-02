<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import Brand from '@aziontech/ui/brand'
  import Footer from '@aziontech/ui/footer'

  import { ACCESSIBILITY_STATEMENT_PATH, RELEASES_PATH } from '../lib/areas'
  import { messages } from '../lib/i18n'

  const t = messages
</script>

<template>
  <Footer
    variant="console"
    :aria-label="t.footer"
  >
    <Footer.Column :title="t.footerAzionUi">
      <Footer.Link :href="RELEASES_PATH">{{ t.planned.releases.title }}</Footer.Link>
      <Footer.Link href="https://github.com/aziontech/webkit">{{ t.footerGithub }}</Footer.Link>
      <Footer.Link href="https://www.npmjs.com/package/@aziontech/ui">{{
        t.footerNpm
      }}</Footer.Link>
      <Footer.Link :href="ACCESSIBILITY_STATEMENT_PATH">{{ t.footerAccessibility }}</Footer.Link>
    </Footer.Column>
    <Footer.Column :title="t.footerAzion">
      <Footer.Link href="https://www.azion.com/en/documentation/">{{
        t.footerAzionDocs
      }}</Footer.Link>
      <Footer.Link href="https://console.azion.com">{{ t.footerConsole }}</Footer.Link>
    </Footer.Column>
    <template #brand>
      <AppHeader.Brand
        href="/"
        :aria-label="t.home"
        :label="t.siteName"
      >
        <Brand
          variant="default"
          size="small"
        />
      </AppHeader.Brand>
    </template>
  </Footer>
</template>
