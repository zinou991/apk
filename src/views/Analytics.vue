<template>
  <Layout>
    <h2 class="text-3xl font-bold mb-6">Analytics & Insights</h2>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <Card>
        <p class="text-sm text-gray-600 mb-1">Total Transactions</p>
        <p class="text-2xl font-bold">{{ transactions.length }}</p>
      </Card>
      <Card>
        <p class="text-sm text-gray-600 mb-1">Total Income</p>
        <p class="text-2xl font-bold text-green-500">{{ formatCurrency(totalIncome) }}</p>
      </Card>
      <Card>
        <p class="text-sm text-gray-600 mb-1">Total Expenses</p>
        <p class="text-2xl font-bold text-red-500">{{ formatCurrency(totalExpenses) }}</p>
      </Card>
      <Card>
        <p class="text-sm text-gray-600 mb-1">Net Savings</p>
        <p class="text-2xl font-bold" :class="netSavings >= 0 ? 'text-green-500' : 'text-red-500'">
          {{ formatCurrency(netSavings) }}
        </p>
      </Card>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
      <Card title="Spending by Category">
        <div v-if="categoryData.length === 0" class="text-center text-gray-500 py-8">
          No expense data available
        </div>
        <div v-else class="space-y-3">
          <div v-for="item in categoryData" :key="item.category" class="flex items-center justify-between">
            <div class="flex items-center gap-2 flex-1">
              <span class="text-xl">{{ item.emoji }}</span>
              <div class="flex-1">
                <p class="font-medium">{{ item.category }}</p>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    class="h-2 rounded-full"
                    :style="{ width: item.percentage + '%', backgroundColor: item.color }"
                  ></div>
                </div>
              </div>
            </div>
            <div class="text-right ml-4">
              <p class="font-semibold">{{ formatCurrency(item.amount) }}</p>
              <p class="text-xs text-gray-500">{{ item.percentage }}%</p>
            </div>
          </div>
        </div>
      </Card>

      <Card title="Monthly Trend">
        <div class="space-y-4">
          <div v-for="month in monthlyData" :key="month.month" class="border-b pb-3">
            <div class="flex justify-between mb-2">
              <span class="font-medium">{{ month.month }}</span>
              <span :class="month.net >= 0 ? 'text-green-500' : 'text-red-500'" class="font-bold">
                {{ month.net >= 0 ? '+' : '' }}{{ formatCurrency(month.net) }}
              </span>
            </div>
            <div class="flex gap-2 text-sm">
              <span class="text-green-600">↑ {{ formatCurrency(month.income) }}</span>
              <span class="text-red-600">↓ {{ formatCurrency(month.expenses) }}</span>
            </div>
          </div>
        </div>
      </Card>
    </div>

    <Card title="Top Expenses">
      <div v-if="topExpenses.length === 0" class="text-center text-gray-500 py-8">
        No expenses recorded yet
      </div>
         <div v-else class="space-y-2">
         <div v-for="(expense, index) in topExpenses" :key="expense.id" 
           class="flex items-center justify-between p-3 card rounded">
          <div class="flex items-center gap-3">
            <span class="text-xl font-bold text-gray-400">#{{ index + 1 }}</span>
            <span class="text-lg">{{ getCategoryEmoji(expense.category) }}</span>
            <div>
              <p class="font-medium">{{ expense.category }}</p>
              <p class="text-sm text-gray-500">{{ new Date(expense.date).toLocaleDateString() }}</p>
            </div>
          </div>
          <span class="font-bold text-red-500">{{ formatCurrency(expense.amountBase) }}</span>
        </div>
      </div>
    </Card>
  </Layout>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDatabaseStore } from '@/stores/database'
import { useCurrencyStore } from '@/stores/currency'
import { useSettingsStore } from '@/stores/settings'
import Layout from '@/components/Layout.vue'
import Card from '@/components/Card.vue'
import { formatCurrency as formatCurr, convertAmount } from '@/utils/currency'
import { categories } from '@/utils/categories'

const dbStore = useDatabaseStore()
const currencyStore = useCurrencyStore()
const settings = useSettingsStore()

const transactions = computed(() => {
  void dbStore.lastUpdated
  return dbStore.getTransactions()
})

const totalIncome = computed(() =>
  transactions.value
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + convertAmount(t.amount, t.currency, settings.baseCurrency, currencyStore.rates), 0)
)

const totalExpenses = computed(() =>
  transactions.value
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + convertAmount(t.amount, t.currency, settings.baseCurrency, currencyStore.rates), 0)
)

const netSavings = computed(() => totalIncome.value - totalExpenses.value)

const categoryData = computed(() => {
  const expenses = transactions.value.filter(t => t.type === 'expense')
  // convert each expense to base currency before grouping
  const converted = expenses.map(t => ({ ...t, amountBase: convertAmount(t.amount, t.currency, settings.baseCurrency, currencyStore.rates) }))
  const total = converted.reduce((s, t) => s + t.amountBase, 0)

  const grouped = converted.reduce((acc, t) => {
    if (!acc[t.category]) acc[t.category] = 0
    acc[t.category] += t.amountBase
    return acc
  }, {} as Record<string, number>)

  return Object.entries(grouped)
    .map(([category, amount]) => {
      const cat = categories.find(c => c.name === category)
      return {
        category,
        amount,
        percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
        emoji: cat?.emoji || '📌',
        color: cat?.color || '#A9A9A9'
      }
    })
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 10)
})

const monthlyData = computed(() => {
  const months = []
  const now = new Date()

  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const monthTransactions = transactions.value.filter(t => {
      const tDate = new Date(t.date)
      return tDate.getMonth() === date.getMonth() && tDate.getFullYear() === date.getFullYear()
    })

    const income = monthTransactions.filter(t => t.type === 'income')
      .reduce((sum, t) => sum + convertAmount(t.amount, t.currency, settings.baseCurrency, currencyStore.rates), 0)
    const expenses = monthTransactions.filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + convertAmount(t.amount, t.currency, settings.baseCurrency, currencyStore.rates), 0)

    months.push({
      month: date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      income,
      expenses,
      net: income - expenses
    })
  }

  return months
})

const topExpenses = computed(() => {
  return transactions.value
    .filter(t => t.type === 'expense')
    .map(t => ({ ...t, amountBase: convertAmount(t.amount, t.currency, settings.baseCurrency, currencyStore.rates) }))
    .sort((a, b) => b.amountBase - a.amountBase)
    .slice(0, 10)
})

function formatCurrency(amount: number, from?: string): string {
  const to = settings.baseCurrency
  const converted = from ? convertAmount(amount, from, to, currencyStore.rates) : amount
  return formatCurr(converted, to, currencyStore.rates)
}

function getCategoryEmoji(category: string): string {
  return categories.find(c => c.name === category)?.emoji || '📌'
}
</script>