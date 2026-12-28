export type IconAction = 'class' | 'svg' | 'download-svg' | 'download-png'

export const PNG_SIZE = 512

const attribute = (tag: string, name: string) =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? ''

export function standaloneSvg(source: string, { size = 24, color = '' } = {}): string {
  const [tag = ''] = /<svg[^>]*>/.exec(source) ?? []
  const viewBox =
    attribute(tag, 'viewBox') || `0 0 ${attribute(tag, 'width')} ${attribute(tag, 'height')}`
  const kept = tag.replace(/\s(?:width|height|viewBox|xmlns)="[^"]*"/g, '').slice('<svg'.length)
  const root = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${viewBox}"${kept}`
  const svg = source.replace(tag, () => root)
  return color ? svg.replaceAll('currentColor', color) : svg
}

export function hexColor(cssColor: string): string {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const context = canvas.getContext('2d')
  if (!context) return cssColor
  context.fillStyle = cssColor
  context.fillRect(0, 0, 1, 1)
  const [red = 0, green = 0, blue = 0] = context.getImageData(0, 0, 1, 1).data
  return `#${[red, green, blue].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
}

export async function pngFile(svg: string, size: number): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    canvas.getContext('2d')?.drawImage(image, 0, 0, size, size)
    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('no image'))), 'image/png')
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function saveFile(name: string, file: Blob): void {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
