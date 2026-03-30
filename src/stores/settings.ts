import { defineStore } from 'pinia'
import { ref } from 'vue'
import { Theme } from '@/types'

export const useSettingsStore = defineStore('settings', () => {
  const theme = ref<Theme>('Light')
  const colorTheme = ref<string>('Light')
  const baseCurrency = ref('USD')
  const notifications = ref(false)

  function loadSettings() {
    const saved = localStorage.getItem('settings')
    if (saved) {
      const data = JSON.parse(saved)
      theme.value = data.theme || 'Light'
      colorTheme.value = data.colorTheme || 'Light'
      baseCurrency.value = data.baseCurrency || 'USD'
      notifications.value = data.notifications || false
    }
  }

  function saveSettings() {
    localStorage.setItem('settings', JSON.stringify({
      theme: theme.value,
      colorTheme: colorTheme.value,
      baseCurrency: baseCurrency.value,
      notifications: notifications.value
    }))
  }

  function setTheme(newTheme: Theme) {
    theme.value = newTheme
    saveSettings()
  }

  function setCurrency(currency: string) {
    baseCurrency.value = currency
    saveSettings()
  }

  return {
    theme,
    colorTheme,
    baseCurrency,
    notifications,
    loadSettings,
    saveSettings,
    setTheme,
    setCurrency
  }
})
