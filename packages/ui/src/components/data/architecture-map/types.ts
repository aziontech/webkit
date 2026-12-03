import type { Severity } from '../../../utils/severity'

/** Colour of a node status or a connection. */
export type ArchitectureMapSeverity = Severity

/** What a node or a group is; it picks the icon. */
export type ArchitectureMapType =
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
  /** Number of the step in the story the map tells, drawn as a badge on the connection. */
  step?: number
  /** Dashed line, for a call that is not inline: a reply, an asynchronous call or a call to a third party. */
  dashed?: boolean
}
