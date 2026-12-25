export const keyframes = {
  fadeIn: {
    '0%': 'opacity: 0',
    '100%': 'opacity: 1'
  },
  fadeOut: {
    '0%': 'opacity: 1',
    '100%': 'opacity: 0'
  },
  blink: {
    '0%, 100%': 'opacity: 1',
    '50%': 'opacity: 0'
  },
  shimmer: {
    '0%': 'background-position: 200% 0',
    '100%': 'background-position: -200% 0'
  },
  pageEnter: {
    '0%': 'opacity: 0; translate: calc(var(--page-enter-distance, var(--layout-boundary-inline)) * -1) 0',
    '100%': 'opacity: 1; translate: 0 0'
  },
  contentEnter: {
    '0%': 'opacity: 0; translate: 0 var(--spacing-xs)',
    '100%': 'opacity: 1; translate: 0 0'
  },
  contentExit: {
    '0%': 'opacity: 1; translate: 0 0',
    '100%': 'opacity: 0; translate: 0 var(--spacing-xs)'
  },
  contentEnterFromEnd: {
    '0%': 'opacity: 0; translate: calc(var(--spacing-md) * var(--direction-sign, 1)) 0',
    '100%': 'opacity: 1; translate: 0 0'
  },
  contentEnterFromStart: {
    '0%': 'opacity: 0; translate: calc(var(--spacing-md) * var(--direction-sign, 1) * -1) 0',
    '100%': 'opacity: 1; translate: 0 0'
  },
  popupScaleIn: {
    '0%': 'opacity: 0; transform: scale(0.9)',
    '100%': 'opacity: 1; transform: scale(1)'
  },
  popupScaleOut: {
    '0%': 'opacity: 1; transform: scale(1)',
    '100%': 'opacity: 0; transform: scale(0.9)'
  },
  slideInStart: {
    '0%': 'transform: translateX(calc(-100% * var(--direction-sign, 1)))',
    '100%': 'transform: translateX(0)'
  },
  slideOutStart: {
    '0%': 'transform: translateX(0)',
    '100%': 'transform: translateX(calc(-100% * var(--direction-sign, 1)))'
  },
  slideInEnd: {
    '0%': 'transform: translateX(calc(100% * var(--direction-sign, 1)))',
    '100%': 'transform: translateX(0)'
  },
  slideOutEnd: {
    '0%': 'transform: translateX(0)',
    '100%': 'transform: translateX(calc(100% * var(--direction-sign, 1)))'
  },
  progressIndeterminate: {
    '0%': 'inset-inline-start: -35%; inset-inline-end: 100%',
    '60%': 'inset-inline-start: 100%; inset-inline-end: -90%',
    '100%': 'inset-inline-start: 100%; inset-inline-end: -90%'
  },
  progressIndeterminateShort: {
    '0%': 'inset-inline-start: -200%; inset-inline-end: 100%',
    '60%': 'inset-inline-start: 107%; inset-inline-end: -8%',
    '100%': 'inset-inline-start: 107%; inset-inline-end: -8%'
  },
  autoplayProgress: {
    '0%': 'scale: 0 1',
    '100%': 'scale: 1 1'
  },
  ringPulse: {
    '0%': 'box-shadow: 0 0 0 0 color-mix(in srgb, var(--primary) 45%, transparent)',
    '70%, 100%': 'box-shadow: 0 0 0 6px color-mix(in srgb, var(--primary) 0%, transparent)'
  },
  flowDash: {
    '0%': 'stroke-dashoffset: 24',
    '100%': 'stroke-dashoffset: 0'
  },
  textureWaveA: {
    to: 'transform: translate3d(calc(-0.25 * var(--texture-wave-shift)), 0, 0)'
  },
  textureWaveB: {
    to: 'transform: translate3d(calc(0.17 * var(--texture-wave-shift)), 0, 0)'
  },
  brandMarquee: {
    '0%': 'transform: translateX(0)',
    '100%': 'transform: translateX(-50%)'
  }
}

export const animateExtras = {
  'animate-popup-scale-in': { 'transform-origin': 'var(--popup-origin, center)' },
  'animate-popup-scale-out': { 'transform-origin': 'var(--popup-origin, center)' }
}
