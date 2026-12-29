import { computed, type ComputedRef, type MaybeRefOrGetter, toValue } from 'vue'

import type { UseTranslateReturn } from '../../../../composables/use-translate/use-translate'
import { fieldText } from '../lib/joins'
import type { AttributeEditorColumn, AttributeEditorJoin } from '../types'

export interface AttributeEditorCopyProps {
  definition: AttributeEditorColumn[]
  addButtonLabel: string
  removeButtonLabel: string
  addGroupLabel: string
  emptyTitle: string
  limit?: number
}

export interface UseAttributeEditorCopyReturn {
  addLabel: ComputedRef<string>
  groupAddLabel: ComputedRef<string>
  emptyText: ComputedRef<string>
  addJoinedLabel: (join: AttributeEditorJoin) => string
  removeLabel: (position: number, item?: object) => string
  limitText: (count: number) => string
}

export function useAttributeEditorCopy(
  props: AttributeEditorCopyProps,
  t: UseTranslateReturn['t'],
  groupJoin: MaybeRefOrGetter<AttributeEditorJoin> = 'or'
): UseAttributeEditorCopyReturn {
  const addLabel = computed(() => props.addButtonLabel || t('attributeEditor.add'))
  return {
    addLabel,
    groupAddLabel: computed(
      () =>
        props.addGroupLabel ||
        t(toValue(groupJoin) === 'and' ? 'attributeEditor.addAndGroup' : 'attributeEditor.addGroup')
    ),
    emptyText: computed(() => props.emptyTitle || t('attributeEditor.emptyTitle')),
    addJoinedLabel: (join) =>
      t('attributeEditor.addJoined', { label: addLabel.value, word: t(`attributeEditor.${join}`) }),
    removeLabel: (position, item) =>
      t('attributeEditor.rowAction', {
        label: props.removeButtonLabel || t('attributeEditor.remove'),
        index: fieldText(item, props.definition[0]?.key ?? '') || position
      }),
    limitText: (count) => {
      if (props.limit === undefined) return ''
      const left = Math.max(props.limit - count, 0)
      return left === 0
        ? t('attributeEditor.limitReached', { limit: props.limit })
        : t('attributeEditor.remaining', { count: left })
    }
  }
}
