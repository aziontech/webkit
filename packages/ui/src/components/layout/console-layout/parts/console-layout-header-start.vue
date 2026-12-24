<script setup lang="ts">
  import { computed, type FunctionalComponent, h, type VNodeArrayChildren } from 'vue'

  import type { AppLinkTarget } from '../../../../composables/use-app-navigation'
  import { renderedNodes } from '../../../../utils/rendered-content'
  import { safeHref } from '../../../../utils/safe-href'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import Brand from '../../../content/brand/brand.vue'
  import type { BreadcrumbItemData } from '../../../navigation/breadcrumb/breadcrumb.vue'
  import Breadcrumb from '../../../navigation/breadcrumb/breadcrumb.vue'
  import BreadcrumbItem from '../../../navigation/breadcrumb/breadcrumb-item/breadcrumb-item.vue'
  import BreadcrumbList from '../../../navigation/breadcrumb/breadcrumb-list.vue'
  import BreadcrumbSeparator from '../../../navigation/breadcrumb/breadcrumb-separator.vue'
  import { LazyTooltip } from '../../../overlay/tooltip/lib/lazy-tooltip'
  import AppHeaderBrand from '../../app-header/app-header-brand.vue'
  import type { ConsoleLayoutTrail } from '../injection-key'
  import ConsoleLayoutSidebarToggle from './console-layout-sidebar-toggle.vue'

  defineOptions({ name: 'ConsoleLayoutHeaderStart' })

  interface Props {
    /** Whether the layout is compact. */
    compact: boolean
    /** Where the brand mark links. */
    home: string
    /** Accessible name of the brand link. */
    homeLabel: string
    /** Accessible name of the control that opens the navigation drawer. */
    openNavigationLabel: string
    /** The trail the current page registered, if any. */
    trail: ConsoleLayoutTrail | null
    /** The trail from the layout's breadcrumbs prop. */
    breadcrumbs: BreadcrumbItemData[]
    /** Resolves the href of a crumb. */
    hrefOf: (link: AppLinkTarget) => string | undefined
    /** Follows a crumb with the app's router. */
    follow: (event: Event, link: AppLinkTarget) => void
    /** Test id of the layout that owns the header. */
    layoutTestId: string
    /** Whether the header shows the button that shows and hides the sidebar beside the icon bar. */
    sidebarToggle: boolean
    /** Id of the sidebar's body, the region that button controls. */
    sidebarPanelId: string
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    /** The control that opens the navigation drawer was pressed. */
    'open-navigation': [event: MouseEvent]
  }>()

  /** Whether the sidebar beside the icon bar is open. Use with `v-model:sidebar-open`. */
  const sidebarOpen = defineModel<boolean>('sidebarOpen', { default: true })

  defineSlots<{
    /** Content at the start of the header, before the breadcrumbs. */
    'header-leading'(): unknown
    /** A composed trail that replaces the one built from the breadcrumbs prop. */
    breadcrumbs(): unknown
  }>()

  const activeCrumbs = computed(() => (props.trail ? props.trail.items() : props.breadcrumbs))

  const crumbItems = computed(() =>
    activeCrumbs.value.map((crumb) => {
      const href = props.hrefOf(crumb)
      return href ? { label: crumb.label, href } : { label: crumb.label }
    })
  )

  const pageControl = computed(() => Boolean(props.trail?.hasControl()))

  const controlNodes = () => {
    const children = props.trail?.control()
    return renderedNodes((Array.isArray(children) ? children : [children]) as VNodeArrayChildren)
  }

  const PageCrumbControls: FunctionalComponent = () =>
    controlNodes().flatMap((node, index) => [
      ...(index ? [h(BreadcrumbSeparator, { key: `separator-${index}` })] : []),
      h('li', { key: `control-${index}`, class: 'inline-flex min-w-0 items-center' }, [node])
    ])

  const onCrumbNavigate = (event: globalThis.MouseEvent, href: string) => {
    const crumb = activeCrumbs.value.find((entry) => props.hrefOf(entry) === href)
    if (crumb) props.follow(event, crumb)
  }

  const pageCrumbHref = (crumb: BreadcrumbItemData) => safeHref(props.hrefOf(crumb))

  const onPageCrumbClick = (event: globalThis.MouseEvent, crumb: BreadcrumbItemData) => {
    if (pageCrumbHref(crumb)) props.follow(event, crumb)
  }
</script>

<template>
  <div class="flex min-w-0 flex-1 items-center justify-start gap-(--spacing-xs)">
    <template v-if="compact">
      <LazyTooltip
        :content="openNavigationLabel"
        side="bottom"
      >
        <IconButton
          icon="az az-menu"
          :aria-label="openNavigationLabel"
          variant="outline"
          size="medium"
          @click="emit('open-navigation', $event)"
        />
      </LazyTooltip>
      <AppHeaderBrand
        v-if="!pageControl"
        :href="home"
        :aria-label="homeLabel"
        class="@max-xs:hidden px-(--spacing-2xs)"
      >
        <Brand
          variant="default"
          size="small"
        />
      </AppHeaderBrand>
    </template>
    <ConsoleLayoutSidebarToggle
      v-else-if="sidebarToggle"
      v-model:open="sidebarOpen"
      :panel-id="sidebarPanelId"
      :layout-test-id="layoutTestId"
    />
    <slot name="header-leading" />
    <div
      v-if="compact && pageControl"
      :data-testid="`${layoutTestId}__page-control`"
      class="-ms-(--spacing-xs) flex w-fit min-w-0 shrink"
    >
      <Breadcrumb class="ms-0 w-full">
        <BreadcrumbList>
          <PageCrumbControls />
        </BreadcrumbList>
      </Breadcrumb>
    </div>
    <div
      v-else-if="!compact && pageControl"
      class="-ms-(--spacing-xs) flex w-fit min-w-0 shrink"
    >
      <Breadcrumb class="ms-0 w-full">
        <BreadcrumbList>
          <template
            v-for="(crumb, index) in activeCrumbs"
            :key="`${crumb.label}-${index}`"
          >
            <li class="inline-flex items-center">
              <BreadcrumbItem
                v-if="pageCrumbHref(crumb)"
                :label="crumb.label"
                :href="pageCrumbHref(crumb) ?? undefined"
                @click="(event) => onPageCrumbClick(event, crumb)"
              />
              <span
                v-else
                class="inline-flex min-h-6 min-w-0 items-center px-(--spacing-xs) py-(--spacing-2xs) text-label-md text-(--text-muted)"
                >{{ crumb.label }}</span
              >
            </li>
            <BreadcrumbSeparator />
          </template>
          <PageCrumbControls />
        </BreadcrumbList>
      </Breadcrumb>
    </div>
    <div
      v-else-if="!trail && $slots['breadcrumbs']"
      :data-compact="compact || null"
      class="-ms-(--spacing-xs) flex min-w-0 flex-1 *:ms-0 data-compact:@max-md:hidden"
    >
      <slot name="breadcrumbs" />
    </div>
    <div
      v-else-if="crumbItems.length"
      :data-compact="compact || null"
      :data-testid="`${layoutTestId}__breadcrumbs`"
      class="-ms-(--spacing-xs) flex min-w-0 flex-1 data-compact:@max-md:hidden"
    >
      <Breadcrumb
        :items="crumbItems"
        class="ms-0 w-full"
        @navigate="onCrumbNavigate"
      />
    </div>
  </div>
</template>
