const CODE_RUNNING_DOM_PROPERTY = /^(on|innerhtml$|outerhtml$|innertext$|textcontent$|srcdoc$)/i

export const safeProps = (props: Record<string, unknown> = {}): Record<string, unknown> =>
  Object.fromEntries(Object.entries(props).filter(([key]) => !CODE_RUNNING_DOM_PROPERTY.test(key)))
