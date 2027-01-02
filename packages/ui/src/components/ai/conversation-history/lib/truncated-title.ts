export const isTruncated = (label: HTMLElement | null): boolean =>
  label !== null && label.scrollWidth > label.clientWidth
