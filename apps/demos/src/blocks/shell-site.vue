<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Container from '@aziontech/ui/container'
  import Hero from '@aziontech/ui/hero'
  import Module from '@aziontech/ui/module'
  import RegistrationFrame from '@aziontech/ui/registration-frame'
  import SiteLayout, {
    type SiteLayoutFooter,
    type SiteLayoutNavigation
  } from '@aziontech/ui/site-layout'
  import Spacer from '@aziontech/ui/spacer'
  import Stats from '@aziontech/ui/stats'
  import Texture from '@aziontech/ui/texture'
  import { computed } from 'vue'

  import { sampleFigures, sampleFooter, sampleNavigation } from './shell-site.sample'
  import { SITE_COPY, type SiteCopy } from './shell-site.site-copy'

  export type ShellSiteLabels = Partial<SiteCopy>

  export interface ShellSiteProps {
    /** The header's menus and actions. Left out, the sample azion.com navigation renders. */
    navigation?: SiteLayoutNavigation
    /** The footer's columns, socials and status line. Left out, the sample footer renders. */
    footer?: SiteLayoutFooter
    /** Copy that replaces the English defaults, key by key. */
    labels?: ShellSiteLabels
  }

  const props = withDefaults(defineProps<ShellSiteProps>(), {
    navigation: () => sampleNavigation,
    footer: () => sampleFooter,
    labels: () => ({})
  })

  defineSlots<{
    /** The page's sections: the route's view; a sample landing page stands in for RouterView. */
    default(): unknown
  }>()

  const copy = computed<SiteCopy>(() => ({ ...SITE_COPY, ...props.labels }))
</script>

<template>
  <SiteLayout
    data-block="shell/shell-site"
    :navigation="navigation"
    :footer="footer"
    :search-placeholder="copy.searchPlaceholder"
  >
    <slot>
      <Hero
        variant="band"
        size="large"
        max-width="site"
      >
        <Hero.Title
          :align="'center'"
          :eyebrow="copy.heroEyebrow"
          eyebrow-prefix="//"
          :title="copy.heroTitle"
          :description="copy.heroDescription"
        >
          <template #actions>
            <Button
              :label="copy.startForFree"
              variant="primary"
              size="large"
              href="https://console.azion.com/signup"
            />
            <Button
              :label="copy.talkToSales"
              variant="outline"
              size="large"
              href="https://www.azion.com/en/contact/"
            />
          </template>
        </Hero.Title>
      </Hero>

      <Container max-width="site">
        <Spacer hatch />

        <Module
          :divided="false"
          :padded="false"
        >
          <RegistrationFrame
            flush
            borders="y"
            marks="bottom"
          >
            <Stats :items="sampleFigures" />
          </RegistrationFrame>
        </Module>

        <RegistrationFrame
          borders="none"
          marks="all"
          data-hatch="true"
          class="h-[calc(var(--spacing-2xl)*2)]"
        >
          <Texture variant="lines" />
        </RegistrationFrame>
      </Container>
    </slot>
  </SiteLayout>
</template>
