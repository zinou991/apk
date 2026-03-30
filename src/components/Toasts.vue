<template>
  <div class="fixed left-1/2 transform -translate-x-1/2 bottom-6 z-50 flex flex-col items-center gap-2">
    <div v-for="t in uiStore.toasts" :key="t.id" class="max-w-lg w-full px-4 py-3 rounded shadow-lg text-white flex items-center justify-between space-x-3" :class="toastClass(t.type)">
      <div class="flex items-center gap-3">
        <span v-if="t.type === 'success'">✅</span>
        <span v-else-if="t.type === 'error'">❌</span>
        <span v-else-if="t.type === 'warn'">⚠️</span>
        <span v-else>ℹ️</span>
        <div class="truncate">{{ t.message }}</div>
      </div>
      <button @click="uiStore.removeToast(t.id)" class="opacity-80 hover:opacity-100">✕</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUIStore } from '@/stores/ui'
const uiStore = useUIStore()

function toastClass(type: string | undefined) {
  switch (type) {
    case 'success': return 'bg-green-500'
    case 'error': return 'bg-red-500'
    case 'warn': return 'bg-yellow-500 text-black'
    default: return 'bg-gray-800'
  }
}
</script>

<style scoped>
</style>
