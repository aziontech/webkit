<script setup lang="ts">
  import FieldDescription from '@aziontech/ui/field-description'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import InputGroupAddon from '@aziontech/ui/input-group-addon'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import MultiSelect from '@aziontech/ui/multi-select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import { useVariablesFormContext } from './edit-variables.use-variables-form'
  import { VARIABLES_COPY, type VariablesCopy } from './edit-variables.variables-copy'
  import { scopeDisplay, setScopeEnabled, visibleScopeOptions } from './edit-variables.variables-scope'

  export interface VariablesScopeGroupProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VariablesCopy>
  }

  const props = withDefaults(defineProps<VariablesScopeGroupProps>(), { labels: () => ({}) })

  const { formId, scopes, scopeError } = useVariablesFormContext()
  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))
</script>

<template>
  <SettingsGroup
    :label="copy.scopeSection"
    :hint="copy.scopeHint"
  >
    <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
      <div
        v-for="scope in scopes"
        :key="scope.type"
        class="flex min-w-0 flex-col gap-(--spacing-xs)"
      >
        <InputGroupRoot
          size="large"
          :required="scope.enabled && scope.type !== 'global'"
          :invalid="scopeError(scope)"
        >
          <InputGroupAddon>
            <span class="sm:w-20">{{ scope.label }}</span>
          </InputGroupAddon>
          <span
            v-if="scope.type === 'global'"
            class="flex h-full min-w-0 flex-1 items-center bg-(--bg-canvas) px-(--spacing-md) text-label-sm text-(--text-default)"
          >
            {{ copy.scopeEntireAccount }}
          </span>
          <div
            v-else
            class="h-full min-w-0 flex-1"
          >
            <MultiSelect
              v-model="scope.ids"
              size="large"
              :placeholder="scope.placeholder"
              :display-value="scopeDisplay(copy, scope)"
              :disabled="!scope.enabled"
              :required="scope.enabled && scope.type !== 'global'"
              :invalid="scopeError(scope)"
            >
              <MultiSelect.Trigger
                :aria-label="scope.placeholder"
                :aria-describedby="scopeError(scope) ? formId + '-scope-' + scope.type : undefined"
              />
              <MultiSelect.Content>
                <template #search>
                  <Input
                    v-model="scope.query"
                    size="small"
                    :placeholder="copy.scopeSearch"
                    :aria-label="copy.scopeSearch"
                  >
                    <template #leading>
                      <i
                        class="az az-search"
                        aria-hidden="true"
                      />
                    </template>
                  </Input>
                </template>
                <MultiSelect.Item
                  v-for="option in visibleScopeOptions(scope)"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </MultiSelect.Item>
              </MultiSelect.Content>
            </MultiSelect>
          </div>
          <InputGroupAddon>
            <Switch
              :model-value="scope.enabled"
              :disabled="scope.type === 'global'"
              :aria-label="copy.scopeEnable(scope.label)"
              @update:model-value="(value) => setScopeEnabled(scopes, scope, value)"
            />
          </InputGroupAddon>
        </InputGroupRoot>
        <FieldDescription v-if="scope.type === 'global'">{{
          copy.scopeGlobalHint
        }}</FieldDescription>
        <FieldError
          v-if="scopeError(scope)"
          :id="formId + '-scope-' + scope.type"
          >{{ copy.scopeMissing }}</FieldError
        >
      </div>
    </div>
  </SettingsGroup>
</template>
