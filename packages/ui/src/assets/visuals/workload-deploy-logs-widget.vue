<script setup lang="ts">
  import { duration } from '@aziontech/theme/animations'
  import { useElementVisibility } from '@vueuse/core'
  import { computed, onScopeDispose, ref, watch } from 'vue'

  import Card from '../../components/content/card/card.vue'
  import { useMockupPause } from '../../components/content/console-mockup/composables/use-mockup-pause'
  import { deploymentSteps } from '../../components/content/console-mockup/lib/deployment-steps'
  import ConsoleMockupShell, {
    type ConsoleMockupShellFade,
    type ConsoleMockupShellVariant
  } from '../../components/content/console-mockup/parts/console-mockup-shell.vue'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import DeploymentLogs from '../../components/content/console-mockup/parts/deployment-logs.vue'
  import MockupPauseButton from '../../components/content/console-mockup/parts/mockup-pause-button.vue'
  import Tag from '../../components/content/tag/tag.vue'
  import StatusIndicator from '../../components/feedback/status-indicator/status-indicator.vue'
  import Separator from '../../components/layout/separator/separator.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'WorkloadDeployLogsWidget' })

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
    /** Whether this widget is the one showing; the deployment streams only while it is and is on screen. */
    active?: boolean
    /** Milliseconds between revealed log lines. */
    autoplayInterval?: number
  }

  const props = withDefaults(defineProps<Props>(), {
    variant: 'bare',
    chrome: false,
    width: 860,
    fade: 'none',
    active: true,
    autoplayInterval: 120
  })

  const STEP_KEYS = ['build', 'upload', 'application', 'rules', 'deploy']
  const STEPS = computed(() => deploymentSteps(t).filter((step) => STEP_KEYS.includes(step.key)))
  const SUMMARY_HOLD_MS = 4800

  const DEPLOYED = computed(() => [
    {
      key: 'workload',
      icon: 'az az-workloads',
      eyebrow: t('consoleMockup.workload'),
      name: 'storefront-prod'
    },
    {
      key: 'application',
      icon: 'az az-applications',
      eyebrow: t('consoleMockup.application'),
      name: 'storefront'
    },
    {
      key: 'firewall',
      icon: 'az az-firewall',
      eyebrow: t('consoleMockup.firewall'),
      name: 'edge-rules'
    },
    {
      key: 'domains',
      icon: 'az az-domains',
      eyebrow: t('consoleMockup.domains'),
      name: 'shop.example.com +2'
    }
  ])

  const rowDelay = (index: number) => ({
    transitionDelay: `${Math.round(globalThis.parseFloat(duration['fast-02']) * index)}ms`
  })

  const shellEl = ref<InstanceType<typeof ConsoleMockupShell> | null>(null)
  const visible = useElementVisibility(shellEl, { threshold: 0.35 })

  const { paused, label, toggle } = useMockupPause()

  const run = ref(0)
  const deployed = ref(false)
  const streaming = computed(() => props.active && visible.value && !paused.value)

  let restartTimer: ReturnType<typeof setTimeout> | null = null

  const clearRestart = () => {
    if (restartTimer) clearTimeout(restartTimer)
    restartTimer = null
  }

  const restart = () => {
    clearRestart()
    deployed.value = false
    run.value += 1
  }

  const onComplete = () => {
    deployed.value = true
    restartTimer = setTimeout(restart, SUMMARY_HOLD_MS)
  }

  watch(streaming, (live) => {
    if (live) restart()
    else clearRestart()
  })

  onScopeDispose(clearRestart)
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
      ref="shellEl"
      class="min-h-0 flex-1"
      :variant="variant"
      :chrome="chrome"
      :width="width"
      :fade="fade"
      :active="active"
    >
      <div class="flex h-full flex-col justify-center-safe p-(--spacing-xs)">
        <ConsoleMockupShellItem :order="0">
          <Card
            :padded="false"
            class="w-full"
          >
            <template #header>
              <p class="truncate text-heading-xs text-(--text-default)">
                {{ t('consoleMockup.deployment') }}
              </p>
              <StatusIndicator
                :loading="!deployed"
                :severity="deployed ? 'success' : 'info'"
                :label="deployed ? t('consoleMockup.deployed') : t('consoleMockup.building')"
              />
            </template>

            <template #default>
              <Transition
                mode="out-in"
                leave-to-class="opacity-0"
                leave-active-class="transition-opacity duration-moderate-02 ease-in-out motion-reduce:transition-none"
              >
                <div
                  v-if="deployed"
                  key="summary"
                >
                  <TransitionGroup
                    appear
                    tag="ul"
                    class="m-0 flex list-none flex-col p-0"
                    enter-from-class="translate-y-2 opacity-0"
                    enter-active-class="transition-[translate,opacity] duration-slow-01 ease-expressive-entrance motion-reduce:transition-none"
                  >
                    <li
                      v-for="(resource, index) in DEPLOYED"
                      :key="resource.key"
                      :style="rowDelay(index)"
                    >
                      <Separator v-if="index" />
                      <div
                        class="flex items-center gap-(--spacing-sm) px-(--spacing-md) py-(--spacing-sm)"
                      >
                        <i
                          :class="resource.icon"
                          class="shrink-0 text-body-md leading-none text-(--text-muted)"
                          aria-hidden="true"
                        />
                        <span class="flex min-w-0 flex-col">
                          <span class="truncate text-label-sm text-(--text-muted)">
                            {{ resource.eyebrow }}
                          </span>
                          <span class="truncate text-label-md text-(--text-default)">
                            {{ resource.name }}
                          </span>
                        </span>
                        <Tag
                          class="ms-auto shrink-0"
                          :label="t('consoleMockup.deployed')"
                          severity="success"
                          size="small"
                        />
                      </div>
                    </li>
                  </TransitionGroup>
                </div>
                <div
                  v-else
                  key="logs"
                >
                  <DeploymentLogs
                    :key="streaming ? run : 'idle'"
                    :live="streaming"
                    active-at="build"
                    :label="t('consoleMockup.logs')"
                    :show-controls="false"
                    :show-progress="false"
                    :steps="STEPS"
                    :autoplay-interval="autoplayInterval"
                    @complete="onComplete"
                  />
                </div>
              </Transition>
            </template>
          </Card>
        </ConsoleMockupShellItem>
      </div>
    </ConsoleMockupShell>
  </div>
</template>
