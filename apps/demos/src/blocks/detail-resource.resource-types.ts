/** A service card of the first deploy. */
export interface FirstDeployService {
  /** The service ID. */
  id: string
  /** The generated domain. */
  domain: string
  /** The deploy step in flight; empty when none runs. */
  deployStep: string
  /** The service serves traffic. */
  live: boolean
  /** Who created it. */
  createdBy: string
  /** The creator's photo URL; empty shows the initials. */
  createdByAvatar?: string
  /** When it was created, as an ISO 8601 string. */
  createdAt: string
}

/** One row of the resource Versions tab. */
export interface ResourceVersionRow {
  /** Stable key. */
  id: string
  /** The code-set name. */
  name: string
  /** A key of the version states. */
  state: string
  /** What the version changed. */
  description: string
  /** Who built it. */
  author: string
  /** The author's photo URL; empty shows the initials. */
  authorAvatar?: string
  /** When it was built, as ISO 8601. */
  createdAt: string
}

/** The application the Build page shows. */
export interface BuildApplication {
  /** The application name, the page heading. */
  name: string
  /** The host it answers on. */
  host: string
  /** The id of the deployment serving it in Production. */
  deployment: string
  /** The link of that deployment; left out, the id is text. */
  deploymentHref?: string
  /** The active version. */
  version: string
  /** The connected repository, owner and name; empty, the Build tab shows the connect card. */
  repository: string
  /** The framework name. */
  framework: string
  /** The framework icon class, a colored icon such as az-color az-vue. */
  frameworkIcon?: string
  /** Who created it. */
  createdBy: string
  /** The creator's photo URL; empty shows the initials. */
  createdByAvatar?: string
  /** When it was created, as an ISO 8601 string. */
  createdAt: string
}
