import type { FilteringProperty } from '@aziontech/ui/use-collection'

import type { WafTuningMatch } from './view-waf-tuning.vue'
import type { WafTuningCopy } from './view-waf-tuning.waf-tuning-copy'

const distinct = (values: string[]) =>
  [...new Set(values)].sort((a, b) => a.localeCompare(b)).map((value) => ({ value, label: value }))

export const filterPropertiesOf = (
  matches: WafTuningMatch[],
  copy: WafTuningCopy
): FilteringProperty[] => [
  { key: 'ruleId', label: copy.columnRuleId },
  {
    key: 'threat',
    label: copy.columnThreat,
    options: distinct(matches.map((row) => row.threat))
  },
  { key: 'hits', label: copy.columnHits, type: 'number' },
  { key: 'ips', label: copy.filterIp },
  {
    key: 'countries',
    label: copy.filterCountry,
    options: distinct(matches.flatMap((row) => row.countries))
  },
  { key: 'paths', label: copy.filterPath }
]
