<template>
  <Layout>
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-3">
      <h2 class="text-3xl font-bold">Transactions</h2>
      <Button @click="showModal = true" size="lg">+ Add Transaction</Button>
    </div>
    
    <Card>
      <div class="mb-4">
        <input 
          v-model="search"
          type="text"
          placeholder="Search transactions..."
          class="w-full px-4 py-3 border rounded dark:bg-gray-700 dark:text-white min-h-[44px]"
        />
      </div>
      
      <div v-if="filteredTransactions.length === 0" class="text-center py-8 text-gray-500">
        No transactions found
      </div>
      
      <div v-else>
        <div v-for="group in visibleGroups" :key="group.dateKey" class="mb-2">
          <div class="px-3 py-2 bg-gray-50 dark:bg-gray-900 text-sm font-semibold rounded-t">
            {{ group.label }}
          </div>
          <div>
            <div 
              v-for="t in group.items" 
              :key="t.id"
              @click="toggleActionMenu(t.id)"
              class="flex justify-between items-center py-3 px-2 border-b cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              :class="{ 'bg-blue-50 dark:bg-blue-900': selectedTransactionId === t.id }"
            >
              <div class="flex-1">
                <span class="text-xl mr-2">{{ getCategoryEmoji(t.category) }}</span>
                <span class="font-medium">{{ t.category }}</span>
                <p class="text-sm text-gray-500">{{ t.date }} • {{ t.description }}</p>
              </div>
              <div class="flex items-center gap-3">
                <span :class="t.type === 'income' ? 'text-green-500' : 'text-red-500'" class="font-bold whitespace-nowrap">
                  {{ t.type === 'income' ? '+' : '-' }}{{ formatAmount(t.amount, t.currency) }}
                </span>
                
                <!-- Action menu for mobile -->
                <div v-if="selectedTransactionId === t.id" class="flex gap-2">
                  <button @click.stop="editTransaction(t)" class="min-h-[44px] px-3 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors">
                    ✏️ Edit
                  </button>
                  <button @click.stop="deleteTransaction(t.id)" class="min-h-[44px] px-3 py-2 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors">
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div ref="sentinel" class="h-8"></div>
      </div>
    </Card>
    
    <Modal :show="showModal" :title="editingId ? 'Edit Transaction' : 'Add Transaction'" @close="closeModal">
      <TransactionForm :initial="editingId ? transactions.find(t => t.id === editingId) : undefined" @submit="onFormSubmit" @cancel="closeModal" />
    </Modal>

    <!-- Undo snackbar -->
    <div v-if="undoVisible" class="fixed left-1/2 transform -translate-x-1/2 bottom-20 md:bottom-28 z-50">
      <div class="bg-gray-800 text-white px-4 py-3 rounded-lg shadow-md flex items-center gap-4 text-sm md:text-base">
        <div>{{ undoMessage }}</div>
        <button @click="performUndo" class="bg-white text-gray-800 px-3 py-1 rounded hover:bg-gray-100 transition-colors">Undo</button>
      </div>
    </div>
  </Layout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onMounted, onBeforeUnmount } from 'vue'
import { useDatabaseStore } from '@/stores/database'
import { useCategoryStore } from '@/stores/categories'
import { useUIStore } from '@/stores/ui'
import { useSettingsStore } from '@/stores/settings'
import Layout from '@/components/Layout.vue'
import Card from '@/components/Card.vue'
import Button from '@/components/Button.vue'
import Modal from '@/components/Modal.vue'
import TransactionForm from '@/components/TransactionForm.vue'
import { formatCurrency as formatCurr, convertAmount } from '@/utils/currency'
import { useCurrencyStore } from '@/stores/currency'
import type { Transaction } from '@/types'

const dbStore = useDatabaseStore()
const categoryStore = useCategoryStore()
const settings = useSettingsStore()
const currencyStore = useCurrencyStore()
const uiStore = useUIStore()

const showModal = ref(false)
const search = ref('')
const selectedTransactionId = ref<number | null>(null)
const editingId = ref<number | null>(null)

const form = ref({
  amount: 0,
  category: 'Food',
  walletId: 0,
  date: new Date().toISOString().split('T')[0],
  description: '',
  type: 'expense' as 'income' | 'expense'
})

// Undo snackbar state
const undoVisible = ref(false)
const undoMessage = ref('')
let undoTimer: number | null = null

function showUndo(message = 'Action performed') {
  undoMessage.value = message
  undoVisible.value = true
  if (undoTimer) {
    clearTimeout(undoTimer)
    undoTimer = null
  }
  undoTimer = window.setTimeout(() => {
    undoVisible.value = false
    undoTimer = null
    dbStore.clearLastAction && dbStore.clearLastAction()
  }, 6000)
}

function performUndo() {
  dbStore.undoLast()
  undoVisible.value = false
  if (undoTimer) { clearTimeout(undoTimer); undoTimer = null }
}

const transactions = computed(() => {
  void dbStore.lastUpdated
  return dbStore.getTransactions()
})
const wallets = computed(() => {
  void dbStore.lastUpdated
  return dbStore.getWallets()
})
const allCategories = computed(() => categoryStore.getAllCategories())

const filteredTransactions = computed(() => {
  const query = search.value.toLowerCase()
  return transactions.value.filter((t: { category: string; description: string }) => 
    t.category.toLowerCase().includes(query) ||
    t.description.toLowerCase().includes(query)
  )
})

// Group transactions by date (YYYY-MM-DD) with friendly labels
const groupedTransactions = computed(() => {
  const groups: Record<string, any[]> = {}
  for (const t of filteredTransactions.value) {
    const d = new Date(t.date)
    const key = d.toISOString().split('T')[0]
    if (!groups[key]) groups[key] = []
    groups[key].push(t)
  }
  const entries = Object.keys(groups).sort((a, b) => (new Date(b).getTime() - new Date(a).getTime())).map(key => {
    const dt = new Date(key)
    const today = new Date(); today.setHours(0,0,0,0)
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate()-1); yesterday.setHours(0,0,0,0)
    let label = dt.toLocaleDateString()
    if (dt.getTime() === today.getTime()) label = 'Today'
    else if (dt.getTime() === yesterday.getTime()) label = 'Yesterday'
    const items = groups[key].slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    return { dateKey: key, label, items }
  })
  return entries
})

const groupsPageSize = 3
const visibleCount = ref(groupsPageSize)
const visibleGroups = computed(() => groupedTransactions.value.slice(0, visibleCount.value))
function loadMore() { visibleCount.value += groupsPageSize }
const sentinel = ref<HTMLElement | null>(null)

onMounted(() => {
  const obs = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) {
        if (visibleCount.value < groupedTransactions.value.length) {
          loadMore()
        }
      }
    }
  }, { root: null, rootMargin: '200px' })
  if (sentinel.value) obs.observe(sentinel.value)
  ;(window as any).__txObserver = obs
})

onBeforeUnmount(() => {
  const obs = (window as any).__txObserver
  if (obs && sentinel.value) obs.unobserve(sentinel.value)
})

function formatAmount(amount: number, from?: string): string {
  const to = settings.baseCurrency
  const converted = from ? convertAmount(amount, from, to, currencyStore.rates) : amount
  return formatCurr(converted, to, currencyStore.rates)
}

function getCategoryEmoji(category: string): string {
  return allCategories.value.find(c => c.name === category)?.emoji || '📌'
}

function toggleActionMenu(id: number) {
  selectedTransactionId.value = selectedTransactionId.value === id ? null : id
}

function editTransaction(t: Transaction) {
  form.value = {
    amount: t.amount,
    category: t.category,
    walletId: t.walletId,
    date: t.date,
    description: t.description,
    type: t.type
  }
  editingId.value = t.id
  showModal.value = true
  selectedTransactionId.value = null
}

function deleteTransaction(id: number) {
  uiStore.askConfirm('Delete this transaction?', { okText: 'Delete', cancelText: 'Cancel' }).then(ok => {
    if (!ok) return
    dbStore.deleteTransaction(id)
    selectedTransactionId.value = null
    showUndo('Transaction deleted')
  })
}

function onFormSubmit(payload: any) {
  if (editingId.value) {
    dbStore.updateTransaction(editingId.value, { ...payload, currency: settings.baseCurrency })
    showUndo('Transaction updated')
  } else {
    dbStore.addTransaction({ ...payload, currency: settings.baseCurrency })
    showUndo('Transaction added')
  }
  closeModal()
}

function closeModal() {
  showModal.value = false
  editingId.value = null
  form.value = {
    amount: 0,
    category: 'Food',
    walletId: 0,
    date: new Date().toISOString().split('T')[0],
    description: '',
    type: 'expense',
  }
}
</script>
