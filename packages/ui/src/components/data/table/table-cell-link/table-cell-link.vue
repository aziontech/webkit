<script setup lang="ts">
  import { type Component, computed, getCurrentInstance, ref, useAttrs } from 'vue'

  import { useScrollEdges } from '../../../../composables/use-scroll-edges'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { safeHref } from '../../../../utils/safe-href'
  import CopyButton from '../../../action/copy-button/copy-button.vue'
  import OverflowCount, {
    type OverflowCountItem,
    type OverflowCountNoun
  } from '../../../content/overflow-count/overflow-count.vue'
  import { LazyTooltip } from '../../../overlay/tooltip/lib/lazy-tooltip'

  defineOptions({
    name: 'TableCellLink',
    inheritAttrs: false
  })

  export interface TableCellLinkProps {
    /** The resource name shown in the cell. */
    label?: string
    /**
     * An absolute address outside the app (`https:`, `http:`, `mailto:`, `tel:`); opens in a new tab
     * with the external mark. A relative address is treated as an in-app link. Any other scheme
     * (`javascript:`, `data:`) or a protocol-relative `//host` renders the label as plain text.
     */
    href?: string
    /** An in-app route; rendered with the app's `RouterLink` when one is registered, otherwise as a plain link. A string route with an unsafe scheme renders the label as plain text. */
    to?: string | Record<string, unknown>
    /** Where an in-app link leads (`Workloads`), for the tooltip `Open <label> in <destination>`. */
    destination?: string
    /** Glyph class drawn before the name, muted (the provider or resource type: `az az-git-branch`, `az az-workloads`). */
    icon?: string
    /** Adds a copy button right after the name and its count. In a fact (`<dd>`) the name then keeps one line and scrolls sideways when it does not fit. */
    copyable?: boolean
    /** Text the copy button copies; defaults to `label`. */
    copyValue?: string
    /** More values of the same type, shown as a `+N` chip after the name. */
    more?: OverflowCountItem[]
    /** What the `more` values are (`{ one: 'domain', other: 'domains' }`), the same name as CellTags. */
    noun?: OverflowCountNoun
    /** Muted second line under the name (the requester, the region), outside the link. */
    description?: string
    /** Lets the name wrap onto two lines, breaking a long address anywhere, instead of truncating to one. */
    wrapLines?: boolean
    /** With no `href` or `to`, renders the name as a button that emits `click`, for a name that opens a drawer, an editor or a picker instead of an address; it reads the same as a link. */
    clickable?: boolean
    /** The name is the item you are on (the current account, the open folder): sets `aria-current` on it. */
    active?: boolean
  }

  const props = withDefaults(defineProps<TableCellLinkProps>(), {
    label: '',
    href: '',
    to: undefined,
    destination: '',
    icon: '',
    copyable: false,
    copyValue: '',
    more: () => [],
    noun: undefined,
    description: '',
    wrapLines: false,
    clickable: false,
    active: false
  })

  const emit = defineEmits<{
    click: [event: MouseEvent]
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ tableCellLink: en.tableCellLink, common: en.common })
  const instance = getCurrentInstance()
  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'table-cell-link'
  )

  const routerLink = (): Component | undefined =>
    instance?.appContext.components['RouterLink'] as Component | undefined

  const safeTo = computed<string | Record<string, unknown> | undefined>(() =>
    typeof props.to === 'string' ? (safeHref(props.to) ?? undefined) : props.to
  )
  const href = computed<string>(() => (props.href ? (safeHref(props.href) ?? '') : ''))
  const blocked = computed<boolean>(
    () => Boolean(props.href && !href.value) || Boolean(props.to && !safeTo.value)
  )
  const isLink = computed<boolean>(
    () => !blocked.value && Boolean(href.value || safeTo.value || props.clickable)
  )
  const external = computed<boolean>(() => isLink.value && /^[a-z][a-z\d+.-]*:/i.test(href.value))
  const tag = computed<string | Component>(() => {
    if (!isLink.value) return 'span'
    if (href.value) return 'a'
    if (!safeTo.value) return 'button'
    return routerLink() ?? 'a'
  })
  const linkAttrs = computed<Record<string, unknown>>(() => {
    if (!isLink.value) return {}
    if (external.value) return { href: href.value, target: '_blank', rel: 'noopener noreferrer' }
    if (href.value) return { href: href.value }
    if (!safeTo.value) return { type: 'button' }
    if (typeof tag.value !== 'string') return { to: safeTo.value }
    return { href: typeof safeTo.value === 'string' ? safeTo.value : undefined }
  })
  const tooltip = computed<string>(() => {
    if (!isLink.value) return ''
    if (external.value) return t('tableCellLink.openInNewTab', { label: props.label })
    return props.destination
      ? t('tableCellLink.openIn', { label: props.label, destination: props.destination })
      : t('tableCellLink.open', { label: props.label })
  })

  const onClick = (event: MouseEvent) => {
    event.stopPropagation()
    emit('click', event)
  }

  const textEl = ref<HTMLElement | null>(null)
  const { start, end, measure } = useScrollEdges(() =>
    props.copyable && textEl.value?.closest('dd') ? textEl.value : null
  )
  const scrolls = computed<boolean>(() => start.value > 0 || end.value > 0)

  const TEXT_CLASS =
    'flex min-w-0 shrink flex-col items-start ' +
    'data-[copyable]:in-[dd]:-m-(--spacing-2xs) data-[copyable]:in-[dd]:p-(--spacing-2xs) ' +
    'pointer-coarse:data-[copyable]:in-[dd]:-my-(--spacing-sm) pointer-coarse:data-[copyable]:in-[dd]:py-(--spacing-sm) ' +
    'data-[copyable]:in-[dd]:overflow-x-auto data-[copyable]:in-[dd]:overflow-y-hidden data-[copyable]:in-[dd]:overscroll-x-contain ' +
    'data-[copyable]:in-[dd]:[scrollbar-width:none] data-[copyable]:in-[dd]:[&::-webkit-scrollbar]:hidden'

  const FADE_CLASS =
    'focus-ring-inset [--table-cell-link-fade-start:0%] [--table-cell-link-fade-end:0%] ' +
    'data-[overflow-start]:[--table-cell-link-fade-start:var(--spacing-lg)] data-[overflow-end]:[--table-cell-link-fade-end:var(--spacing-lg)] ' +
    'not-focus-visible:not-has-focus-visible:mask-[linear-gradient(to_right,transparent,black_var(--table-cell-link-fade-start),black_calc(100%-var(--table-cell-link-fade-end)),transparent)] ' +
    'rtl:not-focus-visible:not-has-focus-visible:mask-[linear-gradient(to_left,transparent,black_var(--table-cell-link-fade-start),black_calc(100%-var(--table-cell-link-fade-end)),transparent)]'

  const LINK_CLASS =
    'group/link relative inline-flex min-w-0 items-center gap-(--spacing-2xs) rounded-(--shape-button) text-start text-body-sm text-(--text-default) no-underline outline-none ' +
    'data-[link]:cursor-pointer ' +
    'focus-ring focus-visible:ring-offset-1 focus-visible:ring-offset-(--bg-canvas) ' +
    'not-data-[copyable]:in-[dd]:block'

  const LABEL_CLASS =
    'truncate underline-offset-2 data-[link]:group-hover/link:underline ' +
    'data-[wrap]:line-clamp-2 data-[wrap]:whitespace-normal data-[wrap]:break-words ' +
    'data-[copyable]:in-[dd]:overflow-visible data-[copyable]:in-[dd]:whitespace-nowrap ' +
    'not-data-[copyable]:in-[dd]:inline! not-data-[copyable]:in-[dd]:whitespace-normal not-data-[copyable]:in-[dd]:wrap-anywhere'
</script>

<template>
  <div
    data-slot="table-cell-link"
    v-bind="$attrs"
    :data-testid="testId"
    :data-copyable="copyable || null"
    class="flex max-w-full min-w-0 items-center gap-(--spacing-xs) not-data-[copyable]:in-[dd]:items-start"
  >
    <i
      v-if="icon"
      :class="icon"
      :data-testid="`${testId}__icon`"
      class="shrink-0 text-body-lg leading-none text-(--text-muted) in-[dd]:flex in-[dd]:h-(--size-5) in-[dd]:items-center"
      aria-hidden="true"
    />
    <div
      ref="textEl"
      :dir="copyable ? 'ltr' : undefined"
      :data-testid="`${testId}__text`"
      :data-copyable="copyable || null"
      :data-overflow-start="start > 0 || null"
      :data-overflow-end="end > 0 || null"
      :role="scrolls && !isLink ? 'group' : undefined"
      :tabindex="scrolls && !isLink ? 0 : undefined"
      :aria-label="scrolls && !isLink ? label : undefined"
      :class="[TEXT_CLASS, scrolls && FADE_CLASS]"
      @scroll.passive="measure"
    >
      <LazyTooltip
        :content="tooltip"
        :disabled="!isLink"
        :data-copyable="copyable || null"
        class="min-w-0 max-w-full shrink! data-[copyable]:in-[dd]:max-w-none data-[copyable]:in-[dd]:shrink-0!"
      >
        <component
          :is="tag"
          v-bind="linkAttrs"
          :data-link="isLink || null"
          :data-copyable="copyable || null"
          :aria-current="active ? 'true' : undefined"
          :data-testid="`${testId}__link`"
          :class="LINK_CLASS"
          @click="onClick"
        >
          <span
            dir="auto"
            :data-link="isLink || null"
            :data-copyable="copyable || null"
            :data-wrap="wrapLines || null"
            :class="LABEL_CLASS"
            >{{ label }}</span
          >
          <span
            v-if="external"
            class="sr-only"
            >{{ ` ${t('common.newTab')}` }}</span
          >
          <i
            v-if="external"
            class="az az-external-link shrink-0 text-body-xs leading-none in-[dd]:ms-(--spacing-2xs) in-[dd]:inline-block in-[dd]:align-middle"
            aria-hidden="true"
          />
          <span
            v-if="isLink"
            aria-hidden="true"
            data-slot="touch-target"
            :data-copyable="copyable || null"
            class="data-[copyable]:in-[dd]:inset-x-0! absolute inset-[min(0rem,calc(50%-12px))] pointer-coarse:inset-[min(0rem,calc(50%-22px))]"
          />
        </component>
      </LazyTooltip>
      <span
        v-if="description"
        dir="auto"
        :data-testid="`${testId}__description`"
        class="max-w-full truncate text-body-xs text-(--text-muted)"
        >{{ description }}</span
      >
    </div>
    <OverflowCount
      v-if="more.length > 0"
      :items="more"
      :noun="noun"
      :data-testid="`${testId}__more`"
    />
    <CopyButton
      v-if="copyable && (copyValue || label)"
      variant="outline"
      :value="copyValue || label"
      :aria-label="t('tableCellLink.copy', { label })"
      :data-testid="`${testId}__copy`"
      class="shrink-0"
      size="small"
    />
  </div>
</template>
