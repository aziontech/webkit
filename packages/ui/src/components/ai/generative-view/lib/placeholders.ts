export interface GenerativeViewPlaceholder {
  width: string
  height: string
}

const FULL = '100%'

const sizes: Readonly<Record<string, GenerativeViewPlaceholder>> = {
  Accordion: { width: FULL, height: '6rem' },
  AccordionItem: { width: FULL, height: '3rem' },
  AccordionTrigger: { width: FULL, height: '2.5rem' },
  AccordionContent: { width: FULL, height: '3rem' },
  Alert: { width: FULL, height: '2.25rem' },
  AudioPlayer: { width: FULL, height: '5rem' },
  Badge: { width: '3rem', height: '1.25rem' },
  BarList: { width: FULL, height: '10rem' },
  Button: { width: '8rem', height: '2.5rem' },
  Card: { width: FULL, height: '8rem' },
  Chart: { width: FULL, height: '15rem' },
  CodeBlock: { width: FULL, height: '7rem' },
  DonutChart: { width: '12rem', height: '12rem' },
  EmptyState: { width: FULL, height: '8rem' },
  FilePreview: { width: FULL, height: '12rem' },
  FlowDiagram: { width: FULL, height: '12rem' },
  GaugeChart: { width: '12rem', height: '8rem' },
  ImageGallery: { width: FULL, height: '12rem' },
  KeyValueList: { width: FULL, height: '8rem' },
  KeyValueListGroup: { width: FULL, height: '5rem' },
  KeyValueListItem: { width: FULL, height: '1.5rem' },
  Progress: { width: FULL, height: '1rem' },
  SeverityTag: { width: '4rem', height: '1.5rem' },
  SparkChart: { width: '8rem', height: '2rem' },
  StatTile: { width: FULL, height: '5.5rem' },
  StatTileGroup: { width: FULL, height: '5.5rem' },
  StatusIndicator: { width: '6rem', height: '1.5rem' },
  Table: { width: FULL, height: '10rem' },
  TableRow: { width: FULL, height: '2.5rem' },
  Tag: { width: '4rem', height: '1.5rem' },
  Timeline: { width: FULL, height: '10rem' },
  TimelineItem: { width: FULL, height: '3rem' },
  Tracker: { width: FULL, height: '2.5rem' },
  VideoPlayer: { width: FULL, height: '15rem' }
}

const FALLBACK: GenerativeViewPlaceholder = { width: FULL, height: '2.5rem' }

export function generativeViewPlaceholder(name: string): GenerativeViewPlaceholder {
  return Object.prototype.hasOwnProperty.call(sizes, name) ? (sizes[name] ?? FALLBACK) : FALLBACK
}
