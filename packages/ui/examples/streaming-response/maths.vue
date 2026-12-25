<script setup>
  import StreamingResponse from '@aziontech/ui/streaming-response'

  const content = [
    'The cache hit ratio is the share of requests served from the edge: $h = \\frac{hits}{requests}$.',
    '',
    'With $10^6$ requests and $940\\,000$ hits, the ratio is:',
    '',
    '$$',
    'h = \\frac{940\\,000}{1\\,000\\,000} = 0.94',
    '$$',
    '',
    'Each point of hit ratio removes \\(\\frac{1}{100}\\) of the origin load.'
  ].join('\n')
</script>

<template>
  <div class="w-full max-w-(--container-xl)">
    <StreamingResponse :content="content" />
  </div>
</template>
