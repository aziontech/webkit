import '@aziontech/icons'
import './azion-ui.css'

import { ToastPlugin } from '@aziontech/ui/toast'
import { createApp } from 'vue'

import App from './App.vue'
import router from './router'

createApp(App).use(router).use(ToastPlugin).mount('#app')
