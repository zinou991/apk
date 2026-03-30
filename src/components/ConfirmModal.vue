<template>
  <transition name="modal-fade">
    <div v-if="uiStore.confirmMessage" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="cancel"></div>
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-md w-full p-4 z-10 transform transition-transform">
        <h3 class="font-semibold text-lg mb-2 dark:text-white">Confirm</h3>
        <p class="text-sm text-gray-700 dark:text-gray-300 mb-4">{{ uiStore.confirmMessage }}</p>
        <div class="flex justify-end gap-3">
          <button @click="cancel" class="px-4 py-2 rounded border">{{ uiStore.confirmCancelText }}</button>
          <button @click="confirm" class="px-4 py-2 rounded bg-red-500 text-white">{{ uiStore.confirmOkText }}</button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { useUIStore } from '@/stores/ui'
const uiStore = useUIStore()

function confirm() {
  uiStore.answerConfirm(true)
}

function cancel() {
  uiStore.answerConfirm(false)
}
</script>

<style scoped>
.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity .18s ease, transform .18s ease }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; transform: translateY(6px) scale(.98) }
.modal-fade-enter-to, .modal-fade-leave-from { opacity: 1; transform: translateY(0) scale(1) }
</style>
