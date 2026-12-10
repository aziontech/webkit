<script setup lang="ts">
  import { inject, onActivated, onBeforeUnmount, onDeactivated, onMounted, watch } from 'vue'

  import type { BreadcrumbItemData } from '../console-layout.vue'
  import { type ConsoleLayoutTrail, ConsoleLayoutTrailsInjectionKey } from '../injection-key'

  defineOptions({
    name: 'ConsoleLayoutBreadcrumb',
    inheritAttrs: false,
    render: () => null
  })

  export interface ConsoleLayoutBreadcrumbProps {
    /** The page's crumbs; without a control crumb the last one is the current page. */
    items?: BreadcrumbItemData[]
  }

  const props = withDefaults(defineProps<ConsoleLayoutBreadcrumbProps>(), {
    items: () => []
  })

  const slots = defineSlots<{
    /** One or more controls that end the trail, each its own crumb, such as a transparent small Select. */
    default?(): unknown
  }>()

  const trails = inject(ConsoleLayoutTrailsInjectionKey, null)

  const trail: ConsoleLayoutTrail = {
    items: () => props.items,
    hasControl: () => Boolean(slots.default),
    control: () => slots.default?.()
  }

  const dev = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV === true

  if (dev) {
    let warned = false
    watch(
      () => (props.items.length === 1 && !slots.default ? props.items[0]?.label : null),
      (label) => {
        if (label == null || warned) return
        warned = true
        console.warn(
          `[azion-ui] <ConsoleLayout.Breadcrumb>: the trail holds one crumb ("${label}"), which only repeats the page title. ` +
            'A first-level page passes no trail; a deeper page lists its parents before the current page ' +
            '(skill azion-ui-navigation, breadcrumbs).'
        )
      },
      { immediate: true }
    )
  }

  let shown = false

  const show = () => {
    if (!trails || shown) return
    shown = true
    trails.add(trail)
  }

  const hide = () => {
    if (!trails || !shown) return
    shown = false
    trails.remove(trail)
  }

  onMounted(show)
  onActivated(show)
  onDeactivated(hide)
  onBeforeUnmount(hide)
</script>
