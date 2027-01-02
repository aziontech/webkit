declare module 'monaco-editor/editor/standalone/common/themes.js' {
  interface MonacoBaseTheme {
    base: string
    inherit: boolean
    rules: { token: string; foreground?: string; fontStyle?: string }[]
    colors: Record<string, string>
  }
  export const vs: MonacoBaseTheme
  export const vs_dark: MonacoBaseTheme
  export const hc_black: MonacoBaseTheme
  export const hc_light: MonacoBaseTheme
}
