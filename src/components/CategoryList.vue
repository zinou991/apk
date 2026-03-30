<template>
  <div class="space-y-4">
    <!-- Search & Filter -->
    <div class="flex gap-3">
      <div class="flex-1 relative">
        <input
          v-model="localSearchQuery"
          type="text"
          placeholder="Search categories..."
          class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:text-white"
        />
        <svg v-if="localSearchQuery" @click="localSearchQuery = ''" class="w-5 h-5 absolute right-3 top-2.5 text-gray-400 cursor-pointer hover:text-gray-600">
          <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </div>

      <select
        v-model="localSelectedType"
        class="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:text-white"
      >
        <option value="all">All Types</option>
        <option value="expense">💸 Expense</option>
        <option value="income">💰 Income</option>
      </select>
    </div>

    <!-- Categories Display -->
    <div v-if="displayedCategories.length === 0" class="text-center py-12 text-gray-500">
      <p class="text-lg mb-2">📭 No categories found</p>
      <p class="text-sm">{{ localSearchQuery ? 'Try adjusting your search' : 'Create your first category' }}</p>
    </div>

    <!-- Categories Grid/List -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
      <div
        v-for="category in displayedCategories"
        :key="category.name"
        class="group flex items-center justify-between p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:shadow-md transition-all"
      >
        <!-- Category Info -->
        <div class="flex items-center gap-4 min-w-0 flex-1">
          <div
            class="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 text-lg border-2 border-gray-200"
            :style="{ backgroundColor: category.color }"
          >
            {{ category.emoji }}
          </div>

          <div class="min-w-0 flex-1">
            <p class="font-semibold truncate">{{ category.name }}</p>
            <div class="flex gap-2 mt-1">
              <span class="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded">
                {{ category.type === 'income' ? '💰' : '💸' }}
              </span>
              <span v-if="category.isDefault" class="text-xs px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded">
                Default
              </span>
            </div>
            <p v-if="category.description && !hideDescription" class="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
              {{ category.description }}
            </p>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-2 ml-2 flex-shrink-0">
          <button
            v-if="!category.isDefault && onEdit"
            @click="onEdit(category)"
            class="opacity-0 group-hover:opacity-100 p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
            title="Edit"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>

          <button
            v-if="!category.isDefault && onDelete"
            @click="onDelete(category.name)"
            class="opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
            title="Delete"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3H4v2h16V7h-3z" />
            </svg>
          </button>

          <button
            v-if="onDuplicate"
            @click="onDuplicate(category.name)"
            class="opacity-0 group-hover:opacity-100 p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-all"
            title="Duplicate"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Results Summary -->
    <div v-if="displayedCategories.length > 0" class="text-xs text-gray-500 text-center pt-2">
      Showing {{ displayedCategories.length }} of {{ totalCategories }} categories
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Category } from '@/types'

interface Props {
  categories: Category[]
  searchQuery?: string
  selectedType?: 'income' | 'expense' | 'all'
  hideDescription?: boolean
  onEdit?: (category: Category) => void
  onDelete?: (categoryName: string) => void
  onDuplicate?: (categoryName: string) => void
}

const props = withDefaults(defineProps<Props>(), {
  searchQuery: '',
  selectedType: 'all',
  hideDescription: false
})

const localSearchQuery = ref(props.searchQuery)
const localSelectedType = ref(props.selectedType)

const displayedCategories = computed(() => {
  let result = [...props.categories]

  // Filter by type
  if (localSelectedType.value !== 'all') {
    result = result.filter((c) => c.type === localSelectedType.value)
  }

  // Filter by search query
  if (localSearchQuery.value.trim()) {
    const query = localSearchQuery.value.toLowerCase()
    result = result.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.description?.toLowerCase().includes(query)
    )
  }

  return result
})

const totalCategories = computed(() => props.categories.length)
</script>

<style scoped>
button {
  transition: opacity 0.2s ease;
}
</style>
