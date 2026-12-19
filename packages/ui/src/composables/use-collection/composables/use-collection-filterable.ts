import { getCurrentInstance, toValue, watch } from 'vue'

import * as en from '../../../locales/en'
import { useAnnouncer } from '../../use-announcer'
import { createMessageHelpers, useTranslate } from '../../use-translate'
import type { PropertyFilterQuery, PropertyFilterToken } from '../lib/property-filter'
import type { CollectionState } from '../lib/state'
import type { CollectionColumn, UseCollectionOptions } from '../lib/types'
import { whenMounted } from '../lib/when-mounted'

const FALLBACK = { collection: en.collection }

function translator() {
  if (getCurrentInstance()) return useTranslate(FALLBACK)
  const { t } = createMessageHelpers(
    () => 'en-US',
    () => FALLBACK
  )
  return { t, locale: { value: 'en-US' } }
}

export function useCollectionFilterable<T extends object, C extends CollectionColumn>(
  options: UseCollectionOptions<T, C>,
  s: CollectionState<T>
): void {
  const source = options.propertyFiltering?.filterableKeys
  if (source === undefined) return
  const { t, locale } = translator()
  const { announce, prepare } = useAnnouncer()
  let mounted = false
  let pending = ''

  const filterable = (token: PropertyFilterToken): boolean =>
    !token.propertyKey || toValue(source).includes(token.propertyKey)

  const say = (keys: string[]): void => {
    const labels = [...new Set(keys)].map(
      (key) => s.properties.value.find((property) => property.key === key)?.label ?? key
    )
    const message = t('collection.filterRemoved', {
      count: keys.length,
      properties: new Intl.ListFormat(locale.value, { type: 'conjunction' }).format(labels)
    })
    if (mounted) announce(message)
    else pending = message
  }

  const prune = (query: PropertyFilterQuery): void => {
    const removed: string[] = []
    const keep = (tokens: PropertyFilterToken[]): PropertyFilterToken[] =>
      tokens.filter((token) => {
        if (filterable(token)) return true
        removed.push(token.propertyKey ?? '')
        return false
      })
    const tokens = keep(query.tokens)
    const groups = query.groups
      ?.map((group) => ({ tokens: keep(group.tokens), operation: group.operation }))
      .filter((group) => group.tokens.length > 0)
    if (!removed.length) return
    s.query.value = groups?.length
      ? { tokens, operation: query.operation, groups }
      : { tokens, operation: query.operation }
    say(removed)
  }

  watch(
    () => [s.query.value, toValue(source)] as const,
    ([query]) => prune(query),
    {
      deep: true,
      flush: 'sync',
      immediate: true
    }
  )

  whenMounted(() => {
    mounted = true
    prepare()
    if (pending) announce(pending)
    pending = ''
  })
}
