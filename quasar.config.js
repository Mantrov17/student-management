import { defineConfig } from '#q-app/wrappers'

export default defineConfig(() => ({
  boot: [],
  css: ['app.scss'],
  extras: ['roboto-font', 'material-icons'],
  build: {
    vueRouterMode: 'hash',
    publicPath: process.env.PUBLIC_PATH || '/',
    env: {
      API_URL: process.env.API_URL?.trim() || 'http://127.0.0.1:3000'
    }
  },
  devServer: {
    open: true
  },
  framework: {
    config: {},
    lang: 'ru',
    plugins: ['Notify', 'Dialog']
  },
  animations: []
}))
