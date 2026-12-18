import { createI18n } from 'vue-i18n'

const files = import.meta.glob('./locales/*.json', { eager: true, import: 'default' })

const messages = {}
for (const path in files)
	messages[path.match(/([\w-]+)\.json$/)[1]] = files[path]

const i18n = createI18n({
	legacy: false,
	locale: 'en',
	fallbackLocale: 'en',
	messages,
})

export default i18n
