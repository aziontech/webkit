<script setup>
  import AgentQuestion from '@aziontech/ui/agent-question'
  import { computed, ref } from 'vue'

  const questions = [
    {
      title: 'Which environment should the new `waf-rules` set go to?',
      description: 'The rule set exists in both workloads. I can copy it to the other one later.',
      options: [
        { value: 'staging', label: 'Staging', description: 'Preview traffic only.' },
        { value: 'production', label: 'Production', description: 'Serves live traffic.' }
      ]
    },
    {
      title: 'Which paths should the rules protect?',
      description: 'Pick every path that takes form posts or sign-ins.',
      multiple: true,
      options: [
        { value: 'login', label: '/login', description: 'Sign-in and password reset.' },
        { value: 'checkout', label: '/checkout', description: 'Cart and payment forms.' },
        { value: 'api', label: '/api', description: 'Calls from the mobile app.' }
      ]
    },
    {
      title: 'What should happen to a request the rules block?',
      options: [
        { value: 'deny', label: 'Deny it', description: 'Answer with 403 and log the request.' },
        { value: 'log', label: 'Only log it', description: 'Let it through and log the match.' }
      ]
    }
  ]

  const index = ref(0)
  const answers = ref(questions.map((question) => (question.multiple ? [] : '')))
  const status = ref('pending')
  const question = computed(() => questions[index.value])
  const last = computed(() => index.value === questions.length - 1)

  function next() {
    if (last.value) status.value = 'success'
    else index.value += 1
  }
</script>

<template>
  <div class="w-full max-w-(--container-xl)">
    <AgentQuestion
      :key="index"
      v-model="answers[index]"
      :title="question.title"
      :description="question.description ?? ''"
      :options="question.options"
      :multiple="question.multiple ?? false"
      :question-number="index + 1"
      :question-count="questions.length"
      :status="status"
      :submit-label="last ? 'Apply rules' : 'Next'"
      skippable
      @previous="index -= 1"
      @submit="next"
      @skip="last ? (status = 'skipped') : next()"
    />
  </div>
</template>
