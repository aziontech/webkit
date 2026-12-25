import type { UseTranslateReturn } from '../../../../composables/use-translate'

export function reviewItemsOf(index: number, count: number, t: UseTranslateReturn['t']) {
  return [
    {
      id: 'previous',
      label: t('agentQuestion.previousAnswer'),
      icon: 'az az-chevron-left',
      disabled: index <= 0
    },
    {
      id: 'next',
      label: t('agentQuestion.nextAnswer'),
      icon: 'az az-chevron-right',
      disabled: index === -1 || index >= count - 1
    }
  ]
}
