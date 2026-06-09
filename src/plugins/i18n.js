import { createI18n } from 'vue-i18n'
import zhTW from '../locales/zhTW.js'
import en from '../locales/en.js'

export const i18n = createI18n({
  legacy: false,
  locale: 'zhTW',
  fallbackLocale: 'en',
  messages: {
    zhTW,
    en,
  },
})
