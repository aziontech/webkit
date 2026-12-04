<script setup>
  import Button from '@aziontech/ui/button'
  import CodeEditor from '@aziontech/ui/code-editor'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, ref } from 'vue'

  const documents = [
    { label: 'Code', value: 'code' },
    { label: 'Arguments', value: 'arguments' }
  ]
  const active = ref('code')
  const files = ref({
    code: `export default function handler(request, args) {
  return new Response(args.greeting)
}
`,
    arguments: `{
  "greeting": "Hello"
}
`
  })
  const value = computed({
    get: () => files.value[active.value],
    set: (next) => {
      files.value[active.value] = next
    }
  })
  const markers = computed(() =>
    active.value === 'arguments' && !value.value.includes('"greeting"')
      ? [{ line: 1, severity: 'danger', message: 'Add the greeting argument.' }]
      : []
  )

  // Run reads the arguments the function would get and shows what it answers, in the hint's place.
  const output = ref('')
  const run = () => {
    try {
      const args = JSON.parse(files.value.arguments)
      output.value = `Response: ${args.greeting ?? '(no greeting)'}`
    } catch {
      output.value = 'The arguments are not valid JSON.'
    }
  }
</script>

<template>
  <CodeEditor
    v-model="value"
    :language="active === 'code' ? 'javascript' : 'json'"
    :markers="markers"
    pad-line-numbers
    height="12rem"
    aria-label="Function editor"
  >
    <template #toolbar>
      <ToggleGroup
        v-model="active"
        :options="documents"
        size="small"
        aria-label="Editor document"
      />
      <span
        v-if="!output"
        class="min-w-0 flex-1 truncate text-body-xs text-(--text-muted)"
      >
        {{ active === 'code' ? 'JavaScript, running on request' : 'Defaults for each instance' }}
      </span>
      <span
        :class="output ? 'min-w-0 flex-1 truncate text-body-xs text-(--text-default)' : 'sr-only'"
        role="status"
        >{{ output }}</span
      >
      <Button
        label="Run"
        variant="secondary"
        size="small"
        icon="az az-play"
        @click="run"
      />
    </template>
  </CodeEditor>
</template>
