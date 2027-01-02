import { useAnnouncer } from '@aziontech/ui/use-announcer'

/** How the list reads a message out through the page announcer. */
export interface UseRuleListAnnouncementReturn {
  /** Reads a message out, even when it repeats. */
  announce: (text: string) => void
}

export function useRuleListAnnouncement(): UseRuleListAnnouncementReturn {
  const { announce } = useAnnouncer()
  return { announce }
}
