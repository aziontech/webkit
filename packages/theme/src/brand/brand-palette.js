export const brandPaletteSource = 'Azion Brand Book v3 (2026-03-17)'

export const brandColors = [
  {
    id: 'grey-50',
    label: 'Light grey',
    family: 'neutral',
    hex: '#F4F0F2',
    rgb: [244, 240, 242],
    cmyk: [2, 2, 2, 0],
    pantone: 'Pantone 663 C',
    role: 'Text and functional elements on dark backgrounds; the light page of a print piece.',
    productToken: null
  },
  {
    id: 'grey-100',
    label: 'Warm grey',
    family: 'neutral',
    hex: '#CBC7C8',
    rgb: [203, 199, 200],
    cmyk: [3, 4, 4, 15],
    pantone: 'Pantone 427 C',
    role: 'A light background that softens white; carries black or grey text and orange accents.',
    productToken: null
  },
  {
    id: 'grey-500',
    label: 'Mid grey',
    family: 'neutral',
    hex: '#6F6F6F',
    rgb: [111, 111, 111],
    cmyk: [0, 0, 0, 56],
    pantone: 'Pantone Cool Gray 9 C',
    role: 'A bridge between black and white: dividers, secondary panels, large text only.',
    productToken: null
  },
  {
    id: 'grey-950',
    label: 'Near black',
    family: 'neutral',
    hex: '#121212',
    rgb: [18, 18, 18],
    cmyk: [0, 0, 0, 93],
    pantone: 'Pantone Black 7 C',
    role: 'Text on light backgrounds; a raised panel on the black base.',
    productToken: null
  },
  {
    id: 'black-soft',
    label: 'Black',
    family: 'neutral',
    hex: '#0A0A0C',
    rgb: [10, 10, 12],
    cmyk: [17, 17, 0, 95],
    pantone: 'Pantone Neutral Black C',
    role: 'The main background of slides, social pieces and print.',
    productToken: null
  },
  {
    id: 'orange-500',
    label: 'Azion orange',
    family: 'orange',
    hex: '#F3652B',
    rgb: [243, 101, 43],
    cmyk: [0, 59, 96, 0],
    pantone: 'Pantone 165 C',
    role: 'The one accent: the logo, highlights, graphic details and the main call to action. Never body text.',
    productToken: '--primary'
  },
  {
    id: 'orange-700',
    label: 'Deep orange',
    family: 'orange',
    hex: '#CB4D17',
    rgb: [203, 77, 23],
    cmyk: [0, 62, 97, 20],
    pantone: 'Pantone 7579 C',
    role: 'Print and slides only, where the orange needs more weight; never in the product interface.',
    productToken: null
  },
  {
    id: 'purple-300',
    label: 'Lavender',
    family: 'lavender',
    hex: '#B8B5FF',
    rgb: [184, 181, 255],
    cmyk: [28, 29, 0, 0],
    pantone: 'Pantone 2716 C',
    role: 'A second accent that never outweighs orange; for graphic details on black or dark lavender.',
    productToken: null
  },
  {
    id: 'purple-900',
    label: 'Dark lavender',
    family: 'lavender',
    hex: '#2E2A3E',
    rgb: [46, 42, 62],
    cmyk: [26, 32, 0, 76],
    pantone: 'Pantone 2765 C',
    role: 'The background for lavender elements.',
    productToken: null
  }
]

export const brandCombinations = [
  {
    background: 'black-soft',
    text: [
      { color: 'grey-50', size: 'body' },
      { color: 'grey-100', size: 'body' },
      { color: 'purple-300', size: 'body' }
    ],
    marks: ['orange-500', 'purple-300', 'grey-50'],
    note: 'Any colour of the palette that keeps contrast; orange as a mark or a fill, not as text.'
  },
  {
    background: 'grey-100',
    text: [
      { color: 'black-soft', size: 'body' },
      { color: 'grey-950', size: 'body' }
    ],
    marks: ['orange-500', 'black-soft'],
    note: 'Black or near-black text, with orange accents.'
  },
  {
    background: 'grey-500',
    text: [
      { color: 'grey-50', size: 'large' },
      { color: 'black-soft', size: 'large' }
    ],
    marks: ['orange-500', 'black-soft'],
    note: 'Large text only; use the dark or light logo here, not the orange one.'
  },
  {
    background: 'purple-900',
    text: [
      { color: 'grey-50', size: 'body' },
      { color: 'purple-300', size: 'body' }
    ],
    marks: ['purple-300', 'grey-50'],
    note: 'Lavender and light grey only.'
  },
  {
    background: 'orange-500',
    text: [{ color: 'black-soft', size: 'body' }],
    marks: ['black-soft', 'grey-50'],
    note: 'Neutrals only; the logo is the dark ink.'
  },
  {
    background: 'purple-300',
    text: [{ color: 'black-soft', size: 'body' }],
    marks: ['black-soft', 'grey-50'],
    note: 'Neutrals only.'
  },
  {
    background: 'orange-700',
    text: [
      { color: 'grey-50', size: 'large' },
      { color: 'black-soft', size: 'large' }
    ],
    marks: ['black-soft', 'grey-50'],
    note: 'Neutrals only, and large text only.'
  }
]

export const brandLogoInks = [
  {
    id: 'orange',
    label: 'Orange',
    hex: '#F3652B',
    use: 'The preferred ink, on black, white, dark grey and light grey.',
    avoid: 'Mid greys and any orange background.'
  },
  {
    id: 'dark',
    label: 'Dark',
    hex: '#1E1E1E',
    use: 'On every orange background, and on light or mid greys.',
    avoid: 'Dark greys and black.'
  },
  {
    id: 'light',
    label: 'Light',
    hex: '#F2F2F2',
    use: 'On black, dark greys and mid greys.',
    avoid: 'Light greys and any orange background.'
  }
]

export const brandLogoRules = {
  clearSpace: { unit: 'reduced-mark-height', ratio: 0.5 },
  minimumSize: { screenWidthPx: 45, printWidthMm: 12 }
}
