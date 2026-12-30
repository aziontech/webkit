import { curve, duration } from '../primitives/animations/animate.js'
import { fontFamily } from '../primitives/typography/font-family.js'
import { fontSize } from '../primitives/typography/font-size.js'
import { fontWeight } from '../primitives/typography/font-weight.js'
import { leading } from '../primitives/typography/leading.js'
import { tracking } from '../primitives/typography/tracking.js'

const textTracking = {
  xs: '0.025em',
  sm: '0.015em',
  base: '0.01em',
  lg: '0.005em',
  '5xl': '-0.015em',
  '6xl': '-0.02em'
}

const bigNumberFit =
  '(100cqi - var(--text-big-number-inset, calc(0rem))) / (var(--text-big-number-characters, 1) * 0.65)'

export const typography = {
  'text-big-number-md': {
    whiteSpace: 'nowrap',
    fontSize: { _: fontSize.xl, sm: fontSize['2xl'], md: fontSize['4xl'] },
    fontSizeFit: bigNumberFit,
    lineHeight: leading.tight,
    fontWeight: fontWeight.normal,
    fontFamily: fontFamily.display
  },
  'text-big-number-sm': {
    whiteSpace: 'nowrap',
    fontSize: { _: fontSize.base, sm: fontSize.xl },
    fontSizeFit: bigNumberFit,
    lineHeight: leading.tight,
    fontWeight: fontWeight.normal,
    fontFamily: fontFamily.display
  },
  'text-big-number-lg': {
    whiteSpace: 'nowrap',
    fontSize: { _: fontSize['2xl'], sm: fontSize['4xl'], md: fontSize['6xl'] },
    fontSizeFit: bigNumberFit,
    lineHeight: leading.tight,
    fontWeight: fontWeight.normal,
    fontFamily: fontFamily.display
  },
  'text-big-number-unit': {
    lineHeight: leading.none,
    fontWeight: fontWeight.normal,
    fontFamily: fontFamily.sans
  },
  'text-amount-lg': {
    textWrapStyle: 'balance',
    fontSize: { _: fontSize['3xl'], sm: fontSize['5xl'], md: fontSize['6xl'] },
    lineHeight: leading.tight,
    fontWeight: fontWeight.normal,
    letterSpacing: '-0.08em'
  },
  'text-amount-md': {
    textWrapStyle: 'balance',
    fontSize: { _: fontSize.xl, md: fontSize['2xl'] },
    lineHeight: leading.tight,
    fontWeight: fontWeight.normal,
    letterSpacing: '-0.08em'
  },
  'text-amount-sm': {
    fontSize: fontSize.base,
    lineHeight: leading.normal,
    fontWeight: fontWeight.normal,
    letterSpacing: '-0.08em'
  },
  'text-heading-3xl': {
    textWrapStyle: 'balance',
    fontSize: { _: fontSize['3xl'], sm: fontSize['5xl'], md: fontSize['6xl'] },
    lineHeight: leading.tight,
    fontWeight: fontWeight.normal,
    letterSpacing: { _: '0', sm: textTracking['5xl'], md: textTracking['6xl'] },
    wordSpacing: { _: '0.06em', md: '0' }
  },
  'text-heading-2xl': {
    textWrapStyle: 'balance',
    fontSize: { _: fontSize['3xl'], sm: fontSize['4xl'], md: fontSize['5xl'] },
    lineHeight: leading.none,
    fontWeight: fontWeight.normal,
    letterSpacing: { _: '0', md: textTracking['5xl'] },
    wordSpacing: { _: '0.06em', md: '0' }
  },
  'text-heading-xl': {
    textWrapStyle: 'balance',
    fontSize: { _: fontSize.xl, sm: fontSize['3xl'], md: fontSize['4xl'] },
    lineHeight: leading.tight,
    fontWeight: fontWeight.normal,
    letterSpacing: tracking.normal
  },
  'text-heading-lg': {
    textWrapStyle: 'balance',
    fontSize: { _: fontSize.lg, md: fontSize['3xl'] },
    lineHeight: leading.tight,
    fontWeight: fontWeight.normal,
    letterSpacing: { _: textTracking.lg, md: '0' }
  },
  'text-heading-md': {
    textWrapStyle: 'balance',
    fontSize: { _: fontSize.base, sm: fontSize.xl, md: fontSize['2xl'] },
    lineHeight: leading.tight,
    fontWeight: fontWeight.normal,
    letterSpacing: { _: textTracking.base, sm: '0' }
  },
  'text-heading-sm': {
    textWrapStyle: 'balance',
    fontSize: { _: fontSize.sm, sm: fontSize.base, md: fontSize.lg },
    lineHeight: leading.snug,
    fontWeight: fontWeight.normal,
    letterSpacing: { _: textTracking.sm, sm: textTracking.base, md: textTracking.lg }
  },
  'text-heading-xs': {
    textWrapStyle: 'balance',
    fontSize: fontSize.base,
    lineHeight: leading.snug,
    fontWeight: fontWeight.normal,
    letterSpacing: textTracking.base
  },
  'text-heading-2xs': {
    textWrapStyle: 'balance',
    fontSize: fontSize.sm,
    lineHeight: leading.snug,
    fontWeight: fontWeight.normal,
    letterSpacing: textTracking.sm
  },
  'text-title-lg': {
    textWrapStyle: 'balance',
    fontSize: { _: fontSize.sm, sm: fontSize.base, md: fontSize.lg },
    lineHeight: leading.snug,
    fontWeight: fontWeight.medium,
    letterSpacing: { _: textTracking.sm, sm: textTracking.base, md: textTracking.lg }
  },
  'text-title-md': {
    textWrapStyle: 'balance',
    fontSize: fontSize.base,
    lineHeight: leading.snug,
    fontWeight: fontWeight.medium,
    letterSpacing: textTracking.base
  },
  'text-title-sm': {
    textWrapStyle: 'balance',
    fontSize: fontSize.sm,
    lineHeight: leading.snug,
    fontWeight: fontWeight.medium,
    letterSpacing: textTracking.sm
  },
  'text-title-nested': {
    textWrapStyle: 'balance',
    fontSize: fontSize.sm,
    lineHeight: leading.snug,
    fontWeight: fontWeight.semibold,
    letterSpacing: textTracking.sm
  },
  'text-label-lg': {
    fontSize: fontSize.base,
    lineHeight: leading.normal,
    fontWeight: fontWeight.normal,
    letterSpacing: textTracking.base
  },
  'text-label-md': {
    fontSize: fontSize.sm,
    lineHeight: leading.normal,
    fontWeight: fontWeight.normal,
    letterSpacing: textTracking.sm
  },
  'text-label-sm': {
    fontSize: fontSize.xs,
    lineHeight: leading.normal,
    fontWeight: fontWeight.normal,
    letterSpacing: textTracking.xs
  },
  'text-field': {
    fontSize: fontSize.xs,
    lineHeight: leading.normal,
    fontWeight: fontWeight.normal,
    letterSpacing: textTracking.xs
  },
  'text-field-code': {
    fontFamily: fontFamily.code,
    fontSize: fontSize.xs,
    lineHeight: leading.none,
    fontWeight: fontWeight.normal,
    letterSpacing: tracking.wide
  },
  'text-label-code-sm': {
    fontFamily: fontFamily.code,
    fontSize: fontSize.xs,
    lineHeight: leading.none,
    fontWeight: fontWeight.normal,
    letterSpacing: tracking.wide
  },
  'text-body-code-sm': {
    textWrapStyle: 'pretty',
    fontFamily: fontFamily.code,
    fontSize: fontSize.xs,
    lineHeight: leading.relaxed,
    fontWeight: fontWeight.normal,
    letterSpacing: tracking.wide
  },
  'text-body-code-lg': {
    textWrapStyle: 'pretty',
    fontFamily: fontFamily.code,
    fontSize: fontSize.base,
    lineHeight: leading.normal,
    fontWeight: fontWeight.normal,
    letterSpacing: tracking.wide
  },
  'text-label-code-md': {
    fontFamily: fontFamily.code,
    fontSize: fontSize.sm,
    lineHeight: leading.none,
    fontWeight: fontWeight.normal,
    letterSpacing: tracking.wide
  },
  'text-label-code-lg': {
    fontFamily: fontFamily.code,
    fontSize: fontSize.base,
    lineHeight: leading.none,
    fontWeight: fontWeight.normal,
    letterSpacing: tracking.wide
  },
  'text-heading-code-md': {
    fontFamily: fontFamily.display,
    fontSize: fontSize['2xl'],
    lineHeight: leading.snug,
    fontWeight: fontWeight.normal,
    letterSpacing: tracking.normal,
    fontVariantNumeric: 'tabular-nums'
  },
  'text-body-lg': {
    textWrapStyle: 'pretty',
    fontSize: { _: fontSize.base, md: fontSize.lg },
    fontWeight: fontWeight.normal,
    lineHeight: leading.snug,
    letterSpacing: { _: textTracking.base, md: textTracking.lg }
  },
  'text-body-md': {
    textWrapStyle: 'pretty',
    fontSize: fontSize.base,
    fontWeight: fontWeight.normal,
    lineHeight: leading.snug,
    letterSpacing: textTracking.base
  },
  'text-body-prose-md': {
    fontSize: fontSize.base,
    fontWeight: fontWeight.normal,
    lineHeight: leading.relaxed,
    letterSpacing: textTracking.base
  },
  'text-body-sm': {
    textWrapStyle: 'pretty',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.normal,
    lineHeight: leading.snug,
    letterSpacing: textTracking.sm
  },
  'text-body-xs': {
    textWrapStyle: 'pretty',
    fontSize: fontSize.xs,
    fontWeight: fontWeight.normal,
    lineHeight: leading.snug,
    letterSpacing: textTracking.xs
  },
  'text-body-2xs': {
    textWrapStyle: 'pretty',
    fontSize: fontSize.xs,
    fontWeight: fontWeight.normal,
    lineHeight: leading.normal,
    letterSpacing: textTracking.xs
  },
  'text-tag-sm': {
    fontSize: fontSize.xs,
    lineHeight: leading.tight,
    fontWeight: fontWeight.normal,
    letterSpacing: textTracking.xs
  },
  'text-tag-md': {
    fontSize: fontSize.xs,
    lineHeight: leading.tight,
    fontWeight: fontWeight.normal,
    letterSpacing: textTracking.xs
  },
  'text-overline-md': {
    fontFamily: fontFamily.display,
    fontSize: { _: fontSize.xs, sm: fontSize.sm },
    lineHeight: leading.snug,
    letterSpacing: tracking.widest,
    textTransform: 'uppercase'
  },
  'text-overline-sm': {
    fontFamily: fontFamily.display,
    fontSize: fontSize.xs,
    lineHeight: leading.snug,
    letterSpacing: tracking.widest,
    textTransform: 'uppercase'
  },
  'text-overline-xs': {
    fontFamily: fontFamily.display,
    fontSize: fontSize.xs,
    lineHeight: leading.snug,
    letterSpacing: tracking.widest,
    textTransform: 'uppercase'
  },
  'text-button-lg': {
    fontFamily: fontFamily.sans,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.normal,
    lineHeight: leading.tight,
    letterSpacing: textTracking.sm
  },
  'text-button-md': {
    fontFamily: fontFamily.sans,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.normal,
    lineHeight: leading.tight,
    letterSpacing: textTracking.xs
  },
  'text-link': {
    fontSize: 'inherit',
    lineHeight: 'inherit',
    color: 'var(--text-link)',
    textDecorationLine: 'underline',
    textDecorationColor: 'color-mix(in srgb, currentColor 40%, transparent)',
    textUnderlineOffset: '0.15em',
    borderRadius: 'var(--shape-control)',
    transition: `all ${duration['fast-02']} ${curve['productive-entrance']}`,
    states: {
      hover: {
        color: 'var(--text-link-hover)',
        textDecorationColor: 'currentColor',
        textDecorationThickness: '2px'
      },
      'focus-visible': {
        outline: '2px solid var(--ring-color)',
        outlineOffset: '2px'
      }
    }
  }
}

export default { typography }

export const typographyOnTouch = {
  'text-field': {
    fontSize: fontSize.base,
    letterSpacing: textTracking.base
  },
  'text-field-code': {
    fontSize: fontSize.base
  }
}
