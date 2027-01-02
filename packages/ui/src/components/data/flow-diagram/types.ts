import type { Severity } from '../../../utils/severity'

/** Colour of a node status or an edge. */
export type FlowDiagramSeverity = Severity

/** What a node or a group is; it picks the icon. */
export type FlowDiagramNodeType =
  | 'internet'
  | 'user'
  | 'employee'
  | 'device'
  | 'browser'
  | 'sensor'
  | 'vehicle'
  | 'machine'
  | 'store'
  | 'partner'
  | 'api-client'
  | 'ai-agent'
  | 'bot'
  | 'attacker'
  | 'tv'
  | 'azion'
  | 'provider'
  | 'dns'
  | 'firewall'
  | 'waf'
  | 'load-balancer'
  | 'api-gateway'
  | 'router'
  | 'vpn'
  | 'mobile-network'
  | 'cloud'
  | 'region'
  | 'data-center'
  | 'network'
  | 'cluster'
  | 'server'
  | 'container'
  | 'microservices'
  | 'function'
  | 'worker'
  | 'managed-service'
  | 'application'
  | 'api'
  | 'database'
  | 'cache'
  | 'warehouse'
  | 'data-lake'
  | 'storage'
  | 'disk'
  | 'backup'
  | 'queue'
  | 'stream'
  | 'search'
  | 'vector-database'
  | 'ai-model'
  | 'identity'
  | 'identity-provider'
  | 'secret'
  | 'siem'
  | 'vulnerability'
  | 'monitoring'
  | 'logs'
  | 'alerting'
  | 'pipeline'
  | 'repository'
  | 'registry'
  | 'payment'
  | 'email'
  | 'crm'
  | 'commerce'
  | 'analytics'
  | 'cms'
  | 'saas'
  | 'media'
  | 'game'
  | 'music'

/** Vertical alignment of the steps in a horizontal diagram. */
export type FlowDiagramAlign = 'start' | 'center'

/** One figure in the footer of a node, such as a latency or a request rate. */
export interface FlowDiagramNodeMetric {
  /** Name of the figure, e.g. `p95`. */
  label: string
  /** Formatted value, e.g. `38 ms`. */
  value: string
}

/** One labelled value in the details of a node. */
export interface FlowDiagramNodeField {
  /** Field name, e.g. `ID`. */
  label: string
  /** Field value. */
  value: string
  /** Opens the value in a new tab when set. */
  href?: string
  /** Adds a copy button for the value. */
  copyable?: boolean
}

/** An existing resource a bindable node can be bound to. */
export interface FlowDiagramBindOption {
  /** Value emitted by the bind event. */
  value: string
  /** Text shown in the menu. */
  label: string
}

/** One node of a data-driven diagram. */
export interface FlowDiagramNodeData {
  /** Stable identity, used by edges, openKeys, the selection and the actions slot. */
  id: string
  /** Main text of the node, e.g. a resource name. Empty on a bindable node draws the unbound slot. */
  title?: string
  /** What the node is, such as a user, a firewall or a database; picks the icon. */
  type?: FlowDiagramNodeType
  /** Id of the group the node sits in, such as a cloud or a region. */
  group?: string
  /** How many of these the node stands for, shown as `× 12`. */
  count?: number
  /** Short highlighted tag beside the title, such as `New` or `Recommended`. */
  badge?: string
  /** Short label above the title, e.g. the resource type. */
  eyebrow?: string
  /** Icon class shown before the eyebrow; replaces the icon of the type, e.g. a brand logo. */
  icon?: string
  /** Secondary line under the title, e.g. a location. */
  description?: string
  /** Links the title. */
  href?: string
  /** Status text shown with a coloured dot. */
  status?: string
  /** Colour of the status dot. */
  severity?: FlowDiagramSeverity
  /** Figures in the node footer. */
  metrics?: FlowDiagramNodeMetric[]
  /** One sentence in the details. */
  message?: string
  /** Labelled values in the details. */
  fields?: FlowDiagramNodeField[]
  /** Dashed outline, for a staged change or an unbound slot. */
  dashed?: boolean
  /** Dims the node and the connectors that touch it. */
  disabled?: boolean
  /** Ends the branch when no edges are given: the node receives a connector and sends none. */
  terminal?: boolean
  /** Marks a slot that holds one resource; the bind control reads the fields below. */
  bindable?: boolean
  /** Existing resources the bind control offers. */
  bindOptions?: FlowDiagramBindOption[]
  /** The option the node is bound to. */
  boundValue?: string
  /** Lets the bind control remove the binding. */
  removable?: boolean
}

/** One connector between two nodes. */
export interface FlowDiagramEdgeData {
  /** Id of the node or group the connector leaves. */
  from: string
  /** Id of the node or group the connector enters. */
  to: string
  /** Text on the connector, e.g. a latency. */
  label?: string
  /** Colour of the connector and its label. */
  severity?: FlowDiagramSeverity
  /** Number of the step in the story the diagram tells, drawn as a badge on the connector. */
  step?: number
  /** Dashed line, for a call that is not inline: a reply, an asynchronous call or a call to a third party. */
  dashed?: boolean
}

/** A frame around nodes: a cloud, a region, a network, a cluster. */
export interface FlowDiagramGroupData {
  /** Stable identity, used by nodes, edges and openKeys. */
  id: string
  /** Name on the frame. */
  title: string
  /** What the group is; picks the icon. `azion` paints the frame and the icons inside it Azion orange. */
  type?: FlowDiagramNodeType
  /** Icon class that replaces the one of the type, e.g. a cloud logo. */
  icon?: string
  /** Id of the group this one sits in. */
  group?: string
  /** Dashed frame, for a part outside your control or protection. */
  dashed?: boolean
}

/** Where a node was moved to, in pixels from its place in the layout. */
export interface FlowDiagramNodePosition {
  /** Horizontal distance; positive moves it right. */
  x: number
  /** Vertical distance; positive moves it down. */
  y: number
}
