<script setup>
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Select from '@aziontech/ui/select'
  import { ref } from 'vue'

  const definition = [
    { key: 'variable', label: 'Variable' },
    { key: 'operator', label: 'Operator' },
    { key: 'argument', label: 'Argument', placeholder: '/api/' }
  ]

  const variables = [
    { value: '${uri}', label: 'Request path' },
    { value: '${request_method}', label: 'Request method' },
    { value: '${host}', label: 'Host' },
    { value: '${http_user_agent}', label: 'User-Agent header' },
    { value: '${http_x_api_key}', label: 'X-Api-Key header' },
    { value: '${remote_addr}', label: 'Client IP' }
  ]

  const operators = [
    { value: 'is-equal', label: 'is equal' },
    { value: 'is-not-equal', label: 'is not equal' },
    { value: 'starts-with', label: 'starts with' },
    { value: 'matches', label: 'matches' }
  ]

  const groups = ref([
    [
      { join: null, variable: '${uri}', operator: 'starts-with', argument: '/api/' },
      { join: 'and', variable: '${request_method}', operator: 'is-equal', argument: 'POST' },
      {
        join: 'or',
        variable: '${http_user_agent}',
        operator: 'matches',
        argument: 'curl|python-requests'
      }
    ],
    [
      { join: null, variable: '${host}', operator: 'is-equal', argument: 'admin.example.com' },
      {
        join: 'and',
        variable: '${remote_addr}',
        operator: 'is-not-equal',
        argument: '192.0.2.0/24'
      }
    ]
  ])

  const newItem = () => ({ join: null, variable: '${uri}', operator: 'is-equal', argument: '' })
</script>

<template>
  <AttributeEditor
    v-model:groups="groups"
    join-key="join"
    :definition="definition"
    :new-item="newItem"
    :limit="10"
    :group-limit="5"
    :min-items="1"
    add-button-label="Add condition"
    remove-button-label="Remove condition"
    aria-label="Criteria"
  >
    <template #cell-variable="{ value, update }">
      <Select
        :model-value="value"
        size="medium"
        @update:model-value="update"
      >
        <Select.Trigger />
        <Select.Content>
          <Select.Item
            v-for="variable in variables"
            :key="variable.value"
            :value="variable.value"
            >{{ variable.label }}</Select.Item
          >
        </Select.Content>
      </Select>
    </template>
    <template #cell-operator="{ value, update }">
      <Select
        :model-value="value"
        size="medium"
        @update:model-value="update"
      >
        <Select.Trigger />
        <Select.Content>
          <Select.Item
            v-for="operator in operators"
            :key="operator.value"
            :value="operator.value"
            >{{ operator.label }}</Select.Item
          >
        </Select.Content>
      </Select>
    </template>
  </AttributeEditor>
</template>
