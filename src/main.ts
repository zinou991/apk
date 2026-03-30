import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './style.css'
import { useSettingsStore } from '@/stores/settings'
import { useCurrencyStore } from '@/stores/currency'
import { useDatabaseStore } from '@/stores/database'
import { useRemindersStore } from '@/stores/reminders'

async function bootstrap() {
  const app = createApp(App)
  const pinia = createPinia()
  app.use(pinia)
  app.use(router)

  // Pre-load settings, currency rates, database and reminders to avoid UI flashes
  const settings = useSettingsStore(pinia)
  const currency = useCurrencyStore(pinia)
  const db = useDatabaseStore(pinia)
  const reminders = useRemindersStore(pinia)

  settings.loadSettings()
  await currency.loadRates()
  await db.initDatabase()
  
  // Initialize reminders (loads from storage and schedules notifications)
  try {
    await reminders.loadReminders()
  } catch (error) {
    console.warn('Error initializing reminders:', error)
  }

  app.mount('#app')

  // Register service worker in production builds (enables PWA & offline caching)
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    try {
      await navigator.serviceWorker.register('/sw.js')
      // console.log('Service worker registered')
    } catch (e) {
      console.warn('Service worker registration failed', e)
    }
  }
}

bootstrap()