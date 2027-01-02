export declare const PIXEL_TOLERANCE: number
export declare function thumbnailArgs(
  argv: string[],
  ids: string[]
): { ids: string[]; force: boolean }
export declare function samePixels(
  before: ArrayLike<number> | null,
  after: ArrayLike<number> | null,
  tolerance?: number
): boolean
