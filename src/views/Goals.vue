<template>
  <Layout>
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-3xl font-bold">Savings Goals</h2>
      <Button @click="showModal = true">+ Add Goal</Button>
    </div>

    <div v-if="goals.length === 0" class="text-center py-12">
      <p class="text-gray-500 text-lg mb-4">No savings goals yet</p>
      <Button @click="showModal = true">Create Your First Goal</Button>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card v-for="goal in goals" :key="goal.id">
        <h3 class="text-xl font-bold mb-4">🎯 {{ goal.name }}</h3>

        <div class="mb-4">
          <div class="flex justify-between text-sm mb-2">
            <span>Progress</span>
            <span class="font-semibold">{{ getProgressPercent(goal) }}%</span>
          </div>

          <div class="w-full bg-gray-200 rounded-full h-3">
            <div 
              class="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full transition-all"
              :style="{ width: getProgressPercent(goal) + '%' }"
            ></div>
          </div>

          <div class="flex justify-between text-sm mt-2">
            <span class="text-gray-600">{{ formatCurrency(goal.currentAmount) }}</span>
            <span class="text-gray-600">{{ formatCurrency(goal.targetAmount) }}</span>
          </div>
        </div>

        <div class="text-sm text-gray-600 mb-4">
          <p>💰 Remaining: {{ formatCurrency(goal.targetAmount - goal.currentAmount) }}</p>
          <p>📅 Deadline: {{ new Date(goal.deadline).toLocaleDateString() }}</p>
          <p>⏰ {{ getDaysRemaining(goal.deadline) }} days left</p>
        </div>

        <div class="flex gap-2">
          <Button variant="secondary" class="flex-1" @click="addToGoal(goal)">
            Add Funds
          </Button>
          <Button variant="danger" @click="deleteGoal(goal.id)">
            Delete
          </Button>
        </div>
      </Card>
    </div>

    <Modal :show="showModal" title="Create Savings Goal" @close="closeModal">
      <form @submit.prevent="saveGoal" class="space-y-4">
        <div>
          <label class="block mb-2 font-medium">Goal Name</label>
          <input v-model="form.name" type="text" required
                 class="w-full px-3 py-2 border rounded dark:bg-gray-700" 
                 placeholder="e.g., Emergency Fund, Vacation" />
        </div>

        <div>
          <label class="block mb-2 font-medium">Target Amount</label>
          <input v-model.number="form.targetAmount" type="number" step="0.01" required
                 class="w-full px-3 py-2 border rounded dark:bg-gray-700" 
                 placeholder="0.00" />
        </div>

        <div>
          <label class="block mb-2 font-medium">Current Amount</label>
          <input v-model.number="form.currentAmount" type="number" step="0.01" required
                 class="w-full px-3 py-2 border rounded dark:bg-gray-700" 
                 placeholder="0.00" />
        </div>

        <div>
          <label class="block mb-2 font-medium">Deadline</label>
          <input v-model="form.deadline" type="date" required
                 class="w-full px-3 py-2 border rounded dark:bg-gray-700" />
        </div>

        <!-- Currency is set to app base currency, selector removed -->

        <div class="flex gap-2">
          <Button type="button" variant="secondary" class="flex-1" @click="closeModal">
            Cancel
          </Button>
          <Button type="submit" class="flex-1">Create Goal</Button>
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
import type { Goal } from '@/types'

const dbStore = useDatabaseStore()
const currencyStore = useCurrencyStore()
const settings = useSettingsStore()
const uiStore = useUIStore()

const showModal = ref(false)
const form = ref({
  name: '',
  targetAmount: 0,
  currentAmount: 0,
  deadline: ''
})

const goals = computed(() => {
  void dbStore.lastUpdated
  return dbStore.getGoals?.() || []
})

function getProgressPercent(goal: Goal): number {
  return Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
}

function getDaysRemaining(deadline: string): number {
  const now = new Date()
  const end = new Date(deadline)
  const diff = end.getTime() - now.getTime()
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
}

function formatCurrency(amount: number, from?: string): string {
  const to = settings.baseCurrency
  const converted = from ? convertAmount(amount, from, to, currencyStore.rates) : amount
  return formatCurr(converted, to, currencyStore.rates)
}

function addToGoal(goal: Goal) {
  const amount = prompt('How much would you like to add?')
  if (amount && !isNaN(parseFloat(amount))) {
    dbStore.updateGoal?.(goal.id, {
      currentAmount: goal.currentAmount + parseFloat(amount)
    })
  }
}

function saveGoal() {
  dbStore.addGoal?.({ ...form.value, currency: settings.baseCurrency })
  closeModal()
}

function deleteGoal(id: number) {
  uiStore.askConfirm('Are you sure you want to delete this goal?', { okText: 'Delete', cancelText: 'Cancel' }).then(ok => {
    if (!ok) return
    dbStore.deleteGoal?.(id)
  })
}

function closeModal() {
  showModal.value = false
  form.value = { name: '', targetAmount: 0, currentAmount: 0, deadline: '' }
}
</script>