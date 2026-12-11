import { useMounted } from '@vueuse/core'
import {
  type MaybeRefOrGetter,
  onMounted,
  readonly,
  type Ref,
  shallowRef,
  toValue,
  watch
} from 'vue'

export type MapChartGeometry = Readonly<Record<string, string>>

export function useMapChartGeometry(
  regionCount: MaybeRefOrGetter<number>
): Readonly<Ref<MapChartGeometry | null>> {
  const geometry = shallowRef<MapChartGeometry | null>(null)
  const mounted = useMounted()

  async function load() {
    if (geometry.value || !toValue(regionCount)) return
    const module = await import('../map-chart-countries')
    geometry.value = module.MAP_CHART_COUNTRIES
  }

  onMounted(() => void load())

  watch(
    () => toValue(regionCount),
    () => {
      if (mounted.value) void load()
    }
  )

  return readonly(geometry)
}
