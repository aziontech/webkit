<script setup>
  import PromptInput from '@aziontech/ui/prompt-input'
  import { onBeforeUnmount, ref } from 'vue'

  const prompt = ref('Explain the errors in these logs')
  const files = ref([
    {
      file: {
        name: 'access-log-production-2026-12-14T09-00.txt',
        size: 182000,
        type: 'text/plain'
      }
    },
    {
      file: { name: 'checkout-latency-dashboard-screenshot.png', size: 940000, type: 'image/png' }
    },
    {
      file: { name: 'request-trace-checkout-web.json', size: 64000, type: 'application/json' },
      error: 'The upload failed. Remove the file and attach it again.'
    },
    {
      file: { name: 'firewall-rules-export.json', size: 12000, type: 'application/json' },
      loading: true,
      progress: 40
    }
  ])
  const lastRefused = ref('')
  const timers = []

  function attach(next) {
    const added = next.filter((item) => !files.value.includes(item))
    files.value = next.map((item) => (added.includes(item) ? { ...item, loading: true } : item))
    timers.push(
      setTimeout(() => {
        files.value = files.value.map((item) => (item.loading ? { file: item.file } : item))
      }, 1200)
    )
  }

  function refuse(_event, payload) {
    lastRefused.value = payload.files.map((file) => file.name).join(', ')
  }

  function send() {
    prompt.value = ''
    files.value = []
    lastRefused.value = ''
  }

  onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <PromptInput
      v-model="prompt"
      :files="files"
      accept=".txt,.log,.json,image/*"
      :max-files="5"
      :max-file-size="10485760"
      @update:files="attach"
      @reject="refuse"
      @submit="send"
    >
      <template #actions>
        <PromptInput.AttachButton />
      </template>
      <template #hint>
        Up to 5 logs, JSON files or images, 10 MB each. Pick, drop or paste them.
        <span v-if="lastRefused">Not added: {{ lastRefused }}.</span>
      </template>
    </PromptInput>
  </div>
</template>
