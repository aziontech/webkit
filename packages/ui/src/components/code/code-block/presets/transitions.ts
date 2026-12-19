import { duration } from '@aziontech/theme/animations'

const LINE_DURATION = duration['moderate-02']
const SWAP_MAX_STEPS = 12

export type CodeBlockSlideDirection = 'left' | 'right' | null

/** Which per-line stagger is running: the marketing entrance, a tab swap, or none. */
export type CodeBlockLineMotionMode = 'enter' | 'swap' | null

export const getCodeBlockLineDelayStyle = (lineIndex: number): { transitionDelay: string } => ({
  transitionDelay: `calc(${LINE_DURATION} * ${lineIndex} / 6)`
})

export const getCodeBlockLineSwapDelayStyle = (lineIndex: number): { transitionDelay: string } => ({
  transitionDelay: `calc(${LINE_DURATION} * ${Math.min(lineIndex, SWAP_MAX_STEPS)} / 10)`
})
