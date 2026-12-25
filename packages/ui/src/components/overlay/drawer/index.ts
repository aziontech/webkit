import PanelBody from '../panel/panel-body.vue'
import PanelFooter from '../panel/panel-footer.vue'
import PanelHeader from '../panel/panel-header.vue'
import Drawer from './drawer.vue'
import DrawerClose from './drawer-close.vue'
import DrawerContent from './drawer-content.vue'
import DrawerDescription from './drawer-description.vue'
import DrawerTitle from './drawer-title.vue'
import DrawerTrigger from './drawer-trigger.vue'

export default Object.assign(Drawer, {
  Trigger: DrawerTrigger,
  Content: DrawerContent,
  Header: PanelHeader,
  Title: DrawerTitle,
  Description: DrawerDescription,
  Close: DrawerClose,
  Body: PanelBody,
  Footer: PanelFooter
})

export { DrawerClose, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger }
export { useDrawerContext } from './composables/use-drawer-context'
export type { DrawerProps } from './drawer.vue'
export type { DrawerCloseProps } from './drawer-close.vue'
export type { DrawerSide, DrawerSize } from './injection-key'
export type { DrawerContext } from './injection-key'
