<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import Accordion from '../../components/content/accordion/index'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupAccordionCard from '../../components/content/console-mockup/parts/mockup-accordion-card.vue'
  import MockupCardHeading from '../../components/content/console-mockup/parts/mockup-card-heading.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'LoadBalancerOriginsFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; Add Address is pressed and a new address joins the list while it is, and leaves after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const ADDRESSES = [
    { address: 'origin-aws.example.com', role: 'primary', weight: 2 },
    { address: '203.0.113.20', role: 'backup', weight: 1 }
  ]

  const ADDED = { address: 'example.com', role: 'primary', weight: 1 }

  interface Frame {
    pressed: boolean
    added: boolean
    forward: number
    back: number
  }

  const FRAMES: Frame[] = [
    { pressed: false, added: false, forward: 0, back: 0 },
    { pressed: true, added: false, forward: 320, back: 0 },
    { pressed: true, added: true, forward: 260, back: 120 },
    { pressed: false, added: true, forward: 360, back: 360 }
  ]

  const { frame, goingBack } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered,
    stepOnTouch: true
  })
  const pressed = computed(() => frame.value.pressed && !goingBack.value)

  const meta = (row: { role: string; weight: number }) => [
    { label: t('consoleMockup.httpPortColon'), value: '80' },
    { label: t('consoleMockup.httpsPortColon'), value: '443' },
    { label: t('consoleMockup.serverRoleColon'), value: row.role },
    { label: t('consoleMockup.weightColon'), value: String(row.weight) }
  ]

  const BUTTON_RING_CLASS =
    'inline-flex rounded-(--shape-button) ring-(--ring-color) ring-offset-(--bg-surface) transition-shadow duration-fast-02 ease-productive-entrance ' +
    'data-pressed:ring-2 data-pressed:ring-offset-2 ' +
    'motion-reduce:transition-none'
</script>

<template>
  <MockupFragment
    shell="legacy"
    class="[--console-mockup-fade-start:80%]"
    :active="active"
  >
    <div class="flex flex-col gap-(--spacing-md) py-(--spacing-xs)">
      <Accordion
        :model-value="[]"
        type="multiple"
        icon-position="leading"
      >
        <ConsoleMockupShellItem
          v-for="(row, index) in ADDRESSES"
          :key="row.address"
          :order="index"
          class="not-first:pt-(--spacing-xs)"
        >
          <MockupAccordionCard
            :value="row.address"
            :remove-label="t('consoleMockup.removeAddress')"
          >
            <template #title>
              <MockupCardHeading
                :title="row.address"
                :pairs="meta(row)"
              />
            </template>
          </MockupAccordionCard>
        </ConsoleMockupShellItem>

        <Transition
          enter-from-class="-translate-y-1 opacity-0"
          enter-active-class="transition-[opacity,translate] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
          leave-to-class="-translate-y-1 opacity-0"
          leave-active-class="transition-[opacity,translate] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
        >
          <div
            v-if="frame.added"
            class="pt-(--spacing-xs)"
          >
            <MockupAccordionCard
              :value="ADDED.address"
              :remove-label="t('consoleMockup.removeAddress')"
            >
              <template #title>
                <MockupCardHeading
                  :title="ADDED.address"
                  :pairs="meta(ADDED)"
                />
              </template>
            </MockupAccordionCard>
          </div>
        </Transition>
      </Accordion>

      <ConsoleMockupShellItem :order="2">
        <span class="flex">
          <span
            :data-pressed="pressed || null"
            :class="BUTTON_RING_CLASS"
          >
            <Button
              :label="t('consoleMockup.addAddress')"
              variant="outline"
              size="small"
              icon="az az-circle-plus"
            />
          </span>
        </span>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
