<script setup>
  import AgentActivity from '@aziontech/ui/agent-activity'
  import AgentQuestion from '@aziontech/ui/agent-question'
  import ArtifactPreview from '@aziontech/ui/artifact-preview'
  import ChatMessage from '@aziontech/ui/chat-message'
  import CodeBlock from '@aziontech/ui/code-block'
  import Conversation from '@aziontech/ui/conversation'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PromptInput from '@aziontech/ui/prompt-input-root'
  import Reasoning from '@aziontech/ui/reasoning'
  import ResponseBranches from '@aziontech/ui/response-branches'
  import Sources from '@aziontech/ui/sources'
  import StreamingResponse from '@aziontech/ui/streaming-response'
  import SubagentCard from '@aziontech/ui/subagent-card'
  import SuggestionGroup from '@aziontech/ui/suggestion-group'
  import ToolApproval from '@aziontech/ui/tool-approval'
  import ToolCall from '@aziontech/ui/tool-call'
  import { onBeforeUnmount, ref } from 'vue'

  import data from './long-thread.json'

  const { docs, environments, purgeAnswers, replies, suggestions } = data
  const rules = JSON.stringify(data.rules, null, 2)
  const thread = ref(
    data.thread.map(({ reply, withSources, withVersions, ...message }) => ({
      ...message,
      ...(reply === undefined ? {} : replies[reply]),
      ...(withSources ? { sources: docs } : {}),
      ...(withVersions ? { versions: purgeAnswers } : {})
    }))
  )
  const clock = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit' })
  const prompt = ref('')
  const status = ref('ready')
  const feedback = ref({})
  let turn = 0
  let timer

  function approve(message, approved) {
    message.approval = approved ? 'approved' : 'denied'
    message.text = approved
      ? 'Deployed the cache rules to production. The previous version stays available for rollback.'
      : 'I did not deploy the rules. They stay in the draft.'
  }

  function stop() {
    clearInterval(timer)
    clearTimeout(timer)
    status.value = 'ready'
    const last = thread.value.at(-1)
    if (last?.from !== 'assistant' || !last.phase || last.phase === 'done') {
      if (last?.loading)
        Object.assign(last, { loading: false, stopped: true, text: 'You stopped this response.' })
      return
    }
    const stopped = last.phase !== 'write'
    Object.assign(last, { phase: 'done', stopped, text: last.text || 'You stopped this response.' })
  }

  function after(ms, next) {
    timer = setTimeout(next, ms)
  }

  function write(message, full) {
    message.phase = 'write'
    let index = 0
    timer = setInterval(() => {
      index = Math.min(full.length, index + 3)
      message.text = full.slice(0, index)
      message.done = Math.min(message.activity?.length ?? 0, Math.ceil((index / full.length) * 3))
      if (index >= full.length) stop()
    }, 30)
  }

  function answer(message, reply) {
    Object.assign(message, {
      ...reply,
      text: '',
      loading: false,
      phase: 'think',
      sources: docs,
      done: 0
    })
    status.value = 'streaming'
    after(reply.reasoning ? 1400 : 0, () => {
      message.phase = 'tool'
      after(reply.tool ? 1200 : 0, () => write(message, reply.text))
    })
  }

  function send(text) {
    if (!text.trim() || status.value !== 'ready') return
    const reply = replies[turn++ % replies.length]
    thread.value.push({ id: Date.now(), from: 'user', text, time: clock.format(new Date()) })
    thread.value.push({ id: Date.now() + 1, from: 'assistant', loading: true, text: '' })
    prompt.value = ''
    status.value = 'pending'
    after(1000, () => answer(thread.value.at(-1), reply))
  }

  const steps = (message) =>
    message.activity.map((title, index) => ({
      key: title,
      title,
      status:
        index < message.done
          ? 'success'
          : index === message.done && message.phase === 'write'
            ? 'running'
            : 'pending'
    }))

  onBeforeUnmount(stop)
</script>

<template>
  <div class="flex h-[40rem] w-full flex-col">
    <Conversation>
      <template
        v-for="message in thread"
        :key="message.id"
      >
        <ChatMessage
          key="user"
          v-if="message.from === 'user'"
          from="user"
          :timestamp="message.time"
        >
          {{ message.text }}
          <template #actions>
            <ChatMessage.Actions copyable />
          </template>
        </ChatMessage>
        <ChatMessage
          key="assistant"
          v-else
          :status="
            message.loading
              ? 'pending'
              : message.phase && message.phase !== 'done'
                ? 'streaming'
                : 'success'
          "
        >
          <div
            v-if="!message.loading"
            class="flex flex-col gap-(--spacing-sm)"
          >
            <Reasoning
              v-if="message.reasoning"
              :streaming="message.phase === 'think'"
              :duration="message.duration"
            >
              <p
                v-for="line in message.reasoning"
                :key="line"
              >
                {{ line }}
              </p>
            </Reasoning>
            <ToolCall
              v-if="
                message.tool && message.phase !== 'think' && !(message.stopped && !message.text)
              "
              :name="message.tool.name"
              :title="message.tool.title"
              :status="
                message.phase === 'tool' ? 'running' : message.stopped ? 'canceled' : 'success'
              "
            >
              <template #output>
                <CodeBlock
                  :code="message.tool.output"
                  language="json"
                  :show-line-numbers="false"
                  show-label
                />
              </template>
            </ToolCall>
            <AgentActivity
              v-if="message.activity"
              :steps="steps(message)"
            />
            <SubagentCard
              v-for="agent in message.agents ?? []"
              :key="agent.name"
              :name="agent.name"
              :title="agent.title"
              :description="agent.description"
              :duration="agent.duration"
              status="success"
            />
            <AgentQuestion
              v-if="message.question"
              v-model="message.question"
              title="Which environment should the WAF protect?"
              :options="environments"
              status="success"
            />
            <ToolApproval
              v-if="message.approval"
              title="Allow `azion deploy --env production`?"
              description="Deploys the new cache rules of storefront to production."
              approve-label="Deploy"
              :status="message.approval"
              @approve="approve(message, true)"
              @deny="approve(message, false)"
            >
              <KeyValueList aria-label="Command to run">
                <KeyValueList.Item label="Command">
                  <code>azion deploy --env production</code>
                </KeyValueList.Item>
                <KeyValueList.Item label="Workload">storefront</KeyValueList.Item>
              </KeyValueList>
            </ToolApproval>
            <ResponseBranches
              v-if="message.versions"
              v-model="message.branch"
              :count="message.versions.length"
            >
              <template #default="{ index }">
                <div class="flex flex-col gap-(--spacing-sm)">
                  <StreamingResponse :content="message.versions[index].text" />
                  <ArtifactPreview
                    v-if="message.versions[index].command"
                    title="purge-search.sh"
                    description="Purges the search page of storefront"
                    meta="Shell"
                    icon="az az-terminal"
                    :copy-value="message.versions[index].command"
                  >
                    <CodeBlock
                      :code="message.versions[index].command"
                      language="bash"
                      :show-line-numbers="false"
                      :copyable="false"
                      :bordered="false"
                    />
                  </ArtifactPreview>
                </div>
              </template>
            </ResponseBranches>
            <StreamingResponse
              v-if="message.text || message.phase === 'write'"
              :content="message.text"
              :streaming="message.phase === 'write'"
              :sources="message.sources ?? []"
            />
            <ArtifactPreview
              v-if="message.artifact"
              title="cache-rules.json"
              description="Cache settings for storefront"
              meta="1 KB, JSON"
              icon="az az-code"
              :copy-value="rules"
            >
              <CodeBlock
                :code="rules"
                language="json"
                :show-line-numbers="false"
                :copyable="false"
                :bordered="false"
              />
            </ArtifactPreview>
            <Sources
              v-if="message.sources && (!message.phase || message.phase === 'done')"
              :items="message.sources"
            />
          </div>
          <template #actions>
            <ChatMessage.Actions
              v-model:feedback="feedback[message.id]"
              copyable
              show-feedback
            />
          </template>
        </ChatMessage>
      </template>
      <SuggestionGroup
        v-if="status === 'ready'"
        :items="suggestions"
        aria-label="Follow-up questions"
        @select="(event, item) => send(item.label)"
      />
      <template #composer>
        <PromptInput
          v-model="prompt"
          :status="status"
          aria-label="Ask the AI assistant"
          @submit="(event, payload) => send(payload.value)"
          @stop="stop"
        />
      </template>
    </Conversation>
  </div>
</template>
