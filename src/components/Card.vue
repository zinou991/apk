<template>
  <div class="card rounded-lg shadow p-6">
    <h3 v-if="title" class="text-lg font-semibold mb-4">{{ title }}</h3>
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{ title?: string }>()
</script>