import type { InjectionKey } from 'vue'

import type { ToastStore } from './composables/use-toast-store'

export type ToastContext = ToastStore

export const ToastInjectionKey: InjectionKey<ToastContext> = Symbol('Toast')
