import ChartRoot from './chart.vue'
import ChartArea from './chart-area/chart-area.vue'
import ChartAxis from './chart-axis/chart-axis.vue'
import ChartBar from './chart-bar/chart-bar.vue'
import ChartBrush from './chart-brush/chart-brush.vue'
import ChartCrosshair from './chart-crosshair/chart-crosshair.vue'
import ChartGrid from './chart-grid/chart-grid.vue'
import ChartLegend from './chart-legend/chart-legend.vue'
import ChartLine from './chart-line/chart-line.vue'
import ChartReference from './chart-reference/chart-reference.vue'
import ChartScatter from './chart-scatter/chart-scatter.vue'
import ChartTooltip from './chart-tooltip/chart-tooltip.vue'

interface ChartStatic {
  Grid: typeof ChartGrid
  Axis: typeof ChartAxis
  Line: typeof ChartLine
  Area: typeof ChartArea
  Bar: typeof ChartBar
  Scatter: typeof ChartScatter
  Brush: typeof ChartBrush
  Reference: typeof ChartReference
  Crosshair: typeof ChartCrosshair
  Tooltip: typeof ChartTooltip
  Legend: typeof ChartLegend
}

const Chart = ChartRoot as typeof ChartRoot & ChartStatic
Chart.Grid = ChartGrid
Chart.Axis = ChartAxis
Chart.Line = ChartLine
Chart.Area = ChartArea
Chart.Bar = ChartBar
Chart.Scatter = ChartScatter
Chart.Brush = ChartBrush
Chart.Reference = ChartReference
Chart.Crosshair = ChartCrosshair
Chart.Tooltip = ChartTooltip
Chart.Legend = ChartLegend

export default Chart
export {
  ChartArea,
  ChartAxis,
  ChartBar,
  ChartBrush,
  ChartCrosshair,
  ChartGrid,
  ChartLegend,
  ChartLine,
  ChartReference,
  ChartScatter,
  ChartTooltip
}
export type {
  ChartColor,
  ChartCurve,
  ChartLabel,
  ChartLabelScale,
  ChartPoint,
  ChartRange,
  ChartSemanticSeverity,
  ChartSeries,
  ChartSeverity,
  ChartThreshold,
  ChartThresholdSeverity
} from '../lib'
export type { ChartProps } from './chart.vue'
export type { ChartAreaProps } from './chart-area/chart-area.vue'
export type { ChartAxisProps } from './chart-axis/chart-axis.vue'
export type { ChartBarType } from './chart-bar/chart-bar.vue'
export type { ChartBarProps } from './chart-bar/chart-bar.vue'
export type { ChartLegendProps } from './chart-legend/chart-legend.vue'
export type { ChartLineProps } from './chart-line/chart-line.vue'
export type { ChartReferenceProps } from './chart-reference/chart-reference.vue'
export type { ChartScatterProps } from './chart-scatter/chart-scatter.vue'
export type { ChartTooltipProps } from './chart-tooltip/chart-tooltip.vue'
export { useChartContext } from './composables/use-chart-context'
export type { ChartAxisType, ChartContext, ChartOrientation } from './injection-key'
