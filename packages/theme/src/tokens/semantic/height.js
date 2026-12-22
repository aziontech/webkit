export const height = {
  'height-control-sm': 'calc(var(--spacing) * 7)',
  'height-control-md': 'calc(var(--spacing) * 8)',
  'height-control-lg': 'calc(var(--spacing) * 10)',

  'height-row-sm': 'calc(var(--spacing) * 6)',
  'height-row-md': 'calc(var(--spacing) * 8)',
  'height-row-lg': 'calc(var(--spacing) * 10)',
  'height-row-xl': 'calc(var(--spacing) * 14)',

  'height-cell-sm': 'calc(var(--spacing) * 9)',
  'height-cell-md': 'calc(var(--spacing) * 12)',

  'height-bar-sm': 'calc(var(--spacing) * 10)',
  'height-bar-md': 'calc(var(--spacing) * 12)',
  'height-bar-lg': 'calc(var(--spacing) * 14)',
  'height-bar-xl': 'calc(var(--spacing) * 18)',

  'height-touch': 'calc(var(--spacing) * 11)'
}

export const heightOnTouch = {
  'height-row-sm': 'var(--height-touch)',
  'height-row-md': 'var(--height-touch)',
  'height-row-lg': 'var(--height-touch)',
  'height-cell-sm': 'var(--height-touch)',
  'height-bar-sm': 'calc(var(--spacing) * 12)'
}

const bar = (size, content) => ({
  'min-height': `var(--height-bar-${size})`,
  'padding-block': `calc((var(--height-bar-${size}) - var(--bar-content, var(--height-control-${content})) - var(--border-width-default)) / 2)`
})

export const heightUtilities = {
  'bar-sm': bar('sm', 'sm'),
  'bar-md': bar('md', 'md'),
  'bar-lg': bar('lg', 'lg'),
  'bar-xl': bar('xl', 'lg')
}

export default { height, heightOnTouch, heightUtilities }
