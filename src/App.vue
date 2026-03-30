<template>
  <div :class="[themeClass, 'min-h-screen']">
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useSettingsStore } from './stores/settings'
import { useDatabaseStore } from './stores/database'

const settings = useSettingsStore()
const db = useDatabaseStore()
const themeClass = computed(() => {
  const ct = settings.colorTheme || settings.theme || 'Light'
  return `theme-${String(ct).toLowerCase()}`
})

onMounted(async () => {
  await db.initDatabase()
  settings.loadSettings()
})
</script>