<template>
  <Layout>
    <h2 class="text-3xl font-bold mb-6 dark:text-white">Settings</h2>
    
    <!-- Theme Switcher -->
    <Card title="Theme & Appearance" class="mb-6">
      <div class="space-y-4">
        <div class="p-4 card rounded">
          <p class="text-sm text-gray-600">Select a theme below. The 'Dark' theme provides the dark appearance.</p>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-5 gap-4 mt-4">
          <button
            v-for="t in themes"
            :key="t"
            @click="setColorTheme(t)"
            :class="[
              'p-4 rounded-lg border-2 transition-all hover:scale-105',
              settings.colorTheme === t 
                ? 'border-primary-500 bg-primary-50' 
                : 'border-gray-300'
            ]"
          >
            <span class="font-semibold">{{ t }}</span>
          </button>
        </div>
      </div>
    </Card>
    
    <!-- Currency Settings with DZD -->
    <Card title="Currency Settings" class="mb-6">
      <div class="space-y-4">
        <div>
          <label class="block mb-2 font-medium">Base Currency</label>
          <select 
            v-model="settings.baseCurrency"
            @change="changeCurrency"
            class="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:text-white"
          >
            <option value="USD">🇺🇸 USD - US Dollar ($)</option>
            <option value="EUR">🇪🇺 EUR - Euro (€)</option>
            <option value="GBP">🇬🇧 GBP - British Pound (£)</option>
            <option value="DZD">🇩🇿 DZD - Algerian Dinar (د.ج)</option>
            <option value="AED">🇦🇪 AED - UAE Dirham (د.إ)</option>
            <option value="SAR">🇸🇦 SAR - Saudi Riyal (﷼)</option>
            <option value="MAD">🇲🇦 MAD - Moroccan Dirham (د.م.)</option>
            <option value="TND">🇹🇳 TND - Tunisian Dinar (د.ت)</option>
            <option value="EGP">🇪🇬 EGP - Egyptian Pound (£)</option>
            <option v-for="rate in otherCurrencies" :key="rate.code" :value="rate.code">
              {{ rate.code }} - {{ rate.symbol }}
            </option>
          </select>
          <p class="text-sm text-gray-500 mt-2">
            All amounts will be displayed in this currency
          </p>
        </div>
        
        <Button @click="refreshRates" variant="secondary" class="w-full">
          🔄 Refresh Exchange Rates
        </Button>
      </div>
    </Card>
    
    <!-- Data Import/Export -->
    <Card title="Data Management" class="mb-6">
      <div class="space-y-4">
        <div>
          <Button @click="exportData" variant="secondary" class="w-full">
            📥 Export All Data (Backup)
          </Button>
          <p class="text-sm text-gray-500 mt-2">
            Download your complete database as backup
          </p>
        </div>
        
        <div>
          <label class="block">
            <Button variant="secondary" class="w-full" @click="() => importInput?.click()">
              📤 Import Data (Restore)
            </Button>
          </label>
          <input type="file" @change="importData" accept=".txt" class="hidden" ref="importInput" />
          <p class="text-sm text-gray-500 mt-2">
            Restore from a previous backup file
          </p>
        </div>
        
        <div>
          <Button @click="resetData" variant="danger" class="w-full">
            🔄 Reset All Data
          </Button>
          <p class="text-sm text-red-500 mt-2">
            ⚠️ Warning: Permanently deletes everything
          </p>
        </div>
      </div>
    </Card>
    
    <!-- Reminders & Notifications -->
    <Card title="Reminders & Notifications" class="mb-6">
      <RemindersManager />
    </Card>
    
    <!-- App Info -->
    <Card title="Application Info">
      <div class="space-y-2 text-sm">
        <p><span class="font-semibold">Version:</span> 2.0.5</p>
        <p><span class="font-semibold">Database:</span> SQLite (WebAssembly)</p>
        <p><span class="font-semibold">Framework:</span> Vue 3 + TypeScript</p>
        <p><span class="font-semibold">Theme System:</span> Theme classes (selectable themes)</p>
        <p class="pt-4 text-gray-500">
          Built with ❤️ for better financial management
        </p>
      </div>
    </Card>
    
    <!-- Category manager moved to dedicated page at /categories -->
  </Layout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { useCurrencyStore } from '@/stores/currency'
import Layout from '@/components/Layout.vue'
import Card from '@/components/Card.vue'
import Button from '@/components/Button.vue'
import RemindersManager from '@/components/RemindersManager.vue'
import { useUIStore } from '@/stores/ui'

const settings = useSettingsStore()
const currencyStore = useCurrencyStore()
const uiStore = useUIStore()


const themes = ['Light', 'Dark', 'Ocean', 'Forest', 'Sunset', 'Purple']
const importInput = ref<HTMLInputElement>()

const otherCurrencies = computed(() => 
  currencyStore.rates.filter(r => 
    !['USD', 'EUR', 'GBP', 'DZD', 'AED', 'SAR', 'MAD', 'TND', 'EGP'].includes(r.code)
  ).slice(0, 10)
)

function applyTheme(theme: string) {
  // remove any existing theme classes
  themes.forEach(t => document.body.classList.remove(`theme-${t.toLowerCase()}`))
  document.body.classList.add(`theme-${theme.toLowerCase()}`)
  // for backward compatibility with Tailwind dark: utilities, toggle html.dark when Dark theme selected
  if (theme === 'Dark') document.documentElement.classList.add('dark')
  else document.documentElement.classList.remove('dark')
}

function setColorTheme(theme: string) {
  settings.colorTheme = theme
  settings.saveSettings()
  applyTheme(theme)
}


function changeCurrency() {
  settings.setCurrency(settings.baseCurrency)
  currencyStore.loadRates()
}

async function refreshRates() {
  await currencyStore.loadRates()
  uiStore.notify('✅ Exchange rates updated successfully!', 'success')
}

function toggleNotifications() {
  settings.notifications = !settings.notifications
  settings.saveSettings()
}

onMounted(() => {
  // apply saved theme on load
  const theme = settings.colorTheme || 'Light'
  applyTheme(theme)
})

// keep body theme if settings.colorTheme changed elsewhere
watch(() => settings.colorTheme, (v) => {
  if (v) applyTheme(v)
})

function exportData() {
  const data = localStorage.getItem('moneyflow_db')
  if (data) {
    const blob = new Blob([data], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `moneyflow_backup_${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    uiStore.notify('✅ Data exported successfully!', 'success')
  } else {
    uiStore.notify('⚠️ No data to export yet!', 'warn')
  }
}

function importData(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      localStorage.setItem('moneyflow_db', content)
      uiStore.notify('✅ Data imported! Page will reload.', 'success')
      location.reload()
    }
    reader.readAsText(file)
  }
}

async function resetData() {
  const ok1 = await uiStore.askConfirm('⚠️ Delete ALL data? This cannot be undone!')
  if (!ok1) return
  const ok2 = await uiStore.askConfirm('⚠️ Are you absolutely sure?')
  if (!ok2) return
  localStorage.clear()
  uiStore.notify('Database reset complete. Reloading...', 'success')
  location.reload()
}
</script>
