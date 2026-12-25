import type { SchemaFormSchema } from '@aziontech/ui/schema-form'

/** A function an instance can run. */
export interface FunctionInstanceFunction {
  /** The function id, sent as the instance's `functionId`. */
  value: string
  /** The function name. */
  label: string
  /** The runtime, shown under the Function select. */
  runtime: string
  /** The JSON schema of its arguments; its properties become the fields. Left out, or with no properties, the arguments are JSON only. */
  schema?: SchemaFormSchema
}

/** A function instance of the resource. */
export interface FunctionInstanceRecord {
  /** The instance id; empty for a new instance. */
  id: string
  /** How the instance is listed. */
  name: string
  /** The function it runs. */
  functionId: string
  /** The arguments it passes. */
  args: Record<string, unknown>
}

export const hasSchemaFields = (fn: FunctionInstanceFunction | undefined) =>
  Object.keys(fn?.schema?.properties ?? {}).length > 0
