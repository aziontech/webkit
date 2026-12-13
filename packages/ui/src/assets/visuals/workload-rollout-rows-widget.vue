<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import Card from '../../components/content/card/card.vue'
  import { SAMPLE_FRAMEWORKS } from '../../components/content/console-mockup/lib/sample-values'
  import ConsoleMockupShell, {
    type ConsoleMockupShellFade,
    type ConsoleMockupShellVariant
  } from '../../components/content/console-mockup/parts/console-mockup-shell.vue'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import Tag from '../../components/content/tag/tag.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'WorkloadRolloutRowsWidget' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** How the mockup is plated. */
    variant?: ConsoleMockupShellVariant
    /** Draw the console bar over the body. */
    chrome?: boolean
    /** Design width of the frame from `md` up. */
    width?: number
    /** Edge the mockup fades out along. */
    fade?: ConsoleMockupShellFade
    /** Whether this widget is the one showing. */
    active?: boolean
  }

  withDefaults(defineProps<Props>(), {
    variant: 'bare',
    chrome: false,
    width: 600,
    fade: 'none',
    active: true
  })

  interface RolloutRow {
    version: string
    application: string
    framework: string
    frameworkIcon: string
    environment: string
    action: string
    actionIcon?: string
  }

  const ROWS = computed<RolloutRow[]>(() => [
    {
      version: 'v43',
      application: 'storefront',
      framework: 'Next.js',
      frameworkIcon: 'az-color az-nextjs',
      environment: t('consoleMockup.preview'),
      action: ''
    },
    {
      version: 'v42',
      application: 'storefront',
      framework: 'Next.js',
      frameworkIcon: 'az-color az-nextjs',
      environment: t('consoleMockup.preview'),
      action: t('consoleMockup.promote')
    },
    {
      version: 'v41',
      application: 'storefront',
      framework: 'Next.js',
      frameworkIcon: 'az-color az-nextjs',
      environment: t('consoleMockup.production'),
      action: ''
    },
    {
      version: 'v18',
      application: 'marketing-site',
      framework: SAMPLE_FRAMEWORKS.astro,
      frameworkIcon: 'az-color az-astro',
      environment: t('consoleMockup.production'),
      action: ''
    },
    {
      version: 'v12',
      application: 'docs',
      framework: SAMPLE_FRAMEWORKS.nuxt,
      frameworkIcon: 'az-color az-nuxt',
      environment: t('consoleMockup.preview'),
      action: t('consoleMockup.promote')
    },
    {
      version: 'v31',
      application: 'dashboard',
      framework: SAMPLE_FRAMEWORKS.react,
      frameworkIcon: 'az-color az-react',
      environment: t('consoleMockup.production'),
      action: ''
    },
    {
      version: 'v30',
      application: 'dashboard',
      framework: SAMPLE_FRAMEWORKS.react,
      frameworkIcon: 'az-color az-react',
      environment: t('consoleMockup.production'),
      action: t('consoleMockup.rollback'),
      actionIcon: 'az az-undo'
    }
  ])

  const ROW_GRID =
    'grid grid-cols-[2.5rem_6.5rem_1fr] items-center gap-(--spacing-sm) md:grid-cols-[2.5rem_1fr_6.5rem_5.5rem]'
</script>

<template>
  <ConsoleMockupShell
    :variant="variant"
    :chrome="chrome"
    :width="width"
    :fade="fade"
    :active="active"
  >
    <div class="flex h-full flex-col justify-center p-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <Card
          :padded="false"
          class="w-full overflow-hidden"
        >
          <template #header>
            <h3 class="m-0 truncate text-heading-xs text-(--text-default)">
              {{ t('consoleMockup.versions') }}
            </h3>
            <span class="ms-auto inline-flex shrink-0">
              <Button
                :label="t('consoleMockup.newVersion')"
                variant="outline"
                size="medium"
                icon="az az-plus"
              />
            </span>
          </template>

          <template #default>
            <ConsoleMockupShellItem
              v-for="(row, index) in ROWS"
              :key="row.version + row.application"
              :order="1 + index"
            >
              <div
                :class="ROW_GRID"
                :data-last="index === ROWS.length - 1 || null"
                class="border-b border-(--border-muted) px-(--spacing-md) py-(--spacing-sm) data-last:border-b-0"
              >
                <span class="text-label-sm text-(--text-default)">{{ row.version }}</span>
                <span class="hidden min-w-0 items-center gap-(--spacing-xs) md:flex">
                  <i
                    class="az az-applications shrink-0 text-body-md leading-none text-(--text-muted)"
                    aria-hidden="true"
                  />
                  <span class="truncate text-body-sm text-(--text-default)">{{
                    row.application
                  }}</span>
                  <i
                    :class="row.frameworkIcon"
                    class="shrink-0 text-body-md leading-none"
                    aria-hidden="true"
                  />
                  <span class="truncate text-body-sm text-(--text-muted)">{{ row.framework }}</span>
                </span>
                <span class="inline-flex">
                  <Tag
                    :label="row.environment"
                    severity="neutral"
                    size="small"
                  />
                </span>
                <span class="flex justify-end">
                  <Button
                    v-if="row.action"
                    :label="row.action"
                    :icon="row.actionIcon"
                    variant="outline"
                    size="small"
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
