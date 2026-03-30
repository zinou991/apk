<template>
  <div class="p-6">
    <h2 class="text-lg font-semibold mb-4">More</h2>
    <div class="grid gap-3">
      <router-link to="/settings" class="flex items-center gap-3 p-3 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
        <span class="text-2xl">⚙️</span>
        <div>
          <div class="font-medium">Settings</div>
          <div class="text-sm text-gray-500">App preferences and account</div>
        </div>
      </router-link>

      <router-link to="/analytics" class="flex items-center gap-3 p-3 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
        <span class="text-2xl">📉</span>
        <div>
          <div class="font-medium">Analytics</div>
          <div class="text-sm text-gray-500">Charts and trends</div>
        </div>
      </router-link>

      <router-link to="/goals" class="flex items-center gap-3 p-3 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
        <span class="text-2xl">🎯</span>
        <div>
          <div class="font-medium">Goals</div>
          <div class="text-sm text-gray-500">Manage your goals</div>
        </div>
      </router-link>

      <router-link to="/bills" class="flex items-center gap-3 p-3 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
        <span class="text-2xl">📝</span>
        <div>
          <div class="font-medium">Bills</div>
          <div class="text-sm text-gray-500">Scheduled payments</div>
        </div>
      </router-link>

      <router-link to="/categories" class="flex items-center gap-3 p-3 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
        <span class="text-2xl">🏷️</span>
        <div>
          <div class="font-medium">Categories</div>
          <div class="text-sm text-gray-500">Manage category list & colors</div>
        </div>
      </router-link>

      <router-link to="/budgets" class="flex items-center gap-3 p-3 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
        <span class="text-2xl">📈</span>
        <div>
          <div class="font-medium">Budgets</div>
          <div class="text-sm text-gray-500">Track budgets</div>
        </div>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
// Simple navigation view for "More" items
</script>
