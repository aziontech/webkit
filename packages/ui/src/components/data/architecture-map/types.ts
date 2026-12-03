import type { Severity } from '../../../utils/severity'

/** Colour of a node status or a connection. */
export type ArchitectureMapSeverity = Severity

/** What a node or a group is; it picks the icon. */
export type ArchitectureMapType =
  | 'internet'
  | 'user'
  | 'device'
  | 'browser'
  | 'sensor'
  | 'partner'
  | 'ai-agent'
  | 'bot'
  | 'attacker'
  | 'azion'
  | 'dns'
  | 'cache'
  | 'firewall'
  | 'load-balancer'
  | 'cloud'
  | 'data-center'
  | 'region'
  | 'network'
  | 'cluster'
  | 'server'
  | 'container'
  | 'function'
  | 'application'
  | 'api'
  | 'database'
  | 'warehouse'
  | 'storage'
  | 'queue'
  | 'search'
  | 'ai-model'
  | 'identity'
  | 'secret'
  | 'repository'
  | 'monitoring'
  | 'payment'
  | 'email'
  | 'saas'

/** One thing on the map: a person, a device, a service, a database. */
export interface ArchitectureMapNode {
  /** Stable identity, used by edges and the selection. */
  id: string
  /** Name of the resource. */
  title: string
  /** What the node is; picks the icon. */
  type?: ArchitectureMapType
  /** Short second line, e.g. the product or the size. */
  description?: string
  /** Icon class that replaces the one of the type, e.g. a brand logo. */
  icon?: string
  /** Id of the group the node sits in. */
  group?: string
  /** How many of these the node stands for. */
  count?: number
  /** Status text shown as a tag, e.g. `Critical`. */
  status?: string
  /** Colour of the status. */
  severity?: ArchitectureMapSeverity
}

/** A frame around nodes: a cloud, a region, a network, a cluster. */
export interface ArchitectureMapGroup {
  /** Stable identity, used by nodes, edges and openKeys. */
  id: string
  /** Name on the frame. */
  title: string
  /** What the group is; picks the icon. */
  type?: ArchitectureMapType
  /** Icon class that replaces the one of the type, e.g. a cloud logo. */
  icon?: string
  /** Id of the group this one sits in. */
  group?: string
  /** Dashed frame, for a part outside your control or protection. */
  dashed?: boolean
}

/** A connection between two nodes or groups. */
export interface ArchitectureMapEdge {
  /** Id of the node or group the connection leaves. */
  from: string
  /** Id of the node or group the connection reaches. */
  to: string
  /** Short text on the connection, e.g. a protocol. */
  label?: string
  /** Colour of the connection. */
  severity?: ArchitectureMapSeverity
}
