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

  const docs = [
    {
      title: 'Cache settings',
      href: 'https://www.azion.com/en/documentation/',
      description: 'How query strings, cookies and headers shape the cache key.',
      site: 'Azion',
      icon: 'az az-azion text-(--primary)'
    },
    {
      title: 'Real-Time Purge',
      href: 'https://www.azion.com/en/documentation/',
      description: 'Removes a cached object from every data center in a few seconds.',
      site: 'Azion',
      icon: 'az az-azion text-(--primary)'
    },
    {
      title: 'aziontech/azion: the Azion command line',
      href: 'https://github.com/aziontech/azion',
      description: 'Purge URLs, wildcards and cache keys from a terminal.',
      site: 'GitHub',
      icon: 'az az-github'
    },
    {
      title: 'HTTP Caching (RFC 9111)',
      href: 'https://www.w3.org/Protocols/',
      description: 'How caches store responses and when they must ask the origin again.',
      publisher: 'World Wide Web Consortium'
    },
    {
      title: 'Cache-Control',
      href: 'https://www.npmjs.com/package/cache-control',
      cited: false
    }
  ]
  const settings = JSON.stringify({ cache_by_query_string: 'all', ttl: 3600 }, null, 2)
  const rules = JSON.stringify(
    {
      cache_by_query_string: 'allowlist',
      query_string_fields: ['page', 'lang'],
      browser_cache_ttl: 3600,
      edge_cache_ttl: 86400
    },
    null,
    2
  )
  const environments = [
    { value: 'staging', label: 'Staging', description: 'Preview traffic only.' },
    { value: 'production', label: 'Production', description: 'Serves live traffic.' }
  ]
  const purgeAnswers = [
    { text: 'Purge the paths from Cache, then Purge: choose URL, paste the paths and confirm.' },
    {
      text: 'Purge from the command line, so a deploy can run it. A wildcard such as `/assets/*` clears every match in one request.',
      command: 'azion purge urls --urls https://www.example.com/search'
    }
  ]

  const replies = [
    {
      reasoning: [
        'Reading the cache settings of storefront.',
        'Query strings are part of the cache key.'
      ],
      tool: {
        name: 'get_cache_settings',
        title: 'Reading the cache settings of storefront',
        output: settings
      },
      text: 'Every `utm_source` value creates a new cache key [1]. Set Cache by query string to Allowlist and keep only `page` and `lang`.'
    },
    {
      activity: ['Finding the search pages', 'Purging 3 paths', 'Checking the hit ratio'],
      text: 'Purged `/search`, `/search/results` and `/search/suggest` [2]. The hit ratio is back to 91%.'
    },
    {
      text: 'Yes. The certificate of `shop.example.com` renews on its own 30 days before it expires, on 14 January.'
    }
  ]

  const thread = ref([
    { id: 1, from: 'user', text: 'Which domains does storefront answer on?', time: '10:02' },
    {
      id: 2,
      from: 'assistant',
      text: 'storefront answers on `www.example.com` and `shop.example.com`.'
    },
    { id: 3, from: 'user', text: 'Is the certificate of shop.example.com valid?', time: '10:04' },
    { id: 4, from: 'assistant', text: 'Yes, it is a valid Let’s Encrypt certificate.' },
    { id: 5, from: 'user', text: 'Why did the cache hit ratio drop this week?', time: '10:11' },
    { id: 6, from: 'assistant', ...replies[0], duration: 6, sources: docs },
    { id: 7, from: 'user', text: 'Purge the search pages.', time: '10:15' },
    { id: 8, from: 'assistant', ...replies[1], sources: docs, done: 3 },
    { id: 9, from: 'user', text: 'Write cache rules that keep only page and lang.', time: '10:18' },
    {
      id: 10,
      from: 'assistant',
      reasoning: ['Two query fields change the page: page and lang.', 'Images can stay a day.'],
      duration: 4,
      artifact: true,
      text: 'Here are the rules. Every other query field is left out of the cache key, so `utm_source` no longer splits it.'
    },
    { id: 11, from: 'user', text: 'Deploy them to production.', time: '10:21' },
    {
      id: 12,
      from: 'assistant',
      approval: 'pending',
      text: ''
    },
    {
      id: 13,
      from: 'user',
      text: 'Is our plan enough for the Black Friday traffic?',
      time: '10:30'
    },
    {
      id: 14,
      from: 'assistant',
      agents: [
        {
          name: 'analyst',
          title: 'Reading last year’s Black Friday traffic',
          description: 'Peak of 48,000 requests a second at 21:00.',
          duration: 38
        },
        {
          name: 'researcher',
          title: 'Comparing the plans',
          description: 'Read the limits of each plan.',
          duration: 26
        }
      ],
      text: 'Yes. Last year’s peak was 48,000 requests a second [1], and your plan has no request limit. Turn on Real-Time Purge before the sale so price changes reach every data center in seconds [2].',
      sources: docs
    },
    { id: 15, from: 'user', text: 'Add a WAF to the sign-in page.', time: '10:36' },
    {
      id: 16,
      from: 'assistant',
      question: 'production',
      text: 'The WAF now protects `/login` on production. It blocks and logs every match.'
    },
    { id: 17, from: 'user', text: 'How do I purge one page?', time: '10:40' },
    { id: 18, from: 'assistant', versions: purgeAnswers, branch: 1, text: '' }
  ])
  const suggestions = [
    { id: 'renew', label: 'Can the certificate renew on its own?' },
    { id: 'ttl', label: 'What TTL should my images use?' }
  ]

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
