export const opensNewTab = (event: Event): boolean =>
  event instanceof globalThis.MouseEvent &&
  (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
