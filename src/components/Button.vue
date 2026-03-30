<template>
  <button
    :class="[
      'rounded font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500',
      sizeClass,
      variantClass,
      { 'opacity-50 cursor-not-allowed': disabled }
    ]"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
}>()

const sizeClass = computed(() => {
  switch (props.size) {
    case 'sm': return 'px-3 py-1 text-sm'
    case 'lg': return 'px-6 py-3 text-lg min-h-[44px]' // 44px is iOS touch target minimum
    default: return 'px-4 py-2 min-h-[44px] md:min-h-auto md:py-2' // Mobile-friendly default
  }
})

const variantClass = computed(() => {
  switch (props.variant) {
    case 'danger': return 'bg-red-500 text-white hover:bg-red-600 disabled:bg-red-400'
    case 'secondary': return 'btn-secondary hover:opacity-80 disabled:opacity-50'
    default: return 'bg-primary-500 text-white hover:bg-primary-600 disabled:bg-primary-400'
  }
})
</script>