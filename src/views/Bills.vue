<template>
  <Layout>
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-3xl font-bold">Bills & Reminders</h2>
      <Button @click="showModal = true">+ Add Bill</Button>
    </div>

    <div v-if="bills.length === 0" class="text-center py-12">
      <p class="text-gray-500 text-lg mb-4">No bills tracked yet</p>
      <Button @click="showModal = true">Add Your First Bill</Button>
    </div>

    <div v-else class="space-y-4">
      <Card v-for="bill in sortedBills" :key="bill.id">
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="flex items-center gap-2 mb-2">
              <h3 class="text-lg font-semibold">{{ bill.name }}</h3>
              <span 
                class="px-2 py-1 rounded text-xs font-medium"
                :class="getStatusClass(bill)"
              >
                {{ getStatusText(bill) }}
              </span>
            </div>

            <div class="text-sm text-gray-600 space-y-1">
              <p>💰 Amount: <span class="font-semibold">{{ formatCurrency(bill.amount, bill.currency) }}</span></p>
              <p>📅 Due Date: {{ new Date(bill.dueDate).toLocaleDateString() }}</p>
              <p>🔄 Frequency: {{ capitalizeFirst(bill.frequency) }}</p>
              <p>📂 Category: {{ getCategoryEmoji(bill.category) }} {{ bill.category }}</p>
              <p v-if="bill.notes">📝 {{ bill.notes }}</p>
            </div>
          </div>

          <div class="flex flex-col gap-2 ml-4">
                  <Button 
                    variant="secondary" 
                    @click="preparePay(bill)"
                    class="whitespace-nowrap"
                  >
                    {{ bill.isPaid ? '✓ Paid' : 'Mark Paid' }}
                  </Button>
            <Button variant="danger" @click="deleteBill(bill.id)">
              Delete
            </Button>
          </div>
        </div>
      </Card>
    </div>

    <Modal :show="showModal" title="Add Bill" @close="closeModal">
      <form @submit.prevent="saveBill" class="space-y-4">
        <div>
          <label class="block mb-2 font-medium">Bill Name</label>
          <input v-model="form.name" type="text" required
                 class="w-full px-3 py-2 border rounded dark:bg-gray-700" 
                 placeholder="e.g., Electricity, Rent" />
        </div>

        <div>
          <label class="block mb-2 font-medium">Amount</label>
          <input v-model.number="form.amount" type="number" step="0.01" required
                 class="w-full px-3 py-2 border rounded dark:bg-gray-700" />
        </div>

        <div>
          <label class="block mb-2 font-medium">Due Date</label>
          <input v-model="form.dueDate" type="date" required
                 class="w-full px-3 py-2 border rounded dark:bg-gray-700" />
        </div>

        <div>
          <label class="block mb-2 font-medium">Frequency</label>
          <select v-model="form.frequency" required
                  class="w-full px-3 py-2 border rounded dark:bg-gray-700">
            <option value="once">One-time</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>

        <div>
          <label class="block mb-2 font-medium">Category</label>
          <select v-model="form.category" required
                  class="w-full px-3 py-2 border rounded dark:bg-gray-700">
            <option v-for="cat in categories" :key="cat.name" :value="cat.name">
              {{ cat.emoji }} {{ cat.name }}
            </option>
          </select>
        </div>

        <div>
          <label class="block mb-2 font-medium">Remind me (days before)</label>
          <input v-model.number="form.reminderDays" type="number" min="0" max="30"
                 class="w-full px-3 py-2 border rounded dark:bg-gray-700" />
        </div>

        <div>
          <label class="block mb-2 font-medium">Notes (optional)</label>
          <textarea v-model="form.notes" rows="2"
                    class="w-full px-3 py-2 border rounded dark:bg-gray-700"></textarea>
        </div>

        <div class="flex gap-2">
          <Button type="button" variant="secondary" class="flex-1" @click="closeModal">
            Cancel
          </Button>
          <Button type="submit" class="flex-1">Add Bill</Button>
        </div>
      </form>
    </Modal>

    <!-- Pay Bill Modal -->
    <Modal :show="showPayModal" title="Pay Bill" @close="closePayModal">
      <div class="space-y-4">
        <div>
          <label class="block mb-2 font-medium">Select Wallet</label>
          <select v-model.number="payWalletId" class="w-full px-3 py-2 border rounded dark:bg-gray-700">
            <option v-for="w in wallets" :key="w.id" :value="w.id">{{ w.name }} ({{ formatCurrency(w.balance, w.currency) }})</option>
          </select>
        </div>

        <div class="flex gap-2">
          <Button variant="secondary" class="flex-1" @click="closePayModal">Cancel</Button>
          <Button class="flex-1" @click="confirmPay">Pay</Button>
        </div>
      </div>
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
import type { Bill } from '@/types'

const dbStore = useDatabaseStore()
const currencyStore = useCurrencyStore()
const settings = useSettingsStore()
const uiStore = useUIStore()

const showModal = ref(false)
const showPayModal = ref(false)
const payWalletId = ref<number | null>(null)
const wallets = computed(() => dbStore.getWallets())
const form = ref({
  name: '',
  amount: 0,
  dueDate: '',
  frequency: 'monthly',
  category: 'Utilities',
  reminderDays: 3,
  notes: ''
})

const bills = computed(() => {
  void dbStore.lastUpdated
  return dbStore.getBills?.() || []
})

const sortedBills = computed(() => {
  return [...bills.value].sort((a, b) => {
    if (a.isPaid !== b.isPaid) return a.isPaid ? 1 : -1
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  })
})

function getStatusText(bill: Bill): string {
  if (bill.isPaid) return 'Paid'

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const dueDate = new Date(bill.dueDate)
  dueDate.setHours(0, 0, 0, 0)

  if (dueDate < today) return 'Overdue'
  if (dueDate.getTime() === today.getTime()) return 'Due Today'

  const daysUntil = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  if (daysUntil <= bill.reminderDays) return `Due in ${daysUntil} days`

  return 'Upcoming'
}

function getStatusClass(bill: Bill): string {
  if (bill.isPaid) return 'bg-green-100 text-green-800'

  const status = getStatusText(bill)
  if (status === 'Overdue') return 'bg-red-100 text-red-800'
  if (status === 'Due Today') return 'bg-yellow-100 text-yellow-800'
  if (status.includes('Due in')) return 'bg-orange-100 text-orange-800'

  return 'bg-blue-100 text-blue-800'
}

function formatCurrency(amount: number, from?: string): string {
  const to = settings.baseCurrency
  const converted = from ? convertAmount(amount, from, to, currencyStore.rates) : amount
  return formatCurr(converted, to, currencyStore.rates)
}

function getCategoryEmoji(category: string): string {
  return categories.find(c => c.name === category)?.emoji || '📌'
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function preparePay(bill: Bill) {
  if (bill.isPaid) {
    dbStore.updateBill?.(bill.id, { isPaid: false })
    return
  }
  // open pay modal
  showPayModal.value = true
  const ws = dbStore.getWallets()
  payWalletId.value = ws.length ? ws[0].id : null
  selectedPayBill.value = bill.id
}

const selectedPayBill = ref<number | null>(null)

function closePayModal() {
  showPayModal.value = false
  selectedPayBill.value = null
}

function confirmPay() {
  if (!selectedPayBill.value) return
  const walletId = payWalletId.value ?? undefined
  dbStore.payBill?.(selectedPayBill.value, walletId)
  closePayModal()
}

function saveBill() {
  dbStore.addBill?.({ ...form.value, isPaid: false, currency: settings.baseCurrency })
  closeModal()
}

function deleteBill(id: number) {
  uiStore.askConfirm('Are you sure you want to delete this bill?', { okText: 'Delete', cancelText: 'Cancel' }).then(ok => {
    if (!ok) return
    dbStore.deleteBill?.(id)
  })
}

function closeModal() {
  showModal.value = false
  form.value = {
    name: '',
    amount: 0,
    dueDate: '',
    frequency: 'monthly',
    category: 'Utilities',
    reminderDays: 3,
    notes: ''
  }
}
</script>