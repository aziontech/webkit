import type { Component } from 'vue'

import { sceneAssets } from '../../../../assets/scene-registry'

export type GenerativeViewLoader = () => Promise<{ default: Component }>

export const generativeViewLoaders: Readonly<Record<string, GenerativeViewLoader>> = {
  Accordion: sceneAssets.Accordion,
  AccordionContent: sceneAssets.AccordionContent,
  AccordionItem: sceneAssets.AccordionItem,
  AccordionTrigger: sceneAssets.AccordionTrigger,
  Alert: () => import('../../../feedback/alert/alert.vue'),
  AudioPlayer: () => import('../../../content/audio-player/audio-player.vue'),
  Badge: () => import('../../../content/badge/badge.vue'),
  BarList: sceneAssets.BarList,
  Button: () => import('../../../action/button/button.vue'),
  Card: sceneAssets.Card,
  Chart: sceneAssets.Chart,
  ChartArea: sceneAssets.ChartArea,
  ChartAxis: sceneAssets.ChartAxis,
  ChartBar: sceneAssets.ChartBar,
  ChartCrosshair: sceneAssets.ChartCrosshair,
  ChartGrid: sceneAssets.ChartGrid,
  ChartLegend: sceneAssets.ChartLegend,
  ChartLine: sceneAssets.ChartLine,
  ChartReference: sceneAssets.ChartReference,
  ChartScatter: sceneAssets.ChartScatter,
  ChartTooltip: sceneAssets.ChartTooltip,
  CodeBlock: sceneAssets.CodeBlock,
  DonutChart: sceneAssets.DonutChart,
  EmptyState: () => import('../../../feedback/empty-state/empty-state.vue'),
  FilePreview: () => import('../../../content/file-preview/file-preview.vue'),
  FlowDiagram: sceneAssets.FlowDiagram,
  GaugeChart: sceneAssets.GaugeChart,
  ImageGallery: () => import('../../../content/image-gallery/image-gallery.vue'),
  KeyValueList: sceneAssets.KeyValueList,
  KeyValueListGroup: sceneAssets.KeyValueListGroup,
  KeyValueListItem: sceneAssets.KeyValueListItem,
  Progress: () => import('../../../feedback/progress/progress.vue'),
  SeverityTag: () => import('../../../content/severity-tag/severity-tag.vue'),
  SparkChart: sceneAssets.SparkChart,
  StatTile: sceneAssets.StatTile,
  StatTileGroup: sceneAssets.StatTileGroup,
  StatusIndicator: sceneAssets.StatusIndicator,
  Table: () => import('../../../data/table/table.vue'),
  TableBody: () => import('../../../data/table/table-body/table-body.vue'),
  TableCaption: () => import('../../../data/table/table-caption/table-caption.vue'),
  TableCell: () => import('../../../data/table/table-cell/table-cell.vue'),
  TableHeadCell: () => import('../../../data/table/table-head-cell/table-head-cell.vue'),
  TableHeader: () => import('../../../data/table/table-header/table-header.vue'),
  TableRow: () => import('../../../data/table/table-row/table-row.vue'),
  Tag: () => import('../../../content/tag/tag.vue'),
  Timeline: () => import('../../../content/timeline/timeline.vue'),
  TimelineGroup: () => import('../../../content/timeline/timeline-group/timeline-group.vue'),
  TimelineItem: () => import('../../../content/timeline/timeline-item/timeline-item.vue'),
  Tracker: sceneAssets.Tracker,
  VideoPlayer: () => import('../../../content/video-player/video-player.vue')
}

export const generativeViewActivation: Readonly<Record<string, string>> = {
  Button: 'onClick'
}

export function generativeViewLoader(name: string): GenerativeViewLoader | null {
  return Object.prototype.hasOwnProperty.call(generativeViewLoaders, name)
    ? (generativeViewLoaders[name] ?? null)
    : null
}
