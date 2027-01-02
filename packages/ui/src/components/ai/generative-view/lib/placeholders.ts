export interface GenerativeViewPlaceholder {
  width: string
  height: string
}

const FULL = '100%'

const sizes: Readonly<Record<string, GenerativeViewPlaceholder>> = {
  Accordion: { width: FULL, height: '6rem' },
  AccordionContent: { width: FULL, height: '3rem' },
  AccordionItem: { width: FULL, height: '3rem' },
  AccordionTrigger: { width: FULL, height: '2.5rem' },
  Alert: { width: FULL, height: '2.25rem' },
  AudioPlayer: { width: FULL, height: '5rem' },
  Avatar: { width: '2rem', height: '2rem' },
  AvatarGroup: { width: '7rem', height: '2rem' },
  Badge: { width: '3rem', height: '1.25rem' },
  BarList: { width: FULL, height: '10rem' },
  BentoGrid: { width: FULL, height: '12rem' },
  Button: { width: '8rem', height: '2.5rem' },
  Card: { width: FULL, height: '8rem' },
  CardGrid: { width: FULL, height: '10rem' },
  Chart: { width: FULL, height: '15rem' },
  ChartCard: { width: FULL, height: '17rem' },
  CodeBlock: { width: FULL, height: '7rem' },
  ContributionGraph: { width: FULL, height: '9rem' },
  CopyButton: { width: '2.5rem', height: '2.5rem' },
  CopyText: { width: '12rem', height: '2rem' },
  CurrencyAmount: { width: '6rem', height: '2rem' },
  DonutChart: { width: '12rem', height: '12rem' },
  EmptyState: { width: FULL, height: '8rem' },
  Eyebrow: { width: '8rem', height: '1rem' },
  FilePreview: { width: FULL, height: '12rem' },
  FlowDiagram: { width: FULL, height: '12rem' },
  GaugeChart: { width: '12rem', height: '8rem' },
  ImageGallery: { width: FULL, height: '12rem' },
  IntegrationCard: { width: FULL, height: '8rem' },
  Item: { width: FULL, height: '4rem' },
  ItemGroup: { width: FULL, height: '8rem' },
  ItemList: { width: FULL, height: '8rem' },
  Kbd: { width: '3rem', height: '1.5rem' },
  KeyValueList: { width: FULL, height: '8rem' },
  KeyValueListGroup: { width: FULL, height: '5rem' },
  KeyValueListItem: { width: FULL, height: '1.5rem' },
  Link: { width: '6rem', height: '2rem' },
  LogViewer: { width: FULL, height: '15rem' },
  MapChart: { width: FULL, height: '16rem' },
  MessageThread: { width: FULL, height: '12rem' },
  MessageThreadItem: { width: FULL, height: '6rem' },
  OutcomeIcon: { width: '1.5rem', height: '1.5rem' },
  PaymentBrand: { width: '2.5rem', height: '1.5rem' },
  PriorityTag: { width: '4rem', height: '1.5rem' },
  Progress: { width: FULL, height: '1rem' },
  QrCode: { width: '10rem', height: '10rem' },
  Separator: { width: FULL, height: '1px' },
  SeverityTag: { width: '4rem', height: '1.5rem' },
  SparkChart: { width: '8rem', height: '2rem' },
  StatTile: { width: FULL, height: '5.5rem' },
  StatTileGroup: { width: FULL, height: '5.5rem' },
  StatusCode: { width: '3.5rem', height: '1.5rem' },
  StatusIndicator: { width: '6rem', height: '1.5rem' },
  Stepper: { width: FULL, height: '10rem' },
  Table: { width: FULL, height: '10rem' },
  TableRow: { width: FULL, height: '2.5rem' },
  Tabs: { width: FULL, height: '10rem' },
  Tag: { width: '4rem', height: '1.5rem' },
  ThirdPartyLogo: { width: '5rem', height: '1.5rem' },
  Timeline: { width: FULL, height: '10rem' },
  TimelineItem: { width: FULL, height: '3rem' },
  Timestamp: { width: '6rem', height: '1.25rem' },
  Trace: { width: FULL, height: '14rem' },
  Tracker: { width: FULL, height: '2.5rem' },
  Tree: { width: FULL, height: '10rem' },
  VideoPlayer: { width: FULL, height: '15rem' }
}

const FALLBACK: GenerativeViewPlaceholder = { width: FULL, height: '2.5rem' }

export function generativeViewPlaceholder(name: string): GenerativeViewPlaceholder {
  return Object.prototype.hasOwnProperty.call(sizes, name) ? (sizes[name] ?? FALLBACK) : FALLBACK
}
