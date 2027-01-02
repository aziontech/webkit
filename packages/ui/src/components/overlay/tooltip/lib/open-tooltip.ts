let closeOpen: (() => void) | null = null

export function claimOpenTooltip(close: () => void): void {
  if (closeOpen && closeOpen !== close) closeOpen()
  closeOpen = close
}

export function releaseOpenTooltip(close: () => void): void {
  if (closeOpen === close) closeOpen = null
}
