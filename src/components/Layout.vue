<template>
  <div class="flex flex-col h-screen">
    <header class="bg-primary-500 text-white px-4 py-3 flex items-center justify-between">
      <h1 class="text-xl font-bold">💰 MoneyFlow Pro</h1>
      <button @click="toggleMenu" class="hidden">
        <span class="text-2xl">☰</span>
      </button>
    </header>

    <div class="flex flex-1 overflow-hidden pb-16 md:pb-0"> 
      <nav class="w-64 nav-surface p-4 hidden md:block">
        <router-link
          v-for="item in menuItems"
          :key="item.path"
          :to="item.path"
          class="block px-4 py-2 mb-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
          active-class="bg-primary-500 text-white"
        >
          {{ item.icon }} {{ item.name }}
        </router-link>
      </nav>

      <main class="flex-1 overflow-y-auto p-6 page-surface">
        <slot />
      </main>
    </div>

    <!-- Mobile bottom navigation -->
    <nav class="fixed bottom-0 left-0 right-0 z-40 md:hidden">
      <div class="mx-auto max-w-xl px-4">
        <div class="relative bg-white dark:bg-gray-800 border-t nav-surface rounded-t-xl shadow-md py-2 flex items-center justify-between px-6">
          <router-link :to="'/dashboard'" class="flex-1 text-center" :class="isActive('/dashboard') ? activeClass : inactiveClass">
            <svg xmlns="http://www.w3.org/2000/svg" class="mx-auto h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M13 5v6h6"/></svg>
            <div class="text-xs mt-1">Dashboard</div>
          </router-link>

          <router-link :to="'/transactions'" class="flex-1 text-center" :class="isActive('/transactions') ? activeClass : inactiveClass">
            <svg xmlns="http://www.w3.org/2000/svg" class="mx-auto h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 14l2-2 4 4M7 10V6a2 2 0 012-2h6a2 2 0 012 2v4"/></svg>
            <div class="text-xs mt-1">Transactions</div>
          </router-link>

          <!-- Center add button (opens modal) -->
          <div class="-mt-6">
            <button @click="openAdd" class="bg-primary-500 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg focus:outline-none">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            </button>
          </div>

          <router-link :to="'/wallets'" class="flex-1 text-center" :class="isActive('/wallets') ? activeClass : inactiveClass">
            <svg xmlns="http://www.w3.org/2000/svg" class="mx-auto h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V7M7 7V5a2 2 0 012-2h6a2 2 0 012 2v2"/></svg>
            <div class="text-xs mt-1">Wallets</div>
          </router-link>

                  <div class="flex-1 text-center relative">
                    <button @click="toggleMoreMenu" :class="isActive('/more') ? activeClass : inactiveClass" class="mx-auto">
                      <svg xmlns="http://www.w3.org/2000/svg" class="mx-auto h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v.01M12 12v.01M12 18v.01"/></svg>
                      <div class="text-[10px] mt-1">More</div>
                    </button>

                    <transition name="fade">
                      <div v-if="showMoreMenu" class="absolute bottom-12 left-1/2 -translate-x-1/2 bg-white dark:bg-gray-800 border rounded-lg shadow-lg w-56 p-2 z-50">
                        <div class="flex flex-col">
                          <button @click="goTo('/settings')" class="text-left px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700">⚙️ Settings</button>
                          <button @click="goTo('/analytics')" class="text-left px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700">📉 Analytics</button>
                          <button @click="goTo('/goals')" class="text-left px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700">🎯 Goals</button>
                          <button @click="goTo('/bills')" class="text-left px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700">📝 Bills</button>
                          <button @click="goTo('/categories')" class="text-left px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700">🏷️ Categories</button>
                          <button @click="goTo('/budgets')" class="text-left px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700">📈 Budgets</button>
                        </div>
                      </div>
                    </transition>
                  </div>
        </div>
      </div>
    </nav>
  </div>

  <!-- Add Transaction Modal -->
  <Modal :show="uiStore.showAdd" title="Add Transaction" @close="closeAdd">
    <form @submit.prevent="submitAdd" class="space-y-4">
      <div>
        <label class="block mb-2">Type</label>
        <div class="flex gap-2">
          <button
            type="button"
            @click="formType = 'expense'"
            :class="['flex-1 py-2 rounded border-2', formType === 'expense' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-300']"
          >
            Expense
          </button>
          <button
            type="button"
            @click="formType = 'income'"
            :class="['flex-1 py-2 rounded border-2', formType === 'income' ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-300']"
          >
            Income
          </button>
        </div>
      </div>

      <div class="flex gap-3">
        <div class="flex-1">
          <label class="block text-sm font-medium mb-1">Amount</label>
          <input v-model.number="addAmount" type="number" class="w-full input" placeholder="0.00" />
        </div>
        <div class="w-40">
          <label class="block text-sm font-medium mb-1">Wallet</label>
          <select v-model.number="selectedWallet" @change="onWalletChange" class="w-full px-3 py-2 border rounded dark:bg-gray-700">
            <option v-for="w in wallets" :key="w.id" :value="w.id">{{ w.name }}</option>
            <option :value="-1">+ Add Wallet</option>
          </select>
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium mb-1">Category</label>
        <select v-model="selectedCategory" class="w-full px-3 py-2 border rounded dark:bg-gray-700">
          <option v-for="cat in filteredCategories" :key="cat.name" :value="cat.name">{{ cat.emoji }} {{ cat.name }}</option>
        </select>
      </div>

      <div>
        <label class="block text-sm font-medium mb-1">Date</label>
        <input v-model="selectedDate" type="date" class="w-full px-3 py-2 border rounded dark:bg-gray-700" />
      </div>

      <div>
        <label class="block text-sm font-medium mb-1">Description</label>
        <input v-model="addDescription" type="text" class="w-full input" placeholder="Coffee, groceries..." />
      </div>

      <div class="flex justify-end gap-3">
        <button @click="closeAdd" type="button" class="px-4 py-2 rounded">Cancel</button>
        <button type="submit" class="bg-primary-500 text-white px-4 py-2 rounded">Add</button>
      </div>
    </form>
  </Modal>
  <Toasts />
  <ConfirmModal />
  <GlobalWalletModal />
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Modal from '@/components/Modal.vue'
import Toasts from '@/components/Toasts.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'
import GlobalWalletModal from '@/components/GlobalWalletModal.vue'
import { useUIStore } from '@/stores/ui'
import { useDatabaseStore } from '@/stores/database'
import { useSettingsStore } from '@/stores/settings'
import { useCategoryStore } from '@/stores/categories'
import { useCurrencyStore } from '@/stores/currency'

const menuOpen = ref(false)
const menuItems = [
  { path: '/dashboard', name: 'Dashboard', icon: '📊' },
  { path: '/transactions', name: 'Transactions', icon: '💳' },
  { path: '/categories', name: 'Categories', icon: '🏷️' },
  { path: '/budgets', name: 'Budgets', icon: '📈' },
  { path: '/wallets', name: 'Wallets', icon: '💰' },
  { path: '/goals', name: 'Goals', icon: '🎯' },
  { path: '/bills', name: 'Bills', icon: '📝' },
  { path: '/analytics', name: 'Analytics', icon: '📉' },
  { path: '/settings', name: 'Settings', icon: '⚙️' }
]

function toggleMenu() {
  menuOpen.value = !menuOpen.value
}

const router = useRouter()
const showMoreMenu = ref(false)

function toggleMoreMenu() {
  showMoreMenu.value = !showMoreMenu.value
}

function goTo(path: string) {
  showMoreMenu.value = false
  router.push(path)
}

// close the quick menu when route changes
watch(() => router.currentRoute.value?.path, () => {
  showMoreMenu.value = false
})

const route = useRoute()
const activeClass = 'text-primary-500'
const inactiveClass = 'text-gray-500 dark:text-gray-400'
function isActive(path: string) {
  return route.path === path
}

const dbStore = useDatabaseStore()
const settings = useSettingsStore()
const categoryStore = useCategoryStore()
const currencyStore = useCurrencyStore()
const wallets = computed(() => dbStore.getWallets())
const allCategories = computed(() => categoryStore.getAllCategories())
const filteredCategories = computed(() => allCategories.value.filter((c: any) => !c.type || c.type === formType.value))

// form state for modal
let formType = ref<'income' | 'expense'>('expense')
const selectedCategory = ref('Other')
const selectedWallet = ref<number | null>(null)
const selectedDate = ref(new Date().toISOString().split('T')[0])

// Add modal state and handlers (visibility controlled by UI store)
const addAmount = ref<number | null>(null)
const addDescription = ref('')

function openAddLocal() {
  // initialize form defaults
  const w = wallets.value[0]
  selectedWallet.value = w ? w.id : null
  selectedCategory.value = 'Other'
  selectedDate.value = new Date().toISOString().split('T')[0]
}

const uiStore = useUIStore()

function onWalletChange() {
  if (selectedWallet.value === -1) {
    uiStore.showWalletModal = true
  }
}

function openAdd() {
  // open via global UI store and initialize local defaults
  uiStore.openAdd()
  openAddLocal()
}

// react to external open requests (other pages calling uiStore.openAdd())
watch(() => uiStore.openCounter, () => {
  if (!uiStore.showAdd) return
  const p = uiStore.addPayload
  if (p) {
    if (p.walletId !== undefined) selectedWallet.value = p.walletId
    if (p.category) selectedCategory.value = p.category
    if (p.date) selectedDate.value = p.date
    // clear payload when consumed
    uiStore.addPayload = null
  } else {
    openAddLocal()
  }
})

function closeAdd() {
  uiStore.closeAdd()
  // reset form
  addAmount.value = null
  addDescription.value = ''
}

function submitAdd() {
  if (!addAmount.value || addAmount.value === 0) {
    uiStore.notify('Please enter amount', 'error')
    return
  }
  // determine default wallet
  const walletId = selectedWallet.value || (wallets.value.length ? wallets.value[0].id : 0)
  dbStore.addTransaction({
    date: selectedDate.value,
    amount: addAmount.value!,
    currency: settings.baseCurrency,
    category: selectedCategory.value,
    description: addDescription.value,
    walletId,
    type: formType.value
  })
  closeAdd()
}
</script>