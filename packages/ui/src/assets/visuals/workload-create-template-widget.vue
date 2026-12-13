<script setup lang="ts">
  import { computed, ref } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import Card from '../../components/content/card/card.vue'
  import { useCreateTemplateWalkthrough } from '../../components/content/console-mockup/composables/use-create-template-walkthrough'
  import { useMockupPause } from '../../components/content/console-mockup/composables/use-mockup-pause'
  import {
    SAMPLE_APPLICATION_PLACEHOLDER,
    SAMPLE_FIRST_NAME,
    SAMPLE_PRESET,
    TEMPLATE_NAMES,
    TEMPLATE_OUTPUT
  } from '../../components/content/console-mockup/lib/sample-values'
  import {
    CREATE_TEMPLATE_APP_NAME as APP_NAME,
    CREATE_TEMPLATE_DOMAIN as DOMAIN,
    CREATE_TEMPLATE_RAILS as RAILS,
    createTemplateRecent,
    createTemplateStats,
    createTemplateSteps,
    createTemplateTemplates,
    createTemplateTitles
  } from '../../components/content/console-mockup/lib/workload-create-template-data'
  import ConsoleMockupShell, {
    type ConsoleMockupShellFade,
    type ConsoleMockupShellVariant
  } from '../../components/content/console-mockup/parts/console-mockup-shell.vue'
  import DeploymentLogs from '../../components/content/console-mockup/parts/deployment-logs.vue'
  import MockupCursor from '../../components/content/console-mockup/parts/mockup-cursor.vue'
  import MockupPauseButton from '../../components/content/console-mockup/parts/mockup-pause-button.vue'
  import SiteWindow from '../../components/content/console-mockup/parts/site-window.vue'
  import Tag from '../../components/content/tag/tag.vue'
  import StatusIndicator from '../../components/feedback/status-indicator/status-indicator.vue'
  import Input from '../../components/input/input/input.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'WorkloadCreateTemplateWidget' })

  const { t, locale } = useTranslate({ consoleMockup })

  const TITLES = computed(() => createTemplateTitles(t))
  const STATS = computed(() => createTemplateStats(t))
  const RECENT = computed(() => createTemplateRecent(locale.value))
  const TEMPLATES = computed(() => createTemplateTemplates(t))
  const STEPS = computed(() => createTemplateSteps(t))

  interface Props {
    /** How the mockup is plated. */
    variant?: ConsoleMockupShellVariant
    /** Draw the console bar over the body. */
    chrome?: boolean
    /** Design width of the frame from `md` up. */
    width?: number
    /** Edge the mockup fades out along. */
    fade?: ConsoleMockupShellFade
    /** Whether this widget is the one showing; the walkthrough plays only while it is and is on screen. */
    active?: boolean
    /** Milliseconds between revealed deployment log lines. */
    autoplayInterval?: number
  }

  const props = withDefaults(defineProps<Props>(), {
    variant: 'window',
    chrome: true,
    width: 1200,
    fade: 'none',
    active: true,
    autoplayInterval: 70
  })

  const bodyEl = ref<globalThis.HTMLElement | null>(null)
  const overlayEl = ref<globalThis.HTMLElement | null>(null)

  const { paused, label, toggle } = useMockupPause()

  const { stage, pressed, hovered, name, run, deployed, loaded, position } =
    useCreateTemplateWalkthrough({
      bodyEl,
      overlayEl,
      active: () => props.active,
      paused: () => paused.value
    })

  const TILE_CLASS =
    'flex size-9 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)'
</script>

<template>
  <div class="flex h-full w-full min-w-0 flex-col gap-(--spacing-xs)">
    <MockupPauseButton
      class="self-end"
      :paused="paused"
      :label="label"
      @click="toggle"
    />
    <ConsoleMockupShell
      class="min-h-0 flex-1"
      :variant="variant"
      :chrome="chrome"
      :width="width"
      :mobile-width="720"
      :fade="fade"
      :active="active"
      :title="TITLES[stage]"
      :rail="RAILS[stage]"
      :animated="false"
    >
      <div
        ref="bodyEl"
        data-cursor="page"
        class="relative h-full overflow-hidden"
      >
        <Transition
          mode="out-in"
          enter-from-class="translate-y-1 opacity-0"
          leave-to-class="opacity-0"
          enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
          leave-active-class="transition-opacity duration-fast-02 ease-in-out motion-reduce:transition-none"
        >
          <div
            v-if="stage === 'home'"
            key="home"
            class="flex h-full flex-col gap-(--spacing-lg) p-(--spacing-lg)"
          >
            <div class="flex min-w-0 flex-col">
              <p class="truncate text-heading-xs text-(--text-default)">
                {{ t('consoleMockup.welcomeBack', { name: SAMPLE_FIRST_NAME }) }}
              </p>
              <p class="truncate text-body-sm text-(--text-muted)">
                {{ t('consoleMockup.runningOnAccount') }}
              </p>
            </div>

            <div class="grid grid-cols-3 gap-(--spacing-md)">
              <Card
                v-for="stat in STATS"
                :key="stat.label"
              >
                <div class="flex items-center gap-(--spacing-sm)">
                  <i
                    :class="stat.icon"
                    class="text-body-md leading-none text-(--text-muted)"
                    aria-hidden="true"
                  />
                  <span class="truncate text-label-sm text-(--text-muted)">{{ stat.label }}</span>
                  <span class="ms-auto text-heading-xs text-(--text-default)">{{
                    stat.value
                  }}</span>
                </div>
              </Card>
            </div>

            <Card
              :padded="false"
              class="min-h-0 flex-1 overflow-hidden"
            >
              <template #header>
                <p class="truncate text-label-md text-(--text-default)">
                  {{ t('consoleMockup.recentWorkloads') }}
                </p>
              </template>
              <div
                v-for="row in RECENT"
                :key="row.name"
                class="flex items-center gap-(--spacing-sm) border-b border-(--border-muted) px-(--spacing-md) py-(--spacing-sm) last:border-b-0"
              >
                <i
                  class="az az-workloads text-body-md leading-none text-(--text-muted)"
                  aria-hidden="true"
                />
                <span class="truncate text-body-sm text-(--text-default)">{{ row.name }}</span>
                <StatusIndicator
                  class="ms-auto"
                  :label="t('consoleMockup.live')"
                  severity="success"
                />
                <span class="w-28 shrink-0 text-end text-body-sm text-(--text-muted)">
                  {{ row.when }}
                </span>
              </div>
            </Card>
          </div>

          <div
            v-else-if="stage === 'templates'"
            key="templates"
            class="flex h-full flex-col gap-(--spacing-md) p-(--spacing-lg)"
          >
            <div class="flex flex-col">
              <p class="text-heading-xs text-(--text-default)">
                {{ t('consoleMockup.startFromTemplate') }}
              </p>
              <p class="text-body-sm text-(--text-muted)">
                {{ t('consoleMockup.pickStarter') }}
              </p>
            </div>
            <div class="grid grid-cols-3 gap-(--spacing-sm)">
              <Card
                v-for="template in TEMPLATES"
                :key="template.key"
                :data-cursor="`template-${template.key}`"
                :data-hovered="hovered === `template-${template.key}` || null"
                class="transition-colors duration-moderate-01 ease-productive-entrance data-hovered:border-(--primary) data-hovered:bg-(--bg-hover) motion-reduce:transition-none"
              >
                <div class="flex items-start gap-(--spacing-sm)">
                  <span :class="TILE_CLASS">
                    <i
                      :class="[template.icon, template.markClass]"
                      class="text-body-lg leading-none"
                      aria-hidden="true"
                    />
                  </span>
                  <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
                    <p class="truncate text-label-md text-(--text-default)">
                      {{ template.title }}
                    </p>
                    <p class="text-pretty text-body-sm text-(--text-muted)">
                      {{ template.description }}
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          <div
            v-else-if="stage === 'configure'"
            key="configure"
            class="flex h-full flex-col items-center p-(--spacing-lg)"
          >
            <Card class="w-full max-w-120">
              <div class="flex flex-col gap-(--spacing-md)">
                <div class="flex items-center gap-(--spacing-sm)">
                  <span :class="TILE_CLASS">
                    <i
                      class="az-color az-javascript text-body-lg leading-none"
                      aria-hidden="true"
                    />
                  </span>
                  <div class="flex min-w-0 flex-col">
                    <p class="truncate text-heading-2xs text-(--text-default)">
                      {{ TEMPLATE_NAMES.javascript }}
                    </p>
                    <p class="truncate text-body-sm text-(--text-muted)">
                      {{ t('consoleMockup.byAuthor', { author: 'Azion' }) }}
                    </p>
                  </div>
                </div>
                <div class="flex flex-col gap-(--spacing-2xs)">
                  <span class="text-label-sm text-(--text-default)">{{
                    t('consoleMockup.applicationName')
                  }}</span>
                  <span
                    data-cursor="name"
                    class="flex"
                  >
                    <Input
                      :model-value="name"
                      size="medium"
                      :placeholder="SAMPLE_APPLICATION_PLACEHOLDER"
                      :aria-label="t('consoleMockup.applicationName')"
                      class="w-full"
                    />
                  </span>
                </div>
                <div class="flex items-center gap-(--spacing-sm)">
                  <span class="text-label-sm text-(--text-muted)">{{
                    t('consoleMockup.preset')
                  }}</span>
                  <Tag
                    :label="SAMPLE_PRESET"
                    size="small"
                  />
                  <span class="text-label-sm text-(--text-muted)">{{
                    t('consoleMockup.environment')
                  }}</span>
                  <Tag
                    :label="t('consoleMockup.production')"
                    size="small"
                  />
                </div>
                <span
                  data-cursor="deploy"
                  :data-hovered="hovered === 'deploy' || null"
                  class="inline-flex self-end rounded-(--shape-control) transition-[filter] duration-moderate-01 data-hovered:brightness-110 motion-reduce:transition-none"
                >
                  <Button
                    tabindex="-1"
                    :label="t('consoleMockup.deploy')"
                    variant="primary"
                    size="medium"
                    icon="az az-deploy-pillar"
                  />
                </span>
              </div>
            </Card>
          </div>

          <div
            v-else-if="stage === 'deploying'"
            key="deploying"
            class="flex h-full flex-col p-(--spacing-lg)"
          >
            <Card
              :padded="false"
              class="w-full overflow-hidden"
            >
              <template #header>
                <p class="truncate text-heading-xs text-(--text-default)">{{ APP_NAME }}</p>
                <StatusIndicator
                  :loading="!deployed"
                  :severity="deployed ? 'success' : 'info'"
                  :label="deployed ? t('consoleMockup.deployed') : t('consoleMockup.deploying')"
                />
              </template>
              <DeploymentLogs
                :key="run"
                live
                active-at="clone"
                :label="t('consoleMockup.logs')"
                :show-controls="false"
                :show-progress="false"
                :copyable="false"
                :steps="STEPS"
                :autoplay-interval="autoplayInterval"
                @complete="deployed = true"
              />
            </Card>
          </div>

          <div
            v-else
            key="live"
            class="flex h-full flex-row gap-(--spacing-md) p-(--spacing-lg)"
          >
            <Card class="w-64 shrink-0">
              <div class="flex flex-col gap-(--spacing-md)">
                <div class="flex items-center gap-(--spacing-sm)">
                  <i
                    class="az az-workloads text-body-md leading-none text-(--text-muted)"
                    aria-hidden="true"
                  />
                  <span class="truncate text-label-md text-(--text-default)">{{ APP_NAME }}</span>
                  <Tag
                    class="ms-auto"
                    :label="t('consoleMockup.live')"
                    severity="success"
                    size="small"
                  />
                </div>
                <div class="flex flex-col gap-(--spacing-2xs)">
                  <span class="text-label-sm text-(--text-muted)">{{
                    t('consoleMockup.domain')
                  }}</span>
                  <span
                    data-cursor="domain"
                    class="flex min-w-0 items-center gap-(--spacing-2xs) text-body-sm text-(--text-link) underline underline-offset-2"
                  >
                    <span
                      dir="ltr"
                      class="truncate"
                      >{{ DOMAIN }}</span
                    >
                    <i
                      class="az az-external-link shrink-0 text-body-xs"
                      aria-hidden="true"
                    />
                  </span>
                </div>
                <div class="flex flex-col gap-(--spacing-2xs)">
                  <span class="text-label-sm text-(--text-muted)">{{
                    t('consoleMockup.template')
                  }}</span>
                  <span class="text-body-sm text-(--text-default)">{{
                    TEMPLATE_NAMES.javascript
                  }}</span>
                </div>
                <div class="flex flex-col gap-(--spacing-2xs)">
                  <span class="text-label-sm text-(--text-muted)">{{
                    t('consoleMockup.deployed')
                  }}</span>
                  <span class="text-body-sm text-(--text-default)">{{
                    t('consoleMockup.justNowIn', { duration: '38s' })
                  }}</span>
                </div>
              </div>
            </Card>

            <SiteWindow
              :address="`https://${DOMAIN}/`"
              class="min-h-0 flex-1"
            >
              <div
                :data-loaded="loaded || null"
                class="flex h-full flex-col items-start p-(--spacing-lg) opacity-0 transition-opacity duration-slow-01 ease-productive-entrance data-loaded:opacity-100 motion-reduce:transition-none"
              >
                <p class="text-heading-lg text-(--text-default)">{{ TEMPLATE_OUTPUT }}</p>
              </div>
            </SiteWindow>
          </div>
        </Transition>
      </div>

      <template #overlay>
        <div
          ref="overlayEl"
          class="relative size-full"
        >
          <MockupCursor
            name="Jordan"
            :x="position.x"
            :y="position.y"
            :pressed="pressed"
          />
        </div>
      </template>
    </ConsoleMockupShell>
  </div>
</template>
