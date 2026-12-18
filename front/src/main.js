
import './assets/main.css'

import { createApp } from 'vue'
import router from './router'
import App from './App.vue'
import { API_URL } from './api'
import i18n from './i18n'

const app = createApp(App)

app.use(router)
app.use(i18n)

async function init()
{
    try
    {
        const response = await fetch(`${API_URL}/users/me`,
        {
            method: 'GET',
            credentials: 'include'
        })

        if (response.ok)
        {
            const data = await response.json()

            if (['en', 'fr', 'es'].includes(data.language))
            {
                i18n.global.locale.value = data.language
            }
        }
    }
    catch (error)
    {
        console.error('Unable to retrieve user language:', error)
    }

    app.mount('#app')
}

init()
