const focusRing = [
  'focus-visible:outline-none',
  'focus-visible:ring-2',
  'focus-visible:ring-(--ring-color)'
]

export const interactionUtilities = {
  'focus-ring': {
    apply: focusRing,
    purpose: 'The keyboard focus ring: 2px in --ring-color on :focus-visible, outline off.'
  },
  'focus-ring-offset': {
    apply: [...focusRing, 'focus-visible:ring-offset-2', 'focus-visible:ring-offset-(--bg-canvas)'],
    purpose: 'The focus ring 2px clear of the control, the gap filled with --bg-canvas.'
  },
  'focus-ring-inset': {
    apply: [...focusRing, 'focus-visible:ring-inset'],
    purpose: 'The focus ring drawn inside the edge, for rows and cells a container would clip.'
  },
  'popup-enter': {
    apply: ['animate-popup-scale-in', 'motion-reduce:animate-none'],
    purpose: 'The open motion of a popup panel (enter-active-class), off under reduced motion.'
  },
  'popup-leave': {
    apply: ['animate-popup-scale-out', 'motion-reduce:animate-none'],
    purpose: 'The close motion of a popup panel (leave-active-class), off under reduced motion.'
  }
}

export default { interactionUtilities }
