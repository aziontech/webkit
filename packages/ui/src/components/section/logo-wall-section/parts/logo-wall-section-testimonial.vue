<script setup lang="ts">
  import ThirdPartyLogo from '../../../content/third-party-logo/third-party-logo.vue'
  import Quote from '../../../marketing/quote/quote.vue'
  import type { SectionAction } from '../../lib/section-actions'
  import SectionActions from '../../parts/section-actions.vue'
  import type { LogoWallSectionQuote } from '../logo-wall-section.vue'

  defineOptions({ name: 'LogoWallSectionTestimonial' })

  interface LogoWallSectionTestimonialProps {
    /** The signed quote. */
    quote: LogoWallSectionQuote
    /** Sets the quote in the featured highlight register instead of the signed one. */
    highlighted?: boolean
    /** The buttons under the quote, in order; none renders the quote without its actions row. */
    actions: SectionAction[]
  }

  withDefaults(defineProps<LogoWallSectionTestimonialProps>(), { highlighted: false })
</script>

<template>
  <Quote
    :variant="highlighted ? 'highlight' : 'signed'"
    :text="quote.text"
    :name="quote.name"
    :job-title="quote.jobTitle"
  >
    <template
      v-if="quote.logo"
      #mark
    >
      <ThirdPartyLogo
        :name="quote.logoAlt"
        :src="quote.logo"
        :src-light="quote.logoLight"
        :artwork="quote.artwork"
        class="h-8 max-w-(--size-40) group-data-[variant=highlight]:md:h-24 group-data-[variant=highlight]:md:max-w-none"
      />
    </template>
    <template
      v-if="actions.length > 0"
      #actions
    >
      <SectionActions :actions="actions" />
    </template>
  </Quote>
</template>
