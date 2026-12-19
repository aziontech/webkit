<script setup>
  import CodeEditor from '@aziontech/ui/code-editor'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const code = ref(`export default async function handler(request) {
  const url = new URL(request.url
  return new Response(url.pathname)
}
`)

  const markers = [{ line: 2, severity: 'danger', message: 'Missing closing parenthesis.' }]
</script>

<template>
  <Field invalid>
    <Field.Label>Function code</Field.Label>
    <CodeEditor
      v-model="code"
      language="javascript"
      :markers="markers"
      height="10rem"
    />
    <Field.Error>Fix the error on line 2 before you save.</Field.Error>
  </Field>
</template>
