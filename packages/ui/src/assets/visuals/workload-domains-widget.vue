<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import Card from '../../components/content/card/card.vue'
  import {
    SAMPLE_ISSUER,
    SAMPLE_WORKLOAD,
    TLS_VERSION
  } from '../../components/content/console-mockup/lib/sample-values'
  import {
    WINDOW_WIDGET_DEFAULTS,
    type WindowWidgetProps
  } from '../../components/content/console-mockup/lib/window-widget'
  import ConsoleMockupShell from '../../components/content/console-mockup/parts/console-mockup-shell.vue'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import Tag from '../../components/content/tag/tag.vue'
  import Switch from '../../components/input/switch/switch.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'WorkloadDomainsWidget' })

  const { t } = useTranslate({ consoleMockup })

  withDefaults(defineProps<WindowWidgetProps>(), WINDOW_WIDGET_DEFAULTS)

  interface DomainRow {
    domain: string
    kind: string
    certificate: string
    environment: string
  }

  const ROWS = computed<DomainRow[]>(() => [
    {
      domain: 'storefront.azion.app',
      kind: t('consoleMockup.azionDomain'),
      certificate: t('consoleMockup.azionCertificate'),
      environment: t('consoleMockup.production')
    },
    {
      domain: 'shop.example.com',
      kind: t('consoleMockup.customDomain'),
      certificate: SAMPLE_ISSUER,
      environment: t('consoleMockup.production')
    },
    {
      domain: 'staging.shop.example.com',
      kind: t('consoleMockup.customDomain'),
      certificate: SAMPLE_ISSUER,
      environment: t('consoleMockup.staging')
    }
  ])
</script>

<template>
  <ConsoleMockupShell
    :variant="variant"
    :chrome="chrome"
    :width="width"
    :fade="fade"
    :active="active"
    :title="t('consoleMockup.workloadSettingsTitle', { workload: SAMPLE_WORKLOAD })"
  >
    <div class="flex h-full flex-col justify-center p-(--spacing-lg)">
      <ConsoleMockupShellItem :order="0">
        <Card
          :padded="false"
          class="w-full overflow-hidden"
        >
          <template #header>
            <h3 class="m-0 truncate text-heading-xs text-(--text-default)">
              {{ t('consoleMockup.domains') }}
            </h3>
            <span class="ms-auto inline-flex shrink-0">
              <Button
                :label="t('consoleMockup.addDomain')"
                variant="outline"
                size="medium"
                icon="az az-plus"
              />
            </span>
          </template>

          <template #default>
            <ConsoleMockupShellItem
              v-for="(row, index) in ROWS"
              :key="row.domain"
              :order="1 + index"
            >
              <div
                class="flex items-center gap-(--spacing-sm) border-b border-(--border-muted) px-(--spacing-md) py-(--spacing-sm)"
              >
                <i
                  class="az az-domains shrink-0 text-body-md leading-none text-(--text-muted)"
                  aria-hidden="true"
                />
                <span class="flex min-w-0 flex-col">
                  <span class="truncate text-body-sm text-(--text-default)">{{ row.domain }}</span>
                  <span class="truncate text-label-sm text-(--text-muted)">{{ row.kind }}</span>
                </span>
                <span class="ms-auto hidden shrink-0 items-center gap-(--spacing-xs) md:flex">
                  <Tag
                    :label="row.environment"
                    severity="neutral"
                    size="small"
                  />
                  <Tag
                    :label="row.certificate"
                    severity="success"
                    size="small"
                  />
                  <Tag
                    :label="TLS_VERSION"
                    severity="neutral"
                    size="small"
                  />
                </span>
              </div>
            </ConsoleMockupShellItem>

            <ConsoleMockupShellItem :order="1 + ROWS.length">
              <div class="flex items-center gap-(--spacing-sm) px-(--spacing-md) py-(--spacing-sm)">
                <span class="flex min-w-0 flex-col">
                  <span class="truncate text-body-sm text-(--text-default)">
                    {{ t('consoleMockup.mutualAuthentication') }}
                  </span>
                  <span class="truncate text-label-sm text-(--text-muted)">
                    {{ t('consoleMockup.mutualAuthenticationHint') }}
                  </span>
                </span>
                <span class="ms-auto inline-flex shrink-0">
                  <Switch
                    :model-value="true"
                    :aria-label="t('consoleMockup.mutualAuthentication')"
                  />
                </span>
              </div>
            </ConsoleMockupShellItem>
          </template>
        </Card>
      </ConsoleMockupShellItem>
    </div>
  </ConsoleMockupShell>
</template>
