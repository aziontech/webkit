<script setup lang="ts">
  import ConfigProvider from '@aziontech/ui/config-provider'
  import LanguageSelect from '@aziontech/ui/language-select'
  import { es } from '@aziontech/ui/locales/es'
  import { ptBR } from '@aziontech/ui/locales/pt-BR'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import blockLoaders from 'virtual:docs-block-loaders'
  import tokens from 'virtual:docs-tokens'
  import { defineAsyncComponent, hydrateOnVisible, ref } from 'vue'

  import { messages as t } from '../lib/i18n'
  import InteractiveOnly from './interactive-only.vue'
  import KeyboardShortcuts from './keyboard-shortcuts.vue'

  defineProps<{ kind: 'locale' | 'direction' | 'devices' | 'keyboard' }>()

  const TokenTable = defineAsyncComponent({
    loader: () => import('./tokens/token-table.vue'),
    hydrate: hydrateOnVisible({ rootMargin: '600px 0px' })
  })
  const AuthSignIn = defineAsyncComponent(async () => {
    const files = await blockLoaders['auth/auth-sign-in']?.()
    const load = files?.components['auth-sign-in.vue']
    if (!load) throw new Error('The auth/auth-sign-in block is missing from the catalog')
    return load()
  })

  const catalogs = { 'pt-BR': ptBR, es }
  const locale = ref('pt-BR')
  const dir = ref<'ltr' | 'rtl'>('rtl')
</script>

<template>
  <section
    v-if="kind === 'locale' || kind === 'direction'"
    class="flex flex-col gap-(--spacing-sm)"
  >
    <div class="flex flex-wrap items-center gap-(--spacing-sm)">
      <InteractiveOnly
        ><div
          v-if="kind === 'locale'"
          class="w-full sm:w-64"
        >
          <LanguageSelect
            v-model="locale"
            :aria-label="t.demoLanguage"
            size="small"
          />
        </div>
        <ToggleGroup
          v-else
          v-model="dir"
          :options="[
            { label: 'ltr', value: 'ltr' },
            { label: 'rtl', value: 'rtl' }
          ]"
          :aria-label="t.demoDirection"
          size="small" /><template #placeholder><div class="h-8" /></template
      ></InteractiveOnly>
      <span class="text-body-sm text-(--text-muted)">
        {{ kind === 'locale' ? t.demoLocaleNote : t.demoDirectionNote }}
      </span>
    </div>
    <ConfigProvider
      :locale="kind === 'locale' ? locale : 'en'"
      :catalogs="catalogs"
      :dir="kind === 'direction' ? dir : 'auto'"
      data-example="auth/auth-sign-in"
      :data-plain-text="kind === 'direction' || null"
      class="h-144 overflow-hidden rounded-(--shape-card) border border-(--border-default) *:h-full! data-[plain-text]:[&_*]:[unicode-bidi:plaintext]"
    >
      <InteractiveOnly><AuthSignIn :autofocus="false" /></InteractiveOnly>
    </ConfigProvider>
  </section>
  <KeyboardShortcuts v-else-if="kind === 'keyboard'" />
  <section
    v-else
    class="flex flex-col gap-(--spacing-md)"
  >
    <h2 class="text-heading-sm">{{ t.breakpoints }}</h2>
    <TokenTable
      :tokens="tokens.breakpoints"
      kind="breakpoint"
      sample="none"
      :caption="t.breakpoints"
    />
    <h2 class="text-heading-sm">{{ t.containersAndMeasures }}</h2>
    <TokenTable
      :tokens="tokens.containers"
      kind="container"
      sample="none"
      :caption="t.containersAndMeasures"
    />
  </section>
</template>
