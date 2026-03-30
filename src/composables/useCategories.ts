import { ref, computed, reactive } from 'vue'
import type { Category, CategoryValidation } from '@/types'
import { useCategoryStore } from '@/stores/categories'
import { useUIStore } from '@/stores/ui'

/**
 * Comprehensive category management composable
 * Handles validation, CRUD, search, filtering, and business logic
 */
export function useCategories() {
  const categoryStore = useCategoryStore()
  const uiStore = useUIStore()

  // Form state
  const form = reactive<Category>({
    name: '',
    emoji: '📌',
    color: '#FF6B6B',
    type: 'expense',
    description: ''
  })

  const editingId = ref<string | null>(null)
  const searchQuery = ref('')
  const selectedType = ref<'income' | 'expense' | 'all'>('all')

  /**
   * Validation rules
   */
  const validate = (): CategoryValidation => {
    const errors: Record<string, string> = {}

    // Name validation
    if (!form.name?.trim()) {
      errors.name = 'Category name is required'
    } else if (form.name.length > 50) {
      errors.name = 'Category name must be 50 characters or less'
    }

    // Check for duplicates (excluding current edit)
    const allCategories = categoryStore.getAllCategories()
    const isDuplicate = allCategories.some(
      (c) => c.name.toLowerCase() === form.name.toLowerCase() && c.name !== editingId.value
    )
    if (isDuplicate) {
      errors.name = 'Category name already exists'
    }

    // Emoji validation
    if (!form.emoji?.trim()) {
      errors.emoji = 'Emoji is required'
    }

    // Color validation
    if (!form.color?.match(/^#[0-9A-F]{6}$/i)) {
      errors.color = 'Invalid color format'
    }

    // Type validation
    if (!['income', 'expense'].includes(form.type)) {
      errors.type = 'Invalid category type'
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    }
  }

  /**
   * Save category (create or update)
   */
  const save = async (): Promise<boolean> => {
    const validation = validate()

    if (!validation.isValid) {
      Object.values(validation.errors).forEach((error) => {
        uiStore.notify(error, 'error')
      })
      return false
    }

    try {
      if (editingId.value) {
        // Delete old and add new (since store uses name as key)
        categoryStore.deleteCategory(editingId.value)
        categoryStore.addCategory({ ...form })
        uiStore.notify(`Category "${form.name}" updated successfully`, 'success')
      } else {
        categoryStore.addCategory({ ...form })
        uiStore.notify(`Category "${form.name}" created successfully`, 'success')
      }

      reset()
      return true
    } catch (error) {
      uiStore.notify('Failed to save category', 'error')
      return false
    }
  }

  /**
   * Delete category with confirmation
   */
  const deleteCategory = async (categoryName: string): Promise<boolean> => {
    return new Promise((resolve) => {
      uiStore.askConfirm(
        `Are you sure you want to delete "${categoryName}"? This action cannot be undone.`,
        { okText: 'Delete', cancelText: 'Cancel' }
      ).then((confirmed) => {
        if (confirmed) {
          try {
            categoryStore.deleteCategory(categoryName)
            uiStore.notify(`Category "${categoryName}" deleted successfully`, 'success')
            resolve(true)
          } catch (error) {
            uiStore.notify('Failed to delete category', 'error')
            resolve(false)
          }
        } else {
          resolve(false)
        }
      })
    })
  }

  /**
   * Edit existing category
   */
  const edit = (category: Category): void => {
    editingId.value = category.name
    Object.assign(form, { ...category })
  }

  /**
   * Reset form to initial state
   */
  const reset = (): void => {
    editingId.value = null
    form.name = ''
    form.emoji = '📌'
    form.color = '#FF6B6B'
    form.type = 'expense'
    form.description = ''
  }

  /**
   * Get all categories with filters
   */
  const filteredCategories = computed(() => {
    let result = categoryStore.getAllCategories()

    // Apply type filter
    if (selectedType.value !== 'all') {
      result = result.filter((c) => c.type === selectedType.value)
    }

    // Apply search filter
    if (searchQuery.value.trim()) {
      const query = searchQuery.value.toLowerCase()
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.description?.toLowerCase().includes(query)
      )
    }

    return result
  })

  /**
   * Get custom categories only
   */
  const customCategories = computed(() => categoryStore.customCategories)

  /**
   * Get default categories only
   */
  const defaultCategories = computed(() =>
    categoryStore.getAllCategories().filter((c) => c.isDefault !== false)
  )

  /**
   * Get categories by type
   */
  const getCategoriesByType = (type: 'income' | 'expense') => {
    return categoryStore.getAllCategories().filter((c) => c.type === type)
  }

  /**
   * Check if category exists
   */
  const existsCategory = (name: string): boolean => {
    return categoryStore.getAllCategories().some(
      (c) => c.name.toLowerCase() === name.toLowerCase()
    )
  }

  /**
   * Get category by name
   */
  const getCategory = (name: string): Category | undefined => {
    return categoryStore.getAllCategories().find(
      (c) => c.name.toLowerCase() === name.toLowerCase()
    )
  }

  /**
   * Duplicate a category with new name
   */
  const duplicateCategory = async (categoryName: string): Promise<boolean> => {
    const original = getCategory(categoryName)
    if (!original) return false

    const newName = `${original.name} (Copy)`
    if (existsCategory(newName)) {
      uiStore.notify('A copy of this category already exists', 'warning')
      return false
    }

    try {
      categoryStore.addCategory({
        ...original,
        name: newName
      })
      uiStore.notify(`Category duplicated as "${newName}"`, 'success')
      return true
    } catch (error) {
      uiStore.notify('Failed to duplicate category', 'error')
      return false
    }
  }

  /**
   * Reset all custom categories to defaults
   */
  const resetToDefaults = async (): Promise<boolean> => {
    return new Promise((resolve) => {
      uiStore.askConfirm(
        'Reset all custom categories? This will remove all your custom categories.',
        { okText: 'Reset', cancelText: 'Cancel' }
      ).then((confirmed) => {
        if (confirmed) {
          try {
            categoryStore.customCategories.forEach((cat) => {
              categoryStore.deleteCategory(cat.name)
            })
            reset()
            uiStore.notify('Categories reset to defaults', 'success')
            resolve(true)
          } catch (error) {
            uiStore.notify('Failed to reset categories', 'error')
            resolve(false)
          }
        } else {
          resolve(false)
        }
      })
    })
  }

  return {
    // State
    form,
    editingId,
    searchQuery,
    selectedType,

    // Computed
    filteredCategories,
    customCategories,
    defaultCategories,

    // Methods
    validate,
    save,
    deleteCategory,
    edit,
    reset,
    getCategoriesByType,
    existsCategory,
    getCategory,
    duplicateCategory,
    resetToDefaults
  }
}
