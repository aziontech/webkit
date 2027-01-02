<script setup>
  import CodeEditor from '@aziontech/ui/code-editor'
  import Field from '@aziontech/ui/field'

  const code = `export default async function handler(request) {
  const url = new URL(request.url)
  const country = request.headers.get('x-country') ?? 'US'
  const cacheKey = \`\${url.pathname}?country=\${country}\`
  const cached = await caches.default.match(cacheKey)
  if (cached) return cached
  const response = await fetch(request)
  await caches.default.put(cacheKey, response.clone())
  return response
}
`
</script>

<template>
  <Field disabled>
    <Field.Label>Function code</Field.Label>
    <CodeEditor
      :model-value="code"
      language="javascript"
      height="8rem"
    />
    <Field.Description>The function is locked while a deployment runs.</Field.Description>
  </Field>
</template>
