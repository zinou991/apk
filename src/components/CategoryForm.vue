<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <!-- Name Input -->
    <div>
      <label class="block text-sm font-medium mb-2">Category Name</label>
      <input
        v-model="form.name"
        type="text"
        placeholder="e.g., Groceries, Gas, Salary..."
        class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        :class="{ 'border-red-500': errors.name }"
        @input="clearError('name')"
      />
      <p v-if="errors.name" class="text-red-500 text-xs mt-1">{{ errors.name }}</p>
    </div>

    <!-- Emoji Selection -->
    <div>
      <label class="block text-sm font-medium mb-2">Select Emoji</label>
      <div class="flex gap-3 items-center">
        <button
          type="button"
          @click="showEmojiPicker = !showEmojiPicker"
          class="w-full px-4 py-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-between transition-colors"
        >
          <span class="flex items-center gap-3">
            <span class="text-2xl">{{ form.emoji }}</span>
            <span class="text-gray-600 dark:text-gray-300">Click to change</span>
          </span>
          <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      <!-- Emoji Picker Popup -->
      <div v-if="showEmojiPicker" class="absolute z-50 mt-2 bg-white dark:bg-gray-800 border rounded-lg shadow-xl p-4 w-80">
        <div class="mb-3">
          <EmojiPicker
            :native="true"
            :hide-search="false"
            :display-recent="true"
            @select="selectEmoji"
            class="rounded-lg border border-gray-200 dark:border-gray-700"
          />
        </div>
        <div class="mb-3">
          <p class="text-xs font-medium text-gray-500 mb-2">Quick Presets</p>
          <div class="flex gap-2 flex-wrap">
            <button
              v-for="emoji in quickEmojis"
              :key="emoji"
              type="button"
              @click="form.emoji = emoji"
              class="w-10 h-10 flex items-center justify-center text-lg border rounded hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              {{ emoji }}
            </button>
          </div>
        </div>
        <button
          type="button"
          @click="showEmojiPicker = false"
          class="w-full px-3 py-2 bg-gray-200 dark:bg-gray-700 rounded text-sm"
        >
          Close
        </button>
      </div>

      <p v-if="errors.emoji" class="text-red-500 text-xs mt-1">{{ errors.emoji }}</p>
    </div>

    <!-- Color Selection -->
    <div>
      <label class="block text-sm font-medium mb-2">Select Color</label>
      <div class="flex items-center gap-4">
        <div
          class="w-16 h-16 rounded-lg border-2 border-gray-300 dark:border-gray-600 cursor-pointer transition-transform hover:scale-105"
          :style="{ backgroundColor: form.color }"
          @click="showColorPicker = !showColorPicker"
        />
        <div class="flex-1">
          <input
            v-model="form.color"
            type="text"
            readonly
            class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:text-white font-mono text-sm"
          />
        </div>
      </div>

      <!-- Color Picker Popup -->
      <div v-if="showColorPicker" class="mt-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <Sketch v-model="form.color" :disable-alpha="false" />
        <button
          type="button"
          @click="showColorPicker = false"
          class="mt-3 w-full px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          Done
        </button>
      </div>

      <!-- Color Presets -->
      <div class="mt-3">
        <p class="text-xs font-medium text-gray-500 mb-2">Quick Presets</p>
        <div class="grid grid-cols-10 gap-2">
          <button
            v-for="color in colorPresets"
            :key="color"
            type="button"
            @click="form.color = color"
            class="w-8 h-8 rounded border-2 transition-transform hover:scale-110"
            :class="form.color === color ? 'border-black dark:border-white' : 'border-gray-300 dark:border-gray-600'"
            :style="{ backgroundColor: color }"
          />
        </div>
      </div>

      <p v-if="errors.color" class="text-red-500 text-xs mt-1">{{ errors.color }}</p>
    </div>

    <!-- Category Type -->
    <div>
      <label class="block text-sm font-medium mb-2">Type</label>
      <select
        v-model="form.type"
        class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        :class="{ 'border-red-500': errors.type }"
      >
        <option value="expense">💸 Expense</option>
        <option value="income">💰 Income</option>
      </select>
      <p v-if="errors.type" class="text-red-500 text-xs mt-1">{{ errors.type }}</p>
    </div>

    <!-- Description (Optional) -->
    <div>
      <label class="block text-sm font-medium mb-2">Description (Optional)</label>
      <textarea
        v-model="form.description"
        placeholder="Add notes about this category..."
        class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
        rows="2"
      />
    </div>

    <!-- Preview -->
    <div v-if="form.name" class="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
      <p class="text-xs font-medium text-gray-500 mb-2">Preview</p>
      <div class="flex items-center gap-4">
        <div
          class="w-12 h-12 rounded-full flex items-center justify-center text-xl border-2 border-gray-300"
          :style="{ backgroundColor: form.color }"
        >
          {{ form.emoji }}
        </div>
        <div>
          <p class="font-semibold">{{ form.name }}</p>
          <p class="text-xs text-gray-500">{{ form.type === 'income' ? '💰 Income' : '💸 Expense' }}</p>
          <p v-if="form.description" class="text-xs text-gray-600 dark:text-gray-400 mt-1">{{ form.description }}</p>
        </div>
      </div>
    </div>

    <!-- Submit Buttons -->
    <div class="flex gap-3 pt-4">
      <button
        type="submit"
        class="flex-1 px-4 py-3 bg-primary-500 text-white rounded-lg font-semibold hover:bg-primary-600 transition-colors"
        :disabled="isLoading"
      >
        <span v-if="isLoading" class="inline-block mr-2">⏳</span>
        {{ editingId ? '💾 Save' : '➕ Create' }}
      </button>
      <button
        v-if="editingId"
        type="button"
        @click="handleReset"
        class="flex-1 px-4 py-3 border rounded-lg font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      >
        Cancel
      </button>
      <button
        v-else
        type="button"
        @click="handleReset"
        class="flex-1 px-4 py-3 border rounded-lg font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      >
        Clear
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import EmojiPicker from 'vue3-emoji-picker'
import 'vue3-emoji-picker/css'
import { Sketch } from '@ckpack/vue-color'
import { useCategories } from '@/composables/useCategories'
import { altColors } from '@/utils/emoji-presets'

const props = defineProps<{
  editingId?: string | null
}>()

const emit = defineEmits<{
  saved: [categoryName: string]
  cancelled: []
}>()

const { form, validate, save, reset, editingId: formEditingId } = useCategories()
const isLoading = ref(false)
const showEmojiPicker = ref(false)
const showColorPicker = ref(false)
const errors = reactive<Record<string, string>>({})

const colorPresets = computed(() => altColors)
const quickEmojis = [
  '💼', '💸', '💰', '🍔', '🚗', '🎬', '💡', '🛍️', '⚕️', '📚',
  '🛒', '🍽️', '☕', '✈️', '🏠', '🔧', '🎓', '🎮', '🎁', '🏥'
]

const editingId = computed(() => props.editingId || formEditingId.value)

const selectEmoji = (emoji: any) => {
  form.emoji = emoji.i
  showEmojiPicker.value = false
}

const clearError = (field: string) => {
  delete errors[field]
}

const handleSubmit = async () => {
  isLoading.value = true
  try {
    const validation = validate()
    if (!validation.isValid) {
      Object.assign(errors, validation.errors)
      return
    }

    const success = await save()
    if (success) {
      emit('saved', form.name)
      clearErrors()
    }
  } finally {
    isLoading.value = false
  }
}

const handleReset = () => {
  reset()
  clearErrors()
  emit('cancelled')
}

const clearErrors = () => {
  Object.keys(errors).forEach((key) => delete errors[key])
}

// Handle external edit prop
const watchEditingId = computed(() => props.editingId)
</script>

<style scoped>
form {
  position: relative;
}
</style>
