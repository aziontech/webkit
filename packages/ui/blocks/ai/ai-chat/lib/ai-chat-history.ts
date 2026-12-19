/** A project or resource the history groups conversations under. */
export interface AiChatProject {
  /** Unique key. */
  id: string
  /** Two-letter code on the project's badge. */
  code: string
  /** The project's name. */
  title: string
  /** What sort of resource the project is. */
  kind: 'workload' | 'dns' | 'firewall' | 'function' | 'storage'
  /** Icon class of the project. */
  icon: string
  /** Pinned to the top of the filter. */
  pinned?: boolean
  /** Runs in the cloud. */
  inCloud?: boolean
}

/** An Azion product a conversation touched, by key. */
export interface AiChatProduct {
  /** The product's name. */
  label: string
  /** Icon class of the product. */
  icon: string
}

/** A change a conversation made, such as a deployment. */
export interface AiChatThreadChange {
  /** Short reference, such as a build number. */
  ref: string
  /** What changed. */
  title: string
}

/** One conversation of the history. */
export interface AiChatThread {
  /** Unique key, the value of `v-model:activeKey`. */
  id: string
  /** The conversation's title. */
  title: string
  /** The `id` of the project it belongs to. */
  projectId: string
  /** When it last changed, an ISO 8601 date the history groups by. */
  updatedAt: string
  /** How long ago it last changed, in words. */
  age: string
  /** The environment it works on. */
  environment: string
  /** The model that answered. */
  modelLabel: string
  /** Icon class of the model's provider. */
  providerIcon: string
  /** Keys of the products it touched. */
  products: string[]
  /** The version it produced, such as a build. */
  version?: string
  /** It holds an unsent draft. */
  draft?: boolean
  /** Snoozed: listed under Snoozed. */
  snoozed?: boolean
  /** Settled: listed under Settled. */
  settled?: boolean
  /** The changes it made. */
  changes?: AiChatThreadChange[]
}
