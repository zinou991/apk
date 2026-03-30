<template>
  <Layout>
    <div class="space-y-6">
      <div class="flex items-start justify-between">
        <div>
          <h2 class="text-3xl font-bold">Dashboard</h2>
          <p class="text-sm text-gray-500">Overview of your accounts and recent activity</p>
        </div>
      </div>

      <!-- Big Balance Card -->
      <Card class="p-4">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-sm text-gray-500">Total Balance</div>
            <div class="mt-2 text-4xl font-extrabold text-primary-600">{{ formatCurrency(totalBalance) }}</div>
            <div class="text-xs text-gray-400 mt-1">All wallets converted to base currency</div>
          </div>
          <div class="w-40 h-16 flex items-center">
            <!-- small sparkline -->
            <svg viewBox="0 0 100 30" preserveAspectRatio="none" class="w-full h-full">
              <polygon :points="sparklineArea" fill="rgba(79,70,229,0.10)" />
              <polyline :points="sparklinePoints" fill="none" stroke="#4F46E5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.95" />
            </svg>
          </div>
        </div>
      </Card>

      <!-- Quick actions -->
      <div class="grid grid-cols-3 gap-3">
        <button @click="goToAdd" class="py-3 px-2 bg-primary-600 text-white rounded-lg text-sm">+ Add</button>
        <button @click="goToBills" class="py-3 px-2 bg-green-50 text-green-700 rounded-lg text-sm">Pay Bill</button>
        <button @click="goToWallets" class="py-3 px-2 bg-gray-50 text-gray-800 rounded-lg text-sm">Wallets</button>
      </div>

      <!-- Stats cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card title="Monthly Income">
          <div class="text-2xl font-bold text-green-600">{{ formatCurrency(monthlyIncome) }}</div>
          <div class="text-sm text-gray-500 mt-1">This month</div>
        </Card>

        <Card title="Monthly Expenses">
          <div class="text-2xl font-bold text-red-600">{{ formatCurrency(monthlyExpenses) }}</div>
          <div class="text-sm text-gray-500 mt-1">This month</div>
        </Card>

        <Card title="Wallets">
          <div class="text-2xl font-bold">{{ wallets.length }}</div>
          <div class="text-sm text-gray-500 mt-1">Active wallets</div>
        </Card>
      </div>

      <!-- Recent transactions feed -->
      <Card title="Recent Activity">
        <div v-if="recent.length === 0" class="text-gray-500 text-center py-4">No recent activity</div>
        <div v-else class="space-y-2">
          <div v-for="t in recent" :key="t.id" class="flex items-center justify-between py-2">
            <div class="flex items-center gap-3">
              <div class="text-xl">{{ getCategoryEmoji(t.category) }}</div>
              <div>
                <div class="font-medium">{{ t.category }}</div>
                <div class="text-xs text-gray-500">{{ formatRelativeDate(t.date) }} • {{ t.description }}</div>
              </div>
            </div>
            <div :class="t.type === 'income' ? 'text-green-600' : 'text-red-600'" class="font-semibold">
              {{ t.type === 'income' ? '+' : '-' }}{{ formatCurrency(t.amount, t.currency) }}
            </div>
          </div>
        </div>
      </Card>

      <div class="md:hidden bottom-nav-spacer"></div>
    </div>
  </Layout>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useDatabaseStore } from '@/stores/database'
import { useCurrencyStore } from '@/stores/currency'
import { useSettingsStore } from '@/stores/settings'
import Layout from '@/components/Layout.vue'
import Card from '@/components/Card.vue'
import { useRouter } from 'vue-router'
import { useUIStore } from '@/stores/ui'
import { formatCurrency as formatCurr, convertAmount } from '@/utils/currency'
import { categories } from '@/utils/categories'

const dbStore = useDatabaseStore()
const currencyStore = useCurrencyStore()
const settings = useSettingsStore()

const transactions = computed(() => {
  void dbStore.lastUpdated
  return dbStore.getTransactions()
})
const wallets = computed(() => {
  void dbStore.lastUpdated
  return dbStore.getWallets()
})

const totalBalance = computed(() => 
  wallets.value.reduce((sum, w) => {
    const converted = convertAmount(w.balance, w.currency, settings.baseCurrency, currencyStore.rates)
    return sum + converted
  }, 0)
)

const monthlyIncome = computed(() => {
  const now = new Date()
  return transactions.value
    .filter(t => new Date(t.date).getMonth() === now.getMonth() && t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)
})

const monthlyExpenses = computed(() => {
  const now = new Date()
  return transactions.value
    .filter(t => new Date(t.date).getMonth() === now.getMonth() && t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)
})

function formatCurrency(amount: number, from?: string): string {
  const to = settings.baseCurrency
  const converted = from ? convertAmount(amount, from, to, currencyStore.rates) : amount
  return formatCurr(converted, to, currencyStore.rates)
}

function getCategoryEmoji(category: string): string {
  return categories.find(c => c.name === category)?.emoji || '📌'
}

onMounted(() => {
  currencyStore.loadRates()
})

const router = useRouter()
const uiStore = useUIStore()

function goToAdd() {
  // open global Add modal instead of routing
  uiStore.openAdd()
}

function goToBills() {
  router.push({ path: '/bills' })
}

function goToWallets() {
  router.push({ path: '/wallets' })
}

const recent = computed(() => {
  // ensure recent activity is newest-first
  return transactions.value.slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 6)
})

function formatRelativeDate(d: string) {
  const dt = new Date(d)
  const now = new Date()
  const diffMs = now.getTime() - dt.getTime()
  const diffMinutes = Math.floor(diffMs / (1000 * 60))
  if (diffMinutes < 1) return 'just now'
  if (diffMinutes < 60) return `${diffMinutes}m ago`
  const hours = Math.floor(diffMinutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

const sparklinePoints = computed(() => {
  try {
    const days = 30
    const arr = new Array(days).fill(0)
    const now = new Date()
    for (const t of transactions.value) {
      const d = new Date(t.date)
      const diff = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24))
      if (diff >= 0 && diff < days) {
        arr[days - 1 - diff] += (t.type === 'income' ? 1 : -1) * convertAmount(t.amount, t.currency || settings.baseCurrency, settings.baseCurrency, currencyStore.rates)
      }
    }
    const max = Math.max(...arr.map(a => Math.abs(a)), 1)
    const points = arr.map((v, i) => {
      const x = Math.round((i / (days - 1)) * 100)
      const y = Math.round(15 - (v / max) * 12)
      return `${x},${y}`
    })
    return points.join(' ')
  } catch (e) {
    return '0,15 100,15'
  }
})

const sparklineArea = computed(() => {
  const pts = sparklinePoints.value
  if (!pts) return '0,30 100,30'
  // close the area by adding baseline points at the right and left
  return `${pts} 100,30 0,30`
})
</script>