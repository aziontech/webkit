<script setup lang="ts">
  import { ref } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import Card from '../../components/content/card/card.vue'
  import { useCreateTemplateWalkthrough } from '../../components/content/console-mockup/composables/use-create-template-walkthrough'
  import { useMockupPause } from '../../components/content/console-mockup/composables/use-mockup-pause'
  import {
    CREATE_TEMPLATE_APP_NAME as APP_NAME,
    CREATE_TEMPLATE_DOMAIN as DOMAIN,
    CREATE_TEMPLATE_RAILS as RAILS,
    CREATE_TEMPLATE_RECENT as RECENT,
    CREATE_TEMPLATE_STATS as STATS,
    CREATE_TEMPLATE_STEPS as STEPS,
    CREATE_TEMPLATE_TEMPLATES as TEMPLATES,
    CREATE_TEMPLATE_TITLES as TITLES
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
              <p class="truncate text-heading-xs text-(--text-default)">Welcome back, Jordan</p>
              <p class="truncate text-body-sm text-(--text-muted)">
                Here is what is running on your account.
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
                <p class="truncate text-label-md text-(--text-default)">Recent workloads</p>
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
                  label="Live"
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
              <p class="text-heading-xs text-(--text-default)">Start from Template</p>
              <p class="text-body-sm text-(--text-muted)">
                Pick a starter; Azion builds and deploys it for you.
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
                      JavaScript Starter
                    </p>
                    <p class="truncate text-body-sm text-(--text-muted)">by Azion</p>
                  </div>
                </div>
                <div class="flex flex-col gap-(--spacing-2xs)">
                  <span class="text-label-sm text-(--text-default)">Application name</span>
                  <span
                    data-cursor="name"
                    class="flex"
                  >
                    <Input
                      :model-value="name"
                      size="medium"
                      placeholder="my-application"
                      aria-label="Application name"
                      class="w-full"
                    />
                  </span>
                </div>
                <div class="flex items-center gap-(--spacing-sm)">
                  <span class="text-label-sm text-(--text-muted)">Preset</span>
                  <Tag
                    label="JavaScript"
                    size="small"
                  />
                  <span class="text-label-sm text-(--text-muted)">Environment</span>
                  <Tag
                    label="Production"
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
                    label="Deploy"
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
                  :label="deployed ? t('consoleMockup.deployed') : 'Deploying'"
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
                    label="Live"
                    severity="success"
                    size="small"
                  />
                </div>
                <div class="flex flex-col gap-(--spacing-2xs)">
                  <span class="text-label-sm text-(--text-muted)">Domain</span>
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
                  <span class="text-label-sm text-(--text-muted)">Template</span>
                  <span class="text-body-sm text-(--text-default)">JavaScript Starter</span>
                </div>
                <div class="flex flex-col gap-(--spacing-2xs)">
                  <span class="text-label-sm text-(--text-muted)">Deployed</span>
                  <span class="text-body-sm text-(--text-default)">Just now, in 38s</span>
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
                <p class="text-heading-lg text-(--text-default)">Hello World</p>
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
