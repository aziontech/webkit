import { inject, type InjectionKey, type MaybeRefOrGetter, provide, toValue } from 'vue'

import type { ResourceCopy } from './edit-resource.resource-copy'
import {
  type DeployToastText,
  type FieldProblems,
  type SettingsRequest,
  useDeployOnSave,
  type UseDeployOnSaveReturn
} from './edit-resource.use-deploy-on-save'

/** One cache setting of an application, as the form edits it. */
export interface CacheSettingRecord {
  /** The name rules pick it by. */
  name: string
  /** What browsers do: honor, override or no-cache. */
  browserBehavior: string
  /** Seconds a browser keeps a copy while overriding. */
  browserMaxAge: number
  /** What the edge does: honor or override. */
  edgeBehavior: string
  /** Seconds the edge keeps a copy while overriding. */
  edgeMaxAge: number
  /** Whether a stale copy is served while the origin is down. */
  staleCache: boolean
  /** Whether large files are cached in fragments. */
  largeFileCache: boolean
  /** The fragment size, in kilobytes. */
  largeFileOffset: number
  /** Whether a second cache tier sits before the origin. */
  tieredCache: boolean
  /** Where that tier runs. */
  tieredTopology: string
  /** The HTTP methods cached besides GET and HEAD. */
  varyByMethod: string[]
  /** How query strings split the cache: ignore, all, allowlist or denylist. */
  queryStringBehavior: string
  /** The query string fields of the list, separated by commas. */
  queryStringFields: string
  /** How cookies split the cache: ignore, all, allowlist or denylist. */
  cookieBehavior: string
  /** The cookie names of the list, separated by commas. */
  cookieNames: string
}

export const NO_CACHE_SETTING: CacheSettingRecord = {
  name: '',
  browserBehavior: 'honor',
  browserMaxAge: 0,
  edgeBehavior: 'honor',
  edgeMaxAge: 0,
  staleCache: false,
  largeFileCache: false,
  largeFileOffset: 1024,
  tieredCache: false,
  tieredTopology: 'nearest-region',
  varyByMethod: [],
  queryStringBehavior: 'ignore',
  queryStringFields: '',
  cookieBehavior: 'ignore',
  cookieNames: ''
}

export type CacheSettingsContext = UseDeployOnSaveReturn<CacheSettingRecord>

const CacheSettingsInjectionKey: InjectionKey<CacheSettingsContext> = Symbol('CacheSettings')

const varies = (behavior: string) => ['allowlist', 'denylist'].includes(behavior)

function checkCacheSetting(
  form: CacheSettingRecord,
  problems: FieldProblems,
  copy: ResourceCopy
): void {
  if (!form.name.trim()) {
    problems.name = { type: 'required', message: copy.cacheNameRequired }
  } else if (!/^[a-z0-9-]+$/.test(form.name.trim())) {
    problems.name = {
      type: 'invalid',
      message: copy.cacheNameInvalid
    }
  }
  if (form.edgeBehavior === 'override' && form.edgeMaxAge < 60) {
    problems.edgeMaxAge = {
      type: 'invalid',
      message: copy.cacheEdgeMaxAgeTooShort
    }
  }
  if (varies(form.queryStringBehavior) && !form.queryStringFields.trim()) {
    problems.queryStringFields = {
      type: 'required',
      message: copy.cacheQueryStringFieldsRequired
    }
  }
  if (varies(form.cookieBehavior) && !form.cookieNames.trim()) {
    problems.cookieNames = { type: 'required', message: copy.cacheCookieNamesRequired }
  }
}

export function provideCacheSettings(
  copy: MaybeRefOrGetter<ResourceCopy>,
  request: SettingsRequest<CacheSettingRecord>
): CacheSettingsContext {
  const settings: CacheSettingsContext = useDeployOnSave(request, {
    toastId: 'cache-settings-deploy',
    fieldPrefix: 'cache',
    fieldOrder: ['name', 'edgeMaxAge', 'queryStringFields', 'cookieNames'],
    label: () => settings.form.name,
    check: (problems) => checkCacheSetting(settings.form, problems, toValue(copy)),
    loading: (): DeployToastText => ({
      title: toValue(copy).cacheDeployingTitle(settings.form.name),
      description: toValue(copy).cacheDeployingDescription
    }),
    success: (): DeployToastText => ({
      title: toValue(copy).cacheLiveTitle(settings.form.name),
      description: toValue(copy).cacheLiveDescription
    })
  })
  provide(CacheSettingsInjectionKey, settings)
  return settings
}

export function useCacheSettingsContext(): CacheSettingsContext {
  const context = inject(CacheSettingsInjectionKey, null)
  if (!context) throw new Error('useCacheSettingsContext must be used within CacheSettingsPage.')
  return context
}
