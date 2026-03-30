<template>
  <Modal :show="show" title="Manage Categories" @close="$emit('close')">
    <div class="space-y-6">
      <!-- Add New Category Form -->
      <form @submit.prevent="addCategory" class="border-b pb-6">
        <h3 class="font-semibold mb-4 text-lg">✨ Add New Category</h3>
        <div class="space-y-4">
          <!-- Category Name -->
          <div>
            <label class="block mb-2 text-sm font-medium">Category Name</label>
            <input 
              v-model="newCategory.name" 
              type="text" 
              placeholder="e.g., Entertainment, Gaming, etc."
              required
              class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          
          <!-- Emoji Picker -->
          <div>
            <label class="block mb-2 text-sm font-medium">Select Emoji</label>
              <div class="relative">
                          <button
                            type="button"
                            @click="showEmojiPicker = !showEmojiPicker"
                            class="w-full px-4 py-3 border rounded-lg text-left flex items-center justify-between dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                          >
                            <span class="flex items-center gap-3">
                              <span class="emoji-display">{{ newCategory.emoji }}</span>
                              <span class="text-gray-600 dark:text-gray-300">Click to change emoji</span>
                            </span>
                            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                            </svg>
                          </button>
              
                          <div v-if="showEmojiPicker" class="absolute z-50 mt-2 card rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 w-80">
                            <div class="flex justify-between items-center p-3 border-b dark:border-gray-700">
                              <span class="font-semibold text-sm">Choose an Emoji</span>
                              <button type="button" @click="showEmojiPicker = false" class="text-gray-400 hover:text-gray-600">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                                </svg>
                              </button>
                            </div>
                            <div class="p-3">
                              <EmojiPicker
                                :native="true"
                                :hide-search="false"
                                :theme="settingsColorTheme"
                                :display-recent="true"
                                @select="selectEmoji"
                                class="rounded-lg border border-gray-200 dark:border-gray-700"
                              />

                              <div class="mt-3">
                                <p class="text-sm text-gray-500 mb-2">Quick category presets</p>
                                <CategoryPicker
                                  :categories="pickerDefaults"
                                  v-model="newCategory.value.name"
                                  :useIcons="true"
                                  @select="(c)=>{ newCategory.value.emoji = c.emoji; newCategory.value.color = c.color }"
                                />
                              </div>

                              <div class="mt-3">
                                <p class="text-sm text-gray-500 mb-2">Quick Emojis</p>
                                <div class="flex gap-2 overflow-x-auto py-2">
                                  <button v-for="e in altEmojis" :key="e" type="button" @click="newCategory.value.emoji = e" class="w-10 h-10 rounded-lg border flex items-center justify-center text-2xl">{{ e }}</button>
                                </div>
                              </div>
                            </div>
                          </div>
            </div>
          </div>
          
          <!-- Color Picker -->
          <div>
            <label class="block mb-2 text-sm font-medium">Select Color</label>
            <div class="flex items-center gap-4">
              <!-- Current Color Display -->
              <div 
                class="w-16 h-16 rounded-lg border-2 border-gray-300 dark:border-gray-600 shadow-inner cursor-pointer transition-transform hover:scale-105"
                :style="{ backgroundColor: newCategory.color }"
                @click="showColorPicker = !showColorPicker"
              ></div>
              
              <!-- Color Value Display -->
              <div class="flex-1">
                <input 
                  v-model="newCategory.color" 
                  type="text"
                  readonly
                  class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:text-white font-mono text-sm"
                />
              </div>
            </div>
            
            <!-- Color Picker Popup -->
            <div v-if="showColorPicker" class="mt-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Sketch 
                v-model="newCategory.color"
                :disable-alpha="false"
              />
              <button
                type="button"
                @click="applyColor"
                class="mt-3 w-full px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
          
          <!-- Type selector -->
          <div>
            <label class="block mb-2 text-sm font-medium">Type</label>
            <select v-model="newCategory.type" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700">
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <!-- Submit Button -->
          <Button type="submit" class="w-full py-3 text-base font-semibold">
            <span v-if="editingCategory">💾 Save Category</span>
            <span v-else>➕ Add Category</span>
          </Button>
        </div>
      </form>
      
      <!-- Existing Categories List -->
      <div>
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-semibold text-lg">📋 Your Custom Categories</h3>
          <span class="px-3 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full text-sm font-medium">
            {{ customCategories.length }} categories
          </span>
        </div>
        
        <div v-if="customCategories.length === 0" class="text-center py-12 text-gray-500">
          <p class="text-lg mb-2">No custom categories yet</p>
          <p class="text-sm">Create your first category above!</p>
        </div>
        
        <div v-else class="space-y-3">
          <div class="mb-2">
            <input
              v-model="searchTerm"
              type="text"
              placeholder="Search categories..."
              class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div class="space-y-2 max-h-96 overflow-y-auto pr-2">          <div 
            v-for="cat in filteredCategories" 
            :key="cat.name"
            class="group flex items-center justify-between p-4 card rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all"
          >
            <div class="flex items-center gap-4">
              <!-- Emoji -->
              <span class="category-item-emoji">{{ cat.emoji }}</span>
              
              <!-- Name & Color -->
              <div>
                <p class="font-semibold text-base">{{ cat.name }}</p>
                <div class="flex items-center gap-2 mt-1">
                  <div 
                    class="w-6 h-6 rounded border border-gray-300 dark:border-gray-600"
                    :style="{ backgroundColor: cat.color }"
                  ></div>
                  <span class="text-xs text-gray-500 font-mono">{{ cat.color }}</span>
                </div>
              </div>
            </div>
            
            <!-- Actions -->
            <div class="flex items-center gap-2">
              <button
                @click="editCategory(cat)"
                class="opacity-0 group-hover:opacity-100 px-3 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
              >
                ✏️ Edit
              </button>
              <button
                @click="deleteCategory(cat.name)"
                class="opacity-0 group-hover:opacity-100 px-3 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
              >
                🗑️ Delete
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Quick Color Presets -->
      <div class="border-t pt-4">
        <p class="text-sm text-gray-500 mb-2">💡 Quick Color Presets:</p>
        <div class="grid grid-cols-10 gap-2">
          <button
            v-for="preset in colorPresets"
            :key="preset"
            type="button"
            @click="newCategory.color = preset"
            class="w-10 h-10 rounded-lg border-2 transition-transform hover:scale-110"
            :class="newCategory.color === preset ? 'border-black dark:border-white' : 'border-gray-300 dark:border-gray-600'"
            :style="{ backgroundColor: preset }"
          ></button>
        </div>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useCategoryStore } from '@/stores/categories'
import { useUIStore } from '@/stores/ui'
import { useSettingsStore } from '@/stores/settings'
import Modal from './Modal.vue'
import Button from './Button.vue'
import EmojiPicker from 'vue3-emoji-picker'
import 'vue3-emoji-picker/css'
import { altEmojis, altColors } from '@/utils/emoji-presets'
import { Sketch } from '@ckpack/vue-color'
import CategoryPicker from './CategoryPicker.vue'

defineProps<{ show: boolean }>()
defineEmits<{ close: [] }>()

const categoryStore = useCategoryStore()
const uiStore = useUIStore()
const settings = useSettingsStore()

const showEmojiPicker = ref(false)
const showColorPicker = ref(false)
const editingCategory = ref<string | null>(null)

const newCategory = ref({ 
  name: '', 
  emoji: '📌', 
  color: '#FF6B6B',
  type: 'expense'
})

const searchTerm = ref('')
const settingsColorTheme = computed(() => settings.colorTheme ? settings.colorTheme.toLowerCase() : 'light')

const customCategories = computed(() => categoryStore.customCategories)
const filteredCategories = computed(() => {
  const s = searchTerm.value.trim().toLowerCase()
  if (!s) return customCategories.value
  return customCategories.value.filter(c => c.name.toLowerCase().includes(s) || c.type?.toLowerCase().includes(s))
})

// Color presets for quick selection
const colorPresets = [
  '#FF6B6B', '#4ECDC4', '#95E1D3', '#F38181', '#AA96DA',
  '#FCBAD3', '#A8DADC', '#FFA07A', '#FFB6C1', '#DEB887',
  '#98D8C8', '#87CEEB', '#F7DC6F', '#FF69B4', '#B0C4DE',
  '#32CD32', '#FF4500', '#9370DB', '#20B2AA', '#F0E68C',
  '#FF1493', '#00CED1', '#FFD700', '#DC143C', '#8A2BE2',
  '#FF8C00', '#00FA9A', '#1E90FF', '#FF6347', '#7B68EE'
]

function selectEmoji(emoji: any) {
  newCategory.value.emoji = emoji.i
  showEmojiPicker.value = false
}

function addCategory() {
  if (newCategory.value.name.trim()) {
    if (editingCategory.value) {
      // Update existing category
      categoryStore.deleteCategory(editingCategory.value)
      // ensure color string
      const cat = { ...newCategory.value }
      categoryStore.addCategory(cat)
      editingCategory.value = null
    } else {
      // Add new category
      const cat = { ...newCategory.value }
      categoryStore.addCategory(cat)
    }
    
    // Reset form
    newCategory.value = { 
      name: '', 
      emoji: '📌', 
      color: '#FF6B6B',
      type: 'expense'
    }
    showColorPicker.value = false
  }
}

function applyColor() {
  // Normalize the color value from the color picker component
  const c = newCategory.value.color as any
  if (!c) return showColorPicker.value = false
  if (typeof c === 'string') {
    // already a string
    showColorPicker.value = false
    return
  }
  // attempt common properties
  const hex = c.hex || c.hexString || c.hex8 || c._hex
  newCategory.value.color = hex || '#FF6B6B'
  showColorPicker.value = false
}

function editCategory(cat: any) {
  newCategory.value = { ...cat }
  editingCategory.value = cat.name
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function deleteCategory(name: string) {
  uiStore.askConfirm(`Delete category "${name}"? This action cannot be undone.`, { okText: 'Delete', cancelText: 'Cancel' }).then(ok => {
    if (!ok) return
    categoryStore.deleteCategory(name)
  })
}
</script>

<style>
/* Emoji Picker Styling Override */
.v3-emoji-picker {
  @apply border-none shadow-none;
  max-height: 350px;
}

.v3-emoji-picker .v3-header {
  @apply dark:bg-gray-700;
}

.v3-emoji-picker .v3-body {
  @apply dark:bg-gray-800;
}

/* Color Picker Styling */
.vc-sketch {
  @apply shadow-none;
  width: 100% !important;
}

.emoji-display {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 9999px;
  border: 2px solid #e2e8f0;
  font-size: 1.65rem;
  line-height: 1;
  text-align: center;
}

.category-item-emoji {
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 9999px;
  border: 2px solid #e2e8f0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  line-height: 1;
}
</style>
