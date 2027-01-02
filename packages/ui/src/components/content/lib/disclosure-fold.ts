export const DISCLOSURE_FOLD = {
  enterActiveClass:
    'transition-all duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    '*:transition-opacity *:duration-fast-02 *:ease-productive-entrance *:motion-reduce:transition-none',
  enterFromClass: 'grid-rows-[0fr] *:opacity-0',
  enterToClass: 'grid-rows-[1fr] *:opacity-100',
  leaveActiveClass:
    'transition-all duration-fast-02 ease-productive-exit motion-reduce:transition-none ' +
    '*:transition-opacity *:duration-fast-02 *:ease-productive-exit *:motion-reduce:transition-none',
  leaveFromClass: 'grid-rows-[1fr] *:opacity-100',
  leaveToClass: 'grid-rows-[0fr] *:opacity-0'
} as const
