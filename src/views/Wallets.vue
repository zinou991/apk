<template>
  <Layout>
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-3xl font-bold dark:text-white">Wallets</h2>
      <Button @click="uiStore.showWalletModal = true">+ Add Wallet</Button>
    </div>
    
    <div v-if="wallets.length === 0" class="text-center py-12">
      <p class="text-gray-500 text-lg mb-4">💰 No wallets yet</p>
      <Button @click="uiStore.openWalletModal">Create Your First Wallet</Button>
    </div>
    
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card v-for="wallet in wallets" :key="wallet.id">
        <h3 class="text-xl font-bold mb-2">{{ wallet.name }}</h3>
        <p class="text-sm text-gray-500 mb-4">{{ wallet.type }}</p>
        <p class="text-3xl font-bold text-primary-500 mb-4">
          {{ formatAmount(wallet.balance, wallet.currency) }}
        </p>
        <Button variant="danger" @click="deleteWallet(wallet.id)" class="w-full">
          Delete
        </Button>
      </Card>
    </div>
    
    <!-- Global Add Wallet modal handles wallet creation -->
  </Layout>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDatabaseStore } from '@/stores/database'
import { useSettingsStore } from '@/stores/settings'
import Layout from '@/components/Layout.vue'
import Card from '@/components/Card.vue'
import Button from '@/components/Button.vue'
import { formatCurrency as formatCurr, convertAmount } from '@/utils/currency'
import { useCurrencyStore } from '@/stores/currency'
import { useUIStore } from '@/stores/ui'

const dbStore = useDatabaseStore()
const settings = useSettingsStore()
const currencyStore = useCurrencyStore()
const uiStore = useUIStore()

const wallets = computed(() => {
  void dbStore.lastUpdated
  return dbStore.getWallets()
})

function formatAmount(amount: number, currency?: string): string {
  const to = settings.baseCurrency
  const converted = currency ? convertAmount(amount, currency, to, currencyStore.rates) : amount
  return formatCurr(converted, to, currencyStore.rates)
}

function deleteWallet(id: number) {
  uiStore.askConfirm('Delete this wallet?', { okText: 'Delete', cancelText: 'Cancel' }).then(ok => {
    if (!ok) return
    const anyDb: any = dbStore as any
    if (typeof anyDb.deleteWallet === 'function') anyDb.deleteWallet(id)
    else if (typeof anyDb.removeWallet === 'function') anyDb.removeWallet(id)
    else if (typeof anyDb.delete === 'function') anyDb.delete('wallets', id)
    else { try { anyDb.deleteWallet?.(id) } catch (e) { console.warn('No delete method available on dbStore', e) } }
  })
}
</script>
