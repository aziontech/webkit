import { defineComponent, h } from 'vue'

import { useTranslate } from '../../../../composables/use-translate'
import * as en from '../../../../locales/en'
import { defineClientLazy } from '../../../../utils/client-lazy'
import Button from '../../../action/button/button.vue'
import IconButton from '../../../action/icon-button/icon-button.vue'

const ColumnsMenuFace = defineComponent(
  (_props, { attrs }) => {
    const { t } = useTranslate({ collectionControls: en.collectionControls })
    return () => {
      const label = t('collectionControls.columns')
      const disabled = attrs['disabled'] === true || attrs['disabled'] === ''
      return [
        h(Button, {
          class: 'max-sm:hidden',
          label,
          icon: 'az az-columns-3',
          variant: 'outline',
          size: 'medium',
          disabled
        }),
        h(IconButton, {
          class: 'sm:hidden',
          icon: 'az az-columns-3',
          variant: 'outline',
          size: 'medium',
          ariaLabel: label,
          disabled
        })
      ]
    }
  },
  { inheritAttrs: false }
)

const ViewSettingsFace = defineComponent(
  (_props, { attrs }) => {
    const { t } = useTranslate({ collectionControls: en.collectionControls })
    return () =>
      h(IconButton, {
        class: 'shrink-0',
        icon: 'az az-sliders-vertical',
        variant: 'outline',
        size: 'medium',
        ariaLabel: t('collectionControls.viewSettings'),
        disabled: attrs['disabled'] === true || attrs['disabled'] === ''
      })
  },
  { inheritAttrs: false }
)

const PreferencesFace = defineComponent(
  (_props, { attrs }) => {
    const { t } = useTranslate({ collectionPreferences: en.collectionPreferences })
    return () =>
      h('span', { class: 'inline-flex shrink-0', 'data-testid': attrs['data-testid'] }, [
        h(IconButton, {
          icon: 'az az-settings',
          variant: 'outline',
          size: 'medium',
          ariaLabel: t('collectionPreferences.title'),
          disabled: attrs['disabled'] === true || attrs['disabled'] === '',
          'aria-haspopup': 'dialog',
          'aria-expanded': 'false'
        })
      ])
  },
  { inheritAttrs: false }
)

export const LazyCollectionPreferences = defineClientLazy(
  () => import('../../collection-preferences/collection-preferences.vue'),
  PreferencesFace
)

export const LazyColumnsMenu = defineClientLazy(
  () => import('./menus').then((menus) => menus.ColumnsMenu),
  ColumnsMenuFace
)

export const LazyViewSettings = defineClientLazy(
  () => import('./menus').then((menus) => menus.ViewSettings),
  ViewSettingsFace
)
