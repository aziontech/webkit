import { defineComponent, h, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const INLINE_CLASS = 'inline-block max-w-full align-baseline contain-paint'
const DISPLAY_CLASS =
  'block w-full overflow-x-auto overflow-y-hidden py-(--spacing-2xs) text-center ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring-color)'
const SOURCE_CLASS = 'whitespace-pre-wrap text-(--text-muted)'

export default defineComponent({
  name: 'MathFormula',
  props: {
    tex: { type: String, required: true },
    display: { type: Boolean, default: false }
  },
  setup(props) {
    const formulaEl = ref<HTMLElement | null>(null)
    const drawn = ref<boolean>(false)
    let alive = true

    async function draw(): Promise<void> {
      const { renderMath } = await import('./katex-renderer')
      if (!alive) return
      drawn.value = true
      await nextTick()
      if (alive && formulaEl.value) renderMath(props.tex, formulaEl.value, props.display)
    }

    onMounted(() => void draw())
    watch(
      () => [props.tex, props.display],
      () => void draw()
    )
    onBeforeUnmount(() => {
      alive = false
    })

    return () =>
      h(
        props.display ? 'div' : 'span',
        {
          ref: formulaEl,
          dir: 'ltr',
          'data-slot': 'math',
          'data-display': props.display || undefined,
          'data-drawn': drawn.value || undefined,
          tabindex: props.display ? 0 : undefined,
          class: props.display ? DISPLAY_CLASS : INLINE_CLASS
        },
        drawn.value ? [] : [h('span', { class: SOURCE_CLASS }, props.tex)]
      )
  }
})
