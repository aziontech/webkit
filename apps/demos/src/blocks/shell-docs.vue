<script setup lang="ts">
  import Brand from '@aziontech/ui/brand'
  import Button from '@aziontech/ui/button'
  import DocCallToAction from '@aziontech/ui/doc-call-to-action'
  import DocHeading from '@aziontech/ui/doc-heading'
  import DocLayout, {
    type DocLayoutNavGroup,
    type DocLayoutSection
  } from '@aziontech/ui/doc-layout'
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import DocProse from '@aziontech/ui/doc-prose'
  import type { DocTableOfContentsGroup } from '@aziontech/ui/doc-table-of-contents'
  import Footer from '@aziontech/ui/footer'
  import IconButton from '@aziontech/ui/icon-button'
  import LanguageSelect, { type LanguageSelectOption } from '@aziontech/ui/language-select'
  import StatusIndicator, { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import ThemeSwitcher from '@aziontech/ui/theme-switcher'
  import { useColorMode } from '@aziontech/ui/use-color-mode'
  import { computed, provide, ref } from 'vue'

  import { DOCS_COPY, type DocsCopy } from './shell-docs.docs-copy'
  import { ShellDocsInjectionKey } from './shell-docs.injection-key'
  import {
    sampleFooterColumns,
    sampleNavigation,
    sampleOutlineGroups,
    sampleSections,
    sampleSocials,
    sampleStatus
  } from './shell-docs.sample'

  /** One link of a footer column. */
  export interface ShellDocsFooterLink {
    /** The link text. */
    label: string
    /** Where the link leads. */
    href: string
  }

  /** One column of footer links. */
  export interface ShellDocsFooterColumn {
    /** The column heading. */
    title: string
    /** The links, in reading order. */
    links: ShellDocsFooterLink[]
  }

  /** The system status the footer reports. */
  export interface ShellDocsStatus {
    /** The colour meaning of the status dot. */
    severity: StatusIndicatorSeverity
    /** The status line, as the status page words it. */
    label: string
  }

  /** One social profile in the footer. */
  export interface ShellDocsSocial {
    /** Icon class of the platform. */
    icon: string
    /** Accessible name of the icon link. */
    label: string
    /** The profile URL. */
    href: string
  }

  /** One page of the docs tree, for the Topic page body and the app's route lookup. */
  export interface ShellDocsTopic {
    /** The page path, such as /docs/functions. */
    href: string
    /** The page title, as its h1 reads. */
    title: string
    /** One sentence on what the page covers; the masthead deck and the card text. */
    description: string
    /** Icon class shown on the page's card. */
    icon: string
    /** Path of the page above this one; left out, the page sits at the top of the tree. */
    parent?: string
  }

  export type ShellDocsLabels = Partial<DocsCopy>

  export interface ShellDocsProps {
    /** The top-bar sections. Left out, the sample sections render. */
    sections?: DocLayoutSection[]
    /** The sidebar tree. Left out, the sample docs tree renders. */
    navigation?: DocLayoutNavGroup[]
    /** The link groups under the table of contents. Left out, the sample groups render. */
    outlineGroups?: DocTableOfContentsGroup[]
    /** The footer's link columns. Left out, the sample columns render. */
    footerColumns?: ShellDocsFooterColumn[]
    /** The footer's social profiles. Left out, the sample profiles render. */
    socials?: ShellDocsSocial[]
    /** The system status the footer reports, from the app's status source. Left out, the sample status renders; null shows none. */
    status?: ShellDocsStatus | null
    /** The languages the footer's picker offers. Left out or empty, English and Portuguese (Brazil) render. */
    languages?: LanguageSelectOption[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: ShellDocsLabels
  }

  const props = withDefaults(defineProps<ShellDocsProps>(), {
    sections: () => sampleSections,
    navigation: () => sampleNavigation,
    outlineGroups: () => sampleOutlineGroups,
    footerColumns: () => sampleFooterColumns,
    socials: () => sampleSocials,
    status: () => sampleStatus,
    languages: () => [],
    labels: () => ({})
  })

  const emit = defineEmits<{
    'search-select': [event: MouseEvent | KeyboardEvent, value: string | number]
  }>()

  const language = defineModel<string>('language', { default: 'en' })

  const slots = defineSlots<{
    /** The page body: the route's article; the sample guide stands in for RouterView. */
    default?(): unknown
    /** Palette groups of the app, listed before the navigation pages. */
    search?(props: { query: string }): unknown
  }>()

  const copy = computed<DocsCopy>(() => ({ ...DOCS_COPY, ...props.labels }))

  const languageOptions = computed<LanguageSelectOption[]>(() =>
    props.languages.length
      ? props.languages
      : [
          { value: 'en', label: copy.value.languageEnglish },
          { value: 'pt-BR', label: copy.value.languagePortuguese }
        ]
  )

  const crumbs = computed(() => [
    { label: copy.value.articleSection, href: '/docs/functions' },
    { label: copy.value.articleTitle }
  ])

  const pageId = ref('')
  provide(ShellDocsInjectionKey, pageId)
  const activeKey = () => pageId.value || (slots.default ? '' : 'functions-getting-started')

  const { mode: theme } = useColorMode()
</script>

<template>
  <DocLayout
    data-block="shell/shell-docs"
    :navigation="navigation"
    :active-key="activeKey()"
    :sections="sections"
    home="/docs"
    :outline-groups="outlineGroups"
    @search-select="(event, value) => emit('search-select', event, value)"
  >
    <slot>
      <article
        class="layout-column-content layout-boundary-inline flex flex-col gap-(--spacing-lg) pt-(--spacing-md) pb-(--spacing-2xl)"
      >
        <DocPageHeader
          :title="copy.articleTitle"
          :description="copy.articleDescription"
          :breadcrumbs="crumbs"
        />
        <DocProse>
          <DocHeading
            anchor="prerequisites"
            :level="2"
            >{{ copy.prerequisitesHeading }}</DocHeading
          >
          <p>{{ copy.prerequisitesText }}</p>
          <DocHeading
            anchor="create-the-function"
            :level="2"
            >{{ copy.createHeading }}</DocHeading
          >
          <p>{{ copy.createText }}</p>
          <DocHeading
            anchor="instantiate-the-function"
            :level="2"
            >{{ copy.instantiateHeading }}</DocHeading
          >
          <p>{{ copy.instantiateText }}</p>
          <DocHeading
            anchor="verify-the-response"
            :level="2"
            >{{ copy.verifyHeading }}</DocHeading
          >
          <p>{{ copy.verifyText }}</p>
          <DocHeading
            anchor="next-steps"
            :level="2"
            >{{ copy.nextStepsHeading }}</DocHeading
          >
          <p>{{ copy.nextStepsText }}</p>
        </DocProse>
      </article>
    </slot>

    <template #search="{ query }">
      <slot
        name="search"
        :query="query"
      />
    </template>

    <template #actions>
      <IconButton
        icon="az az-github"
        variant="outline"
        size="medium"
        :aria-label="copy.githubLink"
        href="https://github.com/aziontech"
        target="_blank"
        class="shrink-0"
      />
      <Button
        :label="copy.console"
        variant="secondary"
        size="medium"
        class="shrink-0"
        href="https://console.azion.com"
      />
    </template>

    <template #navigation-footer>
      <ThemeSwitcher
        v-model="theme"
        :aria-label="copy.theme"
      />
    </template>

    <template #aside>
      <DocCallToAction
        :title="copy.ctaTitle"
        :primary-action="{ label: copy.startForFree, href: 'https://console.azion.com/signup' }"
        :secondary-action="{ label: copy.seePlans, href: 'https://www.azion.com/en/pricing/' }"
      >
        {{ copy.ctaBody }}
      </DocCallToAction>
    </template>

    <template #footer>
      <div class="w-full border-t border-(--border-default)">
        <Footer
          variant="content"
          :aria-label="copy.footer"
          home-href="/"
          :home-aria-label="copy.homeLink"
        >
          <Footer.Column
            v-for="column in footerColumns"
            :key="column.title"
            :title="column.title"
          >
            <Footer.Link
              v-for="link in column.links"
              :key="link.href"
              :href="link.href"
              >{{ link.label }}</Footer.Link
            >
          </Footer.Column>

          <template #social>
            <IconButton
              v-for="social in socials"
              :key="social.label"
              variant="ghost"
              size="small"
              :icon="social.icon"
              :aria-label="copy.socialLink(social.label)"
              :href="social.href"
              target="_blank"
            />
          </template>

          <template
            v-if="status"
            #status
          >
            <StatusIndicator
              :severity="status.severity"
              :label="status.label"
            />
          </template>

          <template #language>
            <LanguageSelect
              v-model="language"
              variant="ghost"
              :options="languageOptions"
            />
          </template>

          <template #brand>
            <Brand size="small" />
          </template>
        </Footer>
      </div>
    </template>
  </DocLayout>
</template>
