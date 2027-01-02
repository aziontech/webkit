import Item from './item.vue'
import ItemActions from './item-actions.vue'
import ItemContent from './item-content.vue'
import ItemDescription from './item-description.vue'
import ItemFooter from './item-footer.vue'
import ItemGroup from './item-group.vue'
import ItemHeader from './item-header.vue'
import ItemList from './item-list.vue'
import ItemMedia from './item-media.vue'
import ItemSeparator from './item-separator.vue'
import ItemTitle from './item-title.vue'

type CompoundItem = typeof Item & {
  Group: typeof ItemGroup
  List: typeof ItemList
  Separator: typeof ItemSeparator
  Media: typeof ItemMedia
  Content: typeof ItemContent
  Title: typeof ItemTitle
  Description: typeof ItemDescription
  Actions: typeof ItemActions
  Header: typeof ItemHeader
  Footer: typeof ItemFooter
}

const ItemRoot = Object.assign(Item, {
  Group: ItemGroup,
  List: ItemList,
  Separator: ItemSeparator,
  Media: ItemMedia,
  Content: ItemContent,
  Title: ItemTitle,
  Description: ItemDescription,
  Actions: ItemActions,
  Header: ItemHeader,
  Footer: ItemFooter
}) as CompoundItem

export default ItemRoot
export { useItemContext } from './composables/use-item-context'
export type { ItemContext } from './injection-key'
export type { ItemSize, ItemVariant } from './item.vue'
export type { ItemProps } from './item.vue'
export type { ItemMediaType } from './item-media.vue'
export type { ItemMediaProps } from './item-media.vue'
