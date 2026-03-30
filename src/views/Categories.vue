<template>
  <Layout>
    <div class="p-6">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold mb-2">🏷️ Categories</h1>
        <p class="text-gray-600 dark:text-gray-400">
          Organize your transactions by creating and managing custom categories
        </p>
      </div>

      <!-- Main Content Grid -->
      <div class="grid lg:grid-cols-3 gap-8">
        <!-- Form Section (Left/Top) -->
        <div class="lg:col-span-1">
          <div class="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto">
            <h2 class="text-lg font-semibold mb-4">
              <span v-if="editingId">✏️ Edit Category</span>
              <span v-else>➕ Create New</span>
            </h2>
            <CategoryForm @saved="onCategorySaved" @cancelled="onFormCancelled" :editing-id="editingId" />
          </div>
        </div>

        <!-- List Section (Right/Bottom) -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Stats -->
          <div class="grid grid-cols-3 gap-4">
            <div class="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 text-center">
              <div class="text-2xl font-bold">{{ categoriesStore.totalCount }}</div>
              <div class="text-xs text-gray-600 dark:text-gray-400 mt-1">Total Categories</div>
            </div>
            <div class="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 text-center">
              <div class="text-2xl font-bold">{{ expenseCount }}</div>
              <div class="text-xs text-gray-600 dark:text-gray-400 mt-1">💸 Expense</div>
            </div>
            <div class="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 text-center">
              <div class="text-2xl font-bold">{{ incomeCount }}</div>
              <div class="text-xs text-gray-600 dark:text-gray-400 mt-1">💰 Income</div>
            </div>
          </div>

          <!-- All Categories -->
          <div class="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <h2 class="text-lg font-semibold mb-4">All Categories</h2>
            <CategoryList
              :categories="allCategories"
              :search-query="searchQuery"
              :selected-type="selectedType"
              @edit="handleEdit"
              @delete="handleDelete"
              @duplicate="handleDuplicate"
            />
          </div>

          <!-- Default Categories Reference -->
          <div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-900 rounded-lg p-6">
            <h3 class="font-semibold mb-4 flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Default Categories
            </h3>
            <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">
              These categories are always available. You can create custom ones to better organize your specific needs.
            </p>
            <CategoryList :categories="defaultCategories" :hide-description="true" />
          </div>

          <!-- Bulk Actions -->
          <div class="flex gap-3">
            <button
              @click="handleResetDefaults"
              class="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium transition-colors"
            >
              🔄 Reset to Defaults
            </button>
            <button
              @click="handleExport"
              class="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium transition-colors"
            >
              📥 Export
            </button>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Layout from '@/components/Layout.vue'
import CategoryForm from '@/components/CategoryForm.vue'
import CategoryList from '@/components/CategoryList.vue'
import { useCategories } from '@/composables/useCategories'
import { useCategoryStore } from '@/stores/categories'
import { useUIStore } from '@/stores/ui'

const categoriesStore = useCategoryStore()
const uiStore = useUIStore()
const { deleteCategory, duplicateCategory, resetToDefaults, searchQuery, selectedType, edit } = useCategories()

const editingId = ref<string | null>(null)
const allCategories = computed(() => categoriesStore.getAllCategories())
const defaultCategories = computed(() => allCategories.value.filter((c) => c.isDefault))

const expenseCount = computed(() => allCategories.value.filter((c) => c.type === 'expense').length)
const incomeCount = computed(() => allCategories.value.filter((c) => c.type === 'income').length)

const handleEdit = (category: any) => {
  edit(category)
  editingId.value = category.name
}

const handleDelete = async (categoryName: string) => {
  const success = await deleteCategory(categoryName)
  if (success && editingId.value === categoryName) {
    editingId.value = null
  }
}

const handleDuplicate = async (categoryName: string) => {
  await duplicateCategory(categoryName)
}

const handleResetDefaults = async () => {
  await resetToDefaults()
  editingId.value = null
}

const handleExport = () => {
  const json = categoriesStore.exportCategories()
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `categories-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
  uiStore.notify('Categories exported successfully', 'success')
}

const onCategorySaved = (categoryName: string) => {
  editingId.value = null
}

const onFormCancelled = () => {
  editingId.value = null
}
</script>

<style scoped>
/* Sticky form for desktop view */
@media (min-width: 1024px) {
  .sticky {
    position: sticky;
    top: 2rem;
  }
}
</style>

