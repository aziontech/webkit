import { inject, type InjectionKey, type MaybeRefOrGetter, provide, toValue } from 'vue'

import type { ResourceCopy } from './edit-resource.resource-copy'
import { sampleCacheSetting } from './edit-resource.sample'
import {
  type DeployToastText,
  type FieldProblems,
  type SettingsRequest,
  useDeployOnSave,
  type UseDeployOnSaveReturn
} from './edit-resource.use-deploy-on-save'

export type CacheSettingRecord = typeof sampleCacheSetting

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
