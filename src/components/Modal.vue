<template>
  <Teleport to="#app">
    <div v-if="show" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click="close">
      <div class="card rounded-lg p-6 max-w-md w-full mx-4" @click.stop>
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-xl font-bold">{{ title }}</h3>
          <button @click="close" class="text-2xl">&times;</button>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
defineProps<{ show: boolean; title: string }>()
const emit = defineEmits<{ close: [] }>()
const close = () => emit('close')
</script>