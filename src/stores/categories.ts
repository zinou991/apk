import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { categories as defaultCategories } from '@/utils/categories'
import type { Category } from '@/types'

export const useCategoryStore = defineStore('categories', () => {
  const customCategories = ref<Category[]>([])
  const historyStack = ref<Category[][]>([])

  /**
   * Load categories from localStorage
   */
  function loadCategories() {
    try {
      const saved = localStorage.getItem('custom_categories')
      if (saved) {
        customCategories.value = JSON.parse(saved)
      }
    } catch (error) {
      console.error('Failed to load categories:', error)
    }
  }

  /**
   * Save categories to localStorage with history
   */
  function saveCategories() {
    try {
      localStorage.setItem('custom_categories', JSON.stringify(customCategories.value))
      // Keep history for undo (limit to 10 states)
      historyStack.value.push([...customCategories.value])
      if (historyStack.value.length > 10) {
        historyStack.value.shift()
      }
    } catch (error) {
      console.error('Failed to save categories:', error)
    }
  }

  /**
   * Add or replace a category
   */
  function addCategory(category: Category) {
    // Ensure timestamps
    const timestamp = Date.now()
    const categoryWithMeta: Category = {
      ...category,
      createdAt: category.createdAt || timestamp,
      updatedAt: timestamp
    }

    // Remove if exists (update scenario)
    customCategories.value = customCategories.value.filter((c) => c.name !== category.name)

    // Add the new category
    customCategories.value.push(categoryWithMeta)
    saveCategories()
  }

  /**
   * Delete a category by name
   */
  function deleteCategory(name: string) {
    const indexBefore = customCategories.value.length
    customCategories.value = customCategories.value.filter((c) => c.name !== name)

    if (customCategories.value.length < indexBefore) {
      saveCategories()
    }
  }

  /**
   * Get all categories (default + custom)
   */
  function getAllCategories(): Category[] {
    return [
      ...defaultCategories.map((c) => ({ ...c, isDefault: true })),
      ...customCategories.value
    ]
  }

  /**
   * Get custom categories only
   */
  const customOnly = computed(() => customCategories.value)

  /**
   * Get categories count
   */
  const totalCount = computed(() => getAllCategories().length)
  const customCount = computed(() => customCategories.value.length)

  /**
   * Search categories
   */
  function searchCategories(query: string): Category[] {
    const lowerQuery = query.toLowerCase()
    return getAllCategories().filter(
      (c) =>
        c.name.toLowerCase().includes(lowerQuery) ||
        c.description?.toLowerCase().includes(lowerQuery)
    )
  }

  /**
   * Undo last change
   */
  function undo() {
    if (historyStack.value.length > 0) {
      const previousState = historyStack.value.pop()
      if (previousState) {
        customCategories.value = previousState
        localStorage.setItem('custom_categories', JSON.stringify(customCategories.value))
      }
    }
  }

  /**
   * Export categories as JSON
   */
  function exportCategories(): string {
    return JSON.stringify(customCategories.value, null, 2)
  }

  /**
   * Import categories from JSON
   */
  function importCategories(jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString)
      if (Array.isArray(parsed)) {
        customCategories.value = parsed
        saveCategories()
        return true
      }
      return false
    } catch (error) {
      console.error('Failed to import categories:', error)
      return false
    }
  }

  /**
   * Clear all custom categories
   */
  function clearCustom() {
    historyStack.value.push([...customCategories.value])
    customCategories.value = []
    localStorage.removeItem('custom_categories')
  }

  loadCategories()

  return {
    customCategories: customOnly,
    addCategory,
    deleteCategory,
    getAllCategories,
    searchCategories,
    undo,
    exportCategories,
    importCategories,
    clearCustom,
    totalCount,
    customCount
  }
})
