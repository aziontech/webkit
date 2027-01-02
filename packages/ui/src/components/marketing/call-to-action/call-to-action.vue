<script setup lang="ts">
  import { computed, useAttrs, watchEffect } from 'vue'

  import Eyebrow from '../../content/eyebrow/eyebrow.vue'
  import ModuleHeader from '../../layout/module-header/module-header.vue'
  import RegistrationFrame from '../../layout/registration-frame/registration-frame.vue'

  defineOptions({
    name: 'CallToAction',
    inheritAttrs: false
  })

  /** Layout of the band. */
  export type CallToActionVariant = 'panel' | 'split' | 'lead' | 'primary' | 'announcement'

  export interface CallToActionProps {
    /** Headline of the band, rendered as its `h2`. */
    title: string
    /**
     * Second line of the headline, set in muted ink; rendered as a second span of the same `h2` in
     * `split` and `lead` only; `panel`, `announcement` and `primary` draw a one-line headline and ignore it.
     */
    titleMuted?: string
    /** Supporting sentence — under the headline in `panel` and `lead`, in the aside cell in `split`, on the raised trailing column in `announcement`; overridden by the default slot. */
    description?: string
    /** Short uppercase overline rendered above the headline. */
    eyebrow?: string
    /**
     * Layout of the band: `panel` sets the copy and its controls on one surface, `split` divides it into a
     * raised lead cell and an aside that each floor their own control, `lead` is that lead cell standing
     * alone with every control in it, `primary` is a centred ask on the canvas lit by a pixelated, waving
     * primary texture, with a floor, `announcement` is a mid-page announcement with its actions in a wide
     * leading column and the supporting note on a raised trailing column.
     */
    variant?: CallToActionVariant
    /** Draw the band's own registration frame. Turn it off when the page already wraps the band in a frame. */
    framed?: boolean
  }

  const props = withDefaults(defineProps<CallToActionProps>(), {
    titleMuted: '',
    description: '',
    eyebrow: '',
    variant: 'panel',
    framed: false
  })

  const slots = defineSlots<{
    /** Description body; replaces the `description` prop when provided. */
    default?(): unknown
    /** The controls the band exists to offer; in `split`, the lead cell's primary control. */
    actions?(): unknown
    /** The aside cell's control in `split`; ignored in `panel`, `lead`, `primary` and `announcement`, where every control belongs in `actions`. */
    aside?(): unknown
    /** Decoration drawn behind the copy in `primary`, such as a texture; ignored in the other registers. */
    background?(): unknown
    /** The strip that floors the band in `primary`, such as a marquee, under a hairline; ignored in the other registers. */
    bottom?(): unknown
  }>()

  const attrs = useAttrs()

  const dev = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV === true
  const MUTED_LINE = ['split', 'lead']
  if (dev)
    watchEffect(() => {
      if (!props.titleMuted || MUTED_LINE.includes(props.variant)) return
      console.warn(
        `[azion-ui] <CallToAction variant="${props.variant}">: titleMuted is not drawn; ` +
          'only split and lead set a second headline line (see the call-to-action spec).'
      )
    })

  const EYEBROW_PREFIX = '//' as const

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'call-to-action'
  })

  const hasDescription = () => Boolean(slots.default) || props.description.length > 0

  const frame = computed(() => (props.framed ? RegistrationFrame : 'div'))
  const frameProps = computed(() =>
    props.framed ? { flush: true, borders: 'y', marks: 'all' } : {}
  )

  const PANEL_COPY_CLASS =
    'relative z-10 flex justify-center px-(--spacing-xl) py-[calc(var(--spacing-2xl)*1.5)] ' +
    'md:py-[calc(var(--spacing-2xl)*2)] [&_h2]:max-w-(--container-xl) [&_h2+p]:max-w-(--container-md)'
</script>

<template>
  <section
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="call-to-action"
    :data-variant="variant"
    :aria-label="title"
  >
    <component
      :is="frame"
      v-bind="frameProps"
      class="h-full"
    >
      <div
        v-if="variant === 'split'"
        class="grid lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]"
      >
        <div
          class="flex flex-col justify-between gap-(--spacing-2xl) bg-(--bg-surface-raised) p-(--spacing-xl)"
        >
          <div class="flex flex-col gap-(--spacing-lg)">
            <Eyebrow
              v-if="eyebrow"
              :prefix="EYEBROW_PREFIX"
              cursor
              >{{ eyebrow }}</Eyebrow
            >
            <h2 class="m-0 max-w-(--container-xl) text-balance text-heading-xl">
              <span class="block text-(--text-default)">{{ title }}</span>
              <span
                v-if="titleMuted"
                class="block text-(--text-muted)"
                >{{ titleMuted }}</span
              >
            </h2>
          </div>

          <div
            v-if="slots.actions"
            class="[&>*]:w-full md:[&>*]:w-fit"
          >
            <slot name="actions" />
          </div>
        </div>

        <div
          class="flex flex-col justify-between gap-(--spacing-2xl) border-t border-(--border-default) p-(--spacing-xl) lg:border-t-0 lg:border-s"
        >
          <p
            v-if="hasDescription()"
            class="m-0 text-pretty text-heading-sm text-(--text-default)"
          >
            <slot>{{ description }}</slot>
          </p>

          <div
            v-if="slots.aside"
            class="[&>*]:w-full"
          >
            <slot name="aside" />
          </div>
        </div>
      </div>

      <div
        v-else-if="variant === 'lead'"
        class="flex h-full flex-col justify-center gap-(--spacing-xl) bg-(--bg-surface-raised) p-(--spacing-xl)"
      >
        <div class="flex w-full max-w-(--container-2xl) flex-col gap-(--spacing-lg)">
          <Eyebrow
            v-if="eyebrow"
            :prefix="EYEBROW_PREFIX"
            cursor
            >{{ eyebrow }}</Eyebrow
          >
          <h2 class="m-0 text-balance text-heading-xl">
            <span class="block text-(--text-default)">{{ title }}</span>
            <span
              v-if="titleMuted"
              class="block text-(--text-muted)"
              >{{ titleMuted }}</span
            >
          </h2>
          <p
            v-if="hasDescription()"
            class="m-0 max-w-(--container-lg) text-balance text-heading-sm text-(--text-muted)"
          >
            <slot>{{ description }}</slot>
          </p>
        </div>

        <div
          v-if="slots.actions"
          class="flex flex-col items-stretch gap-(--spacing-sm) [&>*]:w-full md:flex-row md:items-center md:[&>*]:w-auto"
        >
          <slot name="actions" />
        </div>
      </div>

      <div
        v-else-if="variant === 'primary'"
        class="relative isolate overflow-clip bg-(--bg-canvas)"
      >
        <div class="relative">
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 [--texture-pool-a:50%_140%] [--texture-pool-b:50%_140%] [--texture-wave-gain:3] [--texture-wave-pace:5]"
          >
            <slot name="background" />
          </div>

          <div :class="PANEL_COPY_CLASS">
            <ModuleHeader
              :framed="false"
              align="center"
              size="large"
              :title="title"
              :description="description"
            >
              <template
                v-if="slots.default"
                #default
              >
                <slot />
              </template>
              <template
                v-if="slots.actions"
                #actions
              >
                <slot name="actions" />
              </template>
            </ModuleHeader>
          </div>
        </div>

        <div
          v-if="slots.bottom"
          class="relative z-10 border-t border-(--border-default) py-(--spacing-lg)"
        >
          <slot name="bottom" />
        </div>
      </div>

      <div
        v-else-if="variant === 'announcement'"
        class="flex flex-col md:flex-row"
      >
        <div
          class="flex flex-col justify-between gap-(--spacing-xl) bg-(--bg-surface) p-(--spacing-2xl) max-md:px-(--spacing-xl) md:basis-2/3 md:grow"
        >
          <ModuleHeader
            :framed="false"
            align="start"
            :title="title"
            :eyebrow="eyebrow"
          />

          <div
            v-if="slots.actions"
            class="flex w-full flex-col items-stretch gap-(--spacing-sm) [&>*]:w-full md:w-auto md:flex-row md:items-center md:[&>*]:w-auto"
          >
            <slot name="actions" />
          </div>
        </div>

        <div
          v-if="hasDescription()"
          class="bg-(--bg-surface-raised) p-(--spacing-2xl) max-md:px-(--spacing-xl) md:basis-1/3 md:shrink-0"
        >
          <p class="m-0 text-pretty text-heading-sm text-(--text-muted)">
            <slot>{{ description }}</slot>
          </p>
        </div>
      </div>

      <div
        v-else
        class="flex flex-col gap-(--spacing-xl) bg-(--bg-surface) p-(--spacing-2xl) max-md:px-(--spacing-xl) md:flex-row md:items-center md:justify-start md:gap-(--spacing-2xl)"
      >
        <ModuleHeader
          :framed="false"
          class="md:max-w-(--layout-measure-content) md:min-w-0 md:flex-1"
          align="start"
          :title="title"
          :eyebrow="eyebrow"
          :description="description"
        >
          <template
            v-if="slots.default"
            #default
          >
            <slot />
          </template>
        </ModuleHeader>

        <div
          v-if="slots.actions"
          class="flex w-full flex-col items-stretch gap-(--spacing-sm) [&>*]:w-full md:w-auto md:shrink-0 md:flex-row md:items-center md:[&>*]:w-auto"
        >
          <slot name="actions" />
        </div>
      </div>
    </component>
  </section>
</template>
