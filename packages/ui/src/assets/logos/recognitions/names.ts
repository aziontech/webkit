export const RECOGNITION_NAMES = {
  forrester: 'Forrester',
  'frost-and-sullivan': 'Frost & Sullivan',
  g2: 'G2',
  'g2-high-performer': 'G2 High Performer',
  'g2-leader': 'G2 Leader',
  gartner: 'Gartner',
  gigaom: 'GigaOm'
} satisfies Record<string, string>

/** A recognition name: an analyst firm, a review site or one of its badges. */
export type RecognitionName = keyof typeof RECOGNITION_NAMES

export const isRecognitionName = (name: string): name is RecognitionName =>
  Object.hasOwn(RECOGNITION_NAMES, name)
