# Azion UI components: AI

> Part of [Azion UI components](components.md). The components of the AI category of `@aziontech/ui`, each with what it is for. Import each from its own subpath, `@aziontech/ui/<name>`.

- [AgentActivity](components/agent-activity.md): Preview. Shows what an agent is doing while it works.
- [AgentQuestion](components/agent-question.md): Preview. A question the agent asks the reader in the middle of a run, before it can go on: pick one of a few options, type a short answer, or say yes or no.
- [AgentSetupCard](components/agent-setup-card.md): Preview. The console card that connects the coding agent a person already uses to their Azion account, in four short steps on one card.
- [ArtifactCanvas](components/artifact-canvas.md): Preview. The side panel that shows one generated artifact in full next to the conversation: a SQL file, a configuration, a table of results, a document.
- [ArtifactPreview](components/artifact-preview.md): Preview. A card for something the assistant generated: a file, a code snippet, a table, a configuration (Cloudscape artifact previews, AI Elements Artifact).
- [ChatMessage](components/chat-message.md): Preview. One message in a generative AI conversation: the content and the action row a reader uses on it, and on the reader's own prompt Copy and Edit.
- [Citation](components/citation.md): Preview. An inline reference in generated text: a small rounded chip with the mark of the source's site and the site's name, and `+N` when one marker cites several sources.
- [Conversation](components/conversation.md): Preview. The scrolling message log of a generative AI chat.
- [ConversationHistory](components/conversation-history.md): The chat list of an assistant, in a side panel or a `Drawer` on phones.
- [FeedbackReasonDialog](components/feedback-reason-dialog.md): Preview. Asks why an assistant response was not helpful, right after Bad response in `ChatMessage.Feedback`.
- [GenerativeView](components/generative-view.md): Preview. Draws a view a model wrote as data: a `GenerativeTree` rendered with real Azion UI components taken only from the generative catalog.
- [McpAppFrame](components/mcp-app-frame.md): Preview. The safe frame for an interactive widget a tool returns inside a chat answer: an MCP app such as a plan picker, a booking form or a map that a tool call rendered as HTML.
- [PromptInput](components/prompt-input.md): The composer of a generative AI chat.
- [PromptQueue](components/prompt-queue.md): Preview. Messages sent while a response is generating, waiting above the prompt input: each shows its text in send order with a button that removes it before it is sent.
- [Reasoning](components/reasoning.md): Preview. Shows the model's thinking before its response.
- [ResponseBranches](components/response-branches.md): Preview. Pages through alternative versions of one assistant response or one edited prompt.
- [ResponseLoading](components/response-loading.md): Preview. Use ResponseLoading only while a generative AI answer is being produced; never for loading product data, which uses Skeleton, Spinner or Progress.
- [Sources](components/sources.md): Preview. The sources a generative AI response drew on.
- [StreamingResponse](components/streaming-response.md): Preview. Renders a model's Markdown as it streams in (AI Elements Response / Streamdown), safely.
- [SubagentCard](components/subagent-card.md): Preview. One helper agent the main agent handed part of the work to, shown inside the conversation.
- [SuggestionGroup](components/suggestion-group.md): Preview. A group of prompts the reader can send without typing.
- [ToolApproval](components/tool-approval.md): Preview. A user-authorized action in a conversation.
- [ToolCall](components/tool-call.md): Preview. One tool or command the agent invoked, shown in the conversation.
