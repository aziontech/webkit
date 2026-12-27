/** One file of an uploaded project. */
export interface DeployUploadFile {
  /** The path inside the folder. */
  path: string
  /** Its size in bytes. */
  bytes: number
  /** Glyph class of its row; left out, a file. */
  glyph?: string
}

/** One text setting of the deploy form. */
export interface DeployFormSetting {
  /** The key its value is kept under. */
  name: string
  /** The field label, also named in its required message. */
  label: string
  /** The field placeholder. */
  placeholder: string
  /** The guidance under the field. */
  description: string
  /** Deploy flags the field while it is empty. */
  required: boolean
  /** The value the field starts with. */
  defaultValue: string
}

/** One environment variable the template asks for. */
export interface DeployFormVariable {
  /** The key its value is kept under. */
  name: string
  /** The variable name, shown in the locked Key field. */
  variable: string
  /** The placeholder of the Value field. */
  placeholder: string
  /** Deploy flags the variable while its value is empty. */
  required: boolean
  /** The value is hidden until Show value is pressed. */
  secret: boolean
}

/** One service the project can deploy to. */
export interface DeployTemplateService {
  /** The key the pick is kept under. */
  value: string
  /** The service name. */
  label: string
  /** The domain it serves. */
  description: string
}
