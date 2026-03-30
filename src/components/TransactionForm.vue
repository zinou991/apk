<template>
  <form @submit.prevent="onSubmit" class="space-y-4">
    <div>
      <label class="block mb-2">Type</label>
      <div class="flex gap-2">
        <button type="button" @click="local.type = 'expense'" :class="['flex-1 py-2 rounded border-2', local.type === 'expense' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-300']">Expense</button>
        <button type="button" @click="local.type = 'income'" :class="['flex-1 py-2 rounded border-2', local.type === 'income' ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-300']">Income</button>
      </div>
    </div>

    <div class="flex gap-3">
      <div class="flex-1">
        <label class="block text-sm font-medium mb-1">Amount</label>
        <input v-model.number="local.amount" type="number" class="w-full input" placeholder="0.00" required />
      </div>
      <div class="w-40">
        <label class="block text-sm font-medium mb-1">Wallet</label>
        <select v-model.number="local.walletId" @change="onWalletChange" class="w-full px-3 py-2 border rounded dark:bg-gray-700">
          <option v-for="w in wallets" :key="w.id" :value="w.id">{{ w.name }}</option>
          <option :value="-1">+ Add Wallet</option>
        </select>
      </div>
    </div>

    <div>
      <label class="block text-sm font-medium mb-1">Category</label>
      <div class="overflow-x-auto py-2">
        <div class="flex gap-2 w-max">
          <button
            v-for="cat in filteredCategories"
            :key="cat.name"
            type="button"
            @click="local.category = cat.name"
            :class="['flex flex-col items-center p-2 rounded-lg border', local.category === cat.name ? 'border-primary-600 bg-primary-50' : 'border-transparent hover:border-gray-200']"
            style="min-width:64px"
          >
            <div class="text-2xl">{{ cat.emoji }}</div>
            <div class="text-xs mt-1">{{ cat.name }}</div>
          </button>
        </div>
      </div>
    </div>

    <div>
      <label class="block text-sm font-medium mb-1">Date</label>
      <input v-model="local.date" type="date" class="w-full px-3 py-2 border rounded dark:bg-gray-700" />
    </div>

    <div>
      <label class="block text-sm font-medium mb-1">Description</label>
      <input v-model="local.description" type="text" class="w-full input" />
    </div>

    <div class="flex gap-2">
      <button type="button" @click="$emit('cancel')" class="flex-1 px-4 py-2 border rounded">Cancel</button>
      <button type="submit" class="flex-1 bg-primary-500 text-white px-4 py-2 rounded">{{ submitLabel }}</button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import { useUIStore } from '@/stores/ui'
import { useDatabaseStore } from '@/stores/database'
import { useCategoryStore } from '@/stores/categories'
import { useCurrencyStore } from '@/stores/currency'
import { useSettingsStore } from '@/stores/settings'
import type { Transaction } from '@/types'
import { categories as defaultCategories } from '@/utils/categories'

const props = defineProps<{ initial?: Partial<Transaction>, submitLabel?: string }>()
const emit = defineEmits(['submit','cancel'])

const db = useDatabaseStore()
const catStore = useCategoryStore()
const currency = useCurrencyStore()
const settings = useSettingsStore()

const wallets = computed(() => db.getWallets())
const allCategories = computed(() => catStore.getAllCategories())
const mergedCategories = computed(() => {
  const map: Record<string, any> = {}
  for (const c of [...defaultCategories, ...catStore.getAllCategories()]) map[c.name] = c
  return Object.values(map) as any[]
})
const local = reactive<any>({
  amount: props.initial?.amount ?? 0,
  category: props.initial?.category ?? (allCategories.value[0]?.name || 'Other'),
  walletId: props.initial?.walletId ?? (wallets.value[0]?.id ?? 0),
  date: props.initial?.date ? (new Date(props.initial.date).toISOString().split('T')[0]) : new Date().toISOString().split('T')[0],
  description: props.initial?.description ?? '',
  type: props.initial?.type ?? 'expense'
})

const uiStore = useUIStore()

function onWalletChange(e?: Event) {
  // if user selected the Add Wallet option (value -1), open the global wallet modal
  if (local.walletId === -1) {
    uiStore.showWalletModal = true
  }
}

const filteredCategories = computed(() => mergedCategories.value.filter((c:any)=>!c.type||c.type===local.type))

function onSubmit() {
  // Ensure we emit a full ISO datetime (with current time) rather than a date-only string.
  // This avoids timezone/UTC parsing issues where 'YYYY-MM-DD' can become midnight UTC
  // and show as many hours ago in the UI. Preserve the selected date but use the
  // current local time for hours/minutes so newly added items appear "just now".
  const dateStr: string = local.date || new Date().toISOString().split('T')[0]
  const [y, m, d] = dateStr.split('-').map(s => parseInt(s, 10))
  const now = new Date()
  const dt = new Date(now.getFullYear() === y && (now.getMonth()+1) === m && now.getDate() === d
    ? now
    : new Date(y, m - 1, d, now.getHours(), now.getMinutes(), now.getSeconds())
  )
  const payload = { ...local, currency: settings.baseCurrency, date: dt.toISOString() }
  emit('submit', payload)
}

const submitLabel = props.submitLabel || (props.initial ? 'Update' : 'Save')
</script>

<style scoped>
.input { padding: .5rem; border-radius: .375rem; }
</style>
