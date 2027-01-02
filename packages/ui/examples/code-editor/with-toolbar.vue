<script setup>
  import Button from '@aziontech/ui/button'
  import CodeEditor from '@aziontech/ui/code-editor'
  import Kbd from '@aziontech/ui/kbd'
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
    @submit="run"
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
        class="order-last min-w-0 flex-1 basis-full truncate text-body-xs text-(--text-muted) sm:order-none sm:basis-0"
      >
        {{ active === 'code' ? 'JavaScript, running on request' : 'Defaults for each instance' }}
      </span>
      <span
        :class="
          output
            ? 'order-last min-w-0 flex-1 basis-full truncate text-body-xs text-(--text-default) sm:order-none sm:basis-0'
            : 'sr-only'
        "
        role="status"
        >{{ output }}</span
      >
      <Button
        variant="secondary"
        size="small"
        icon="az az-play"
        class="ms-auto"
        @click="run"
      >
        Run
        <Kbd
          meta
          key-name="enter"
          size="small"
          aria-hidden="true"
        />
      </Button>
    </template>
  </CodeEditor>
</template>
