const CODE_RUNNING_DOM_PROPERTY =
  /^([.^]|on|innerhtml$|outerhtml$|innertext$|textcontent$|srcdoc$)/i

export const isCodeRunningProperty = (key: string): boolean => CODE_RUNNING_DOM_PROPERTY.test(key)

export const safeProps = <T>(props?: Record<string, T> | null): Record<string, T> =>
  Object.fromEntries(Object.entries(props ?? {}).filter(([key]) => !isCodeRunningProperty(key)))
