import { fileURLToPath, URL } from 'node:url'

import https from 'node:https'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

const BROWSER_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'

let yfCookies = ''

function fetchYFSession() {
  return new Promise((resolve) => {
    const req = https.request({
      hostname: 'finance.yahoo.com',
      path: '/',
      maxHeaderSize: 65536,
      headers: { 'User-Agent': BROWSER_UA, 'Accept': 'text/html' },
    }, (res) => {
      yfCookies = (res.headers['set-cookie'] ?? []).map(c => c.split(';')[0]).join('; ')
      res.resume()
      resolve()
    })
    req.on('error', resolve)
    req.end()
  })
}

export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    {
      name: 'yahoo-finance-session',
      configureServer() { fetchYFSession() },
    },
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    proxy: {
      '/api/yahoo': {
        target: 'https://query2.finance.yahoo.com',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/api\/yahoo/, ''),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            proxyReq.setHeader('User-Agent', BROWSER_UA)
            proxyReq.setHeader('Referer', 'https://finance.yahoo.com/')
            proxyReq.setHeader('Accept-Language', 'zh-TW,zh;q=0.9,en;q=0.8')
            if (yfCookies) proxyReq.setHeader('Cookie', yfCookies)
          })
          proxy.on('proxyRes', (proxyRes) => {
            const setCookies = proxyRes.headers['set-cookie'] ?? []
            if (setCookies.length) {
              yfCookies = setCookies.map(c => c.split(';')[0]).join('; ')
            }
          })
        },
      },
      '/api/twse': {
        target: 'https://openapi.twse.com.tw',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/api\/twse/, ''),
      },
      '/api/tpex': {
        target: 'https://www.tpex.org.tw',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/api\/tpex/, ''),
      },
    },
  },
})
