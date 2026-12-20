export type StatePicture = { id: string; slug: string; theme: string; file: string }
export declare const PICTURE_TOLERANCE: number
export declare function statePictures(
  blocks: { id: string; states: { slug: string }[] }[]
): StatePicture[]
export declare function pictureDrift(
  wanted: StatePicture[],
  existing: string[]
): { missing: string[]; orphans: string[] }
