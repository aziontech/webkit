import './styles/main.css'
import '@aziontech/icons'
import 'vue3-colorpicker/style.css'

import { createApp } from 'vue'

import App from './app.vue'
import { initializeTheme } from './lib/theme'

initializeTheme()
createApp(App).mount('#app')
