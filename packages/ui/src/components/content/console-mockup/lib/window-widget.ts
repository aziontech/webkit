import type {
  ConsoleMockupShellFade,
  ConsoleMockupShellVariant
} from '../parts/console-mockup-shell.vue'

export interface WindowWidgetProps {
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

export const WINDOW_WIDGET_DEFAULTS = {
  variant: 'window',
  chrome: true,
  width: 860,
  fade: 'none',
  active: true
} as const satisfies Required<WindowWidgetProps>
