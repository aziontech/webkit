<script setup>
  import ArtifactPreview from '@aziontech/ui/artifact-preview'
  import CodeBlock from '@aziontech/ui/code-block'
  import StreamingResponse from '@aziontech/ui/streaming-response'

  const content = [
    '## Purge one URL',
    '',
    'Use **Real-Time Purge** when one object changed at the origin. Purges by `URL` take effect in a few seconds.',
    '',
    '1. Open Real-Time Purge from the products menu.',
    '2. Choose *URL* as the purge type.',
    '   - `URL` removes one object.',
    '   - `Wildcard` removes everything under a path.',
    '3. Paste the address and select Purge.',
    '',
    '| Purge type | When to use it |',
    '| --- | --- |',
    '| URL | One object changed |',
    '| Wildcard | A folder changed |',
    '',
    '> A purge does not change the origin. Update the file there first.',
    '',
    'The same purge from the CLI:'
  ].join('\n')
  const command = 'azion purge urls --urls https://www.example.com/styles.css'
</script>

<template>
  <div class="flex w-full max-w-(--container-3xl) flex-col gap-(--spacing-sm)">
    <StreamingResponse :content="content" />
    <ArtifactPreview
      title="purge-styles.sh"
      description="Purges the stylesheet of www.example.com"
      meta="Shell"
      icon="az az-terminal"
      :copy-value="command"
    >
      <CodeBlock
        :code="command"
        language="bash"
        :show-line-numbers="false"
        :copyable="false"
        :bordered="false"
      />
    </ArtifactPreview>
  </div>
</template>
