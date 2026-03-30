<template>
  <Layout>
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-3xl font-bold">Budgets</h2>
      <Button @click="showModal = true">+ Add Budget</Button>
    </div>

    <div v-if="budgets.length === 0" class="text-center py-12">
      <p class="text-gray-500 text-lg mb-4">No budgets created yet</p>
      <Button @click="showModal = true">Create Your First Budget</Button>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card v-for="budget in budgets" :key="budget.id">
        <div class="flex items-center mb-3">
          <span class="text-2xl mr-2">{{ getCategoryEmoji(budget.category) }}</span>
          <h3 class="text-lg font-semibold">{{ budget.category }}</h3>
        </div>

        <div class="mb-2">
          <div class="flex justify-between text-sm mb-1">
            <span>Spent: {{ formatCurrency(getSpent(budget.category)) }}</span>
            <span>Limit: {{ formatCurrency(budget.monthlyLimit) }}</span>
          </div>

          <div class="w-full bg-gray-200 rounded-full h-2">
            <div 
              class="h-2 rounded-full transition-all"
              :class="getProgressColor(getSpent(budget.category), budget.monthlyLimit)"
              :style="{ width: getProgressPercent(getSpent(budget.category), budget.monthlyLimit) + '%' }"
            ></div>
          </div>

          <p class="text-sm text-gray-500 mt-1">
            {{ getProgressPercent(getSpent(budget.category), budget.monthlyLimit) }}% used
          </p>
        </div>

        <div class="flex gap-2 mt-4">
          <Button variant="secondary" class="flex-1" @click="editBudget(budget)">
            Edit
          </Button>
          <Button variant="danger" class="flex-1" @click="deleteBudget(budget.id)">
            Delete
          </Button>
        </div>
      </Card>
    </div>

    <Modal :show="showModal" title="Add Budget" @close="closeModal">
      <form @submit.prevent="saveBudget" class="space-y-4">
        <div>
          <label class="block mb-2 font-medium">Category</label>
          <select v-model="form.category" required 
                  class="w-full px-3 py-2 border rounded dark:bg-gray-700">
            <option value="">Select Category</option>
            <option v-for="cat in categories" :key="cat.name" :value="cat.name">
              {{ cat.emoji }} {{ cat.name }}
            </option>
          </select>
        </div>

        <div>
          <label class="block mb-2 font-medium">Monthly Limit</label>
          <input v-model.number="form.monthlyLimit" type="number" step="0.01" required
                 class="w-full px-3 py-2 border rounded dark:bg-gray-700" 
                 placeholder="0.00" />
        </div>

        <!-- Currency selector removed; budgets use app base currency -->

        <div class="flex gap-2">
          <Button type="button" variant="secondary" class="flex-1" @click="closeModal">
            Cancel
          </Button>
          <Button type="submit" class="flex-1">
            {{ editingBudget ? 'Update' : 'Create' }} Budget
          </Button>
        </div>
      </form>
    </Modal>
  </Layout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useDatabaseStore } from '@/stores/database'
import { useUIStore } from '@/stores/ui'
import { useCurrencyStore } from '@/stores/currency'
import { useSettingsStore } from '@/stores/settings'
import Layout from '@/components/Layout.vue'
import Card from '@/components/Card.vue'
import Button from '@/components/Button.vue'
import Modal from '@/components/Modal.vue'
import { formatCurrency as formatCurr, convertAmount } from '@/utils/currency'
import { categories } from '@/utils/categories'
import type { Budget } from '@/types'

const dbStore = useDatabaseStore()
const currencyStore = useCurrencyStore()
const settings = useSettingsStore()
const uiStore = useUIStore()

const showModal = ref(false)
const editingBudget = ref<Budget | null>(null)
const form = ref({
  category: '',
  monthlyLimit: 0
})

const budgets = computed(() => {
  void dbStore.lastUpdated
  return (dbStore as any).getBudgets?.() || []
})
const transactions = computed(() => {
  void dbStore.lastUpdated
  return dbStore.getTransactions()
})

function getSpent(category: string): number {
  const now = new Date()
  return transactions.value
    .filter(t => 
      t.category === category && 
      t.type === 'expense' &&
      new Date(t.date).getMonth() === now.getMonth() &&
      new Date(t.date).getFullYear() === now.getFullYear()
    )
    .reduce((sum, t) => {
      // convert each transaction amount to app base currency before summing
      const converted = convertAmount(t.amount, t.currency, settings.baseCurrency, currencyStore.rates)
      return sum + converted
    }, 0)
}

function getProgressPercent(spent: number, limit: number): number {
  return Math.min(100, Math.round((spent / limit) * 100))
}

function getProgressColor(spent: number, limit: number): string {
  const percent = (spent / limit) * 100
  if (percent >= 100) return 'bg-red-500'
  if (percent >= 80) return 'bg-yellow-500'
  return 'bg-green-500'
}

function formatCurrency(amount: number, from?: string): string {
  const to = settings.baseCurrency
  const converted = from ? convertAmount(amount, from, to, currencyStore.rates) : amount
  return formatCurr(converted, to, currencyStore.rates)
}

function getCategoryEmoji(category: string): string {
  return categories.find(c => c.name === category)?.emoji || '📌'
}

function editBudget(budget: Budget) {
  editingBudget.value = budget
  form.value = {
    category: budget.category,
    monthlyLimit: budget.monthlyLimit
  }
  showModal.value = true
}

function saveBudget() {
  if (editingBudget.value) {
    // Update logic would go here
  } else {
    (dbStore as any).addBudget?.({ ...form.value, currency: settings.baseCurrency })
  }
  closeModal()
}

function deleteBudget(id: number) {
  uiStore.askConfirm('Are you sure you want to delete this budget?', { okText: 'Delete', cancelText: 'Cancel' }).then(ok => {
    if (!ok) return
    ;(dbStore as any).deleteBudget?.(id)
  })
}

function closeModal() {
  showModal.value = false
  editingBudget.value = null
  form.value = { category: '', monthlyLimit: 0 }
}
</script>