<template>
  <form @submit.prevent="saveWallet" class="space-y-4">
    <div>
      <label class="block mb-2 font-medium">Wallet Name</label>
      <input v-model="form.name" type="text" required placeholder="e.g., Main Bank Account" class="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:text-white" @input="generateSuggestions" />
      <div v-if="suggestions.length" class="mt-2 space-y-1">
        <p class="text-xs text-gray-500">💡 Suggestions:</p>
        <div class="flex flex-wrap gap-2">
          <button v-for="(sug,i) in suggestions" :key="i" type="button" @click="form.name = sug" class="px-3 py-1 text-sm bg-blue-50 dark:bg-blue-900 text-blue-600 dark:text-blue-300 rounded">{{ sug }}</button>
        </div>
      </div>
    </div>

    <div>
      <label class="block mb-2 font-medium">Type</label>
      <select v-model="form.type" @change="generateSuggestions" required class="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:text-white">
        <option>Bank Account</option>
        <option>Cash</option>
        <option>Credit Card</option>
        <option>Digital Wallet</option>
        <option>Savings Account</option>
        <option>Investment Account</option>
      </select>
    </div>

    <div>
      <label class="block mb-2 font-medium">Initial Balance</label>
      <input v-model.number="form.balance" type="number" step="0.01" required class="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:text-white" />
    </div>

    <div class="flex gap-2">
      <button type="button" @click="cancel" class="flex-1 px-4 py-2 border rounded">Cancel</button>
      <button type="submit" class="flex-1 bg-primary-500 text-white px-4 py-2 rounded">Save Wallet</button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useDatabaseStore } from '@/stores/database'
import { useSettingsStore } from '@/stores/settings'
import { useUIStore } from '@/stores/ui'

const dbStore = useDatabaseStore()
const settings = useSettingsStore()
const uiStore = useUIStore()

const form = ref({ name: '', type: 'Bank Account', balance: 0 })
const suggestions = ref<string[]>([])

const walletNameSuggestions: Record<string, string[]> = {
  'Bank Account': ['Main Bank Account', 'Savings Account', 'Checking Account', 'Business Account', 'CCP Account'],
  'Cash': ['Cash Wallet', 'Pocket Cash', 'Emergency Cash', 'Travel Cash', 'Daily Expenses'],
  'Credit Card': ['Primary Credit Card', 'Business Credit Card', 'Rewards Card', 'Travel Card'],
  'Digital Wallet': ['PayPal Wallet', 'CCP Account', 'Baridi Mob', 'Digital Payments', 'E-Wallet'],
  'Savings Account': ['Emergency Fund', 'Vacation Savings', 'Down Payment Fund', 'Retirement Savings'],
  'Investment Account': ['Stock Portfolio', 'Crypto Wallet', 'Mutual Funds', 'Index Funds'],
  'default': ['My Wallet', 'Main Account', 'Personal Funds', 'Savings Goal']
}

function generateSuggestions() {
  const type = form.value.type
  const input = form.value.name.toLowerCase()
  let list = walletNameSuggestions[type] || walletNameSuggestions.default
  if (input) list = list.filter(s => s.toLowerCase().includes(input))
  suggestions.value = list.slice(0,5)
}

function saveWallet() {
  dbStore.addWallet({ ...form.value, currency: settings.baseCurrency })
  uiStore.notify('Wallet created', 'success')
  uiStore.closeWalletModal()
}

function cancel() {
  uiStore.closeWalletModal()
}
</script>

<style scoped>
</style>
