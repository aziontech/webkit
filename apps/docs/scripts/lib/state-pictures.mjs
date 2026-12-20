import { blockStatePicture } from '../../src/lib/block-thumbnails.ts'

export const PICTURE_TOLERANCE = 40

const PICTURE_THEMES = ['light', 'dark']

export function statePictures(blocks) {
  return blocks.flatMap((block) =>
    block.states.slice(1).flatMap((state) =>
      PICTURE_THEMES.map((theme) => ({
        id: block.id,
        slug: state.slug,
        theme,
        file: blockStatePicture(block.id, state.slug, theme)
      }))
    )
  )
}

export function pictureDrift(wanted, existing) {
  const files = new Set(wanted.map((picture) => picture.file))
  const held = new Set(existing)
  return {
    missing: [...files].filter((file) => !held.has(file)),
    orphans: existing.filter((file) => !files.has(file))
  }
}
