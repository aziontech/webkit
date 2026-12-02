import base from './vitest.config'

const browser = (process.env.BROWSER || 'firefox') as 'chromium' | 'firefox' | 'webkit'
base.test!.browser!.instances = [{ browser }]
if (browser === 'webkit' && process.env.CI) base.test!.maxWorkers = 1
export default base
