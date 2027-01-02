export interface AiChatThreadActionEmits {
  /** Snoozes the thread, or wakes it when it is snoozed. */
  snooze: [event: MouseEvent | KeyboardEvent, id: string]
  /** Settles the thread, or reopens it when it is settled. */
  settle: [event: MouseEvent | KeyboardEvent, id: string]
  /** Discards the thread's unsent draft. */
  discard: [event: MouseEvent | KeyboardEvent, id: string]
}
