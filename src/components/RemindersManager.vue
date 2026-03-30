<template>
  <div class="space-y-4">
    <!-- Existing Reminders List -->
    <div v-if="reminders.length > 0" class="space-y-3">
      <h4 class="font-semibold text-sm mb-2">Active Reminders</h4>
      <div v-for="reminder in reminders" :key="reminder.id" class="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg flex justify-between items-center">
        <div class="flex-1">
          <p class="font-medium text-sm">{{ reminder.title }}</p>
          <p class="text-xs text-gray-500">{{ reminder.time }} • {{ reminder.type }}</p>
        </div>
        <div class="flex gap-2">
          <button
            @click="toggleReminder(reminder.id)"
            :class="['w-10 h-10 rounded-full transition-colors flex items-center justify-center', reminder.enabled ? 'bg-primary-500 text-white' : 'bg-gray-300']"
            title="Toggle reminder"
          >
            ✓
          </button>
          <button @click="deleteReminder(reminder.id)" class="w-10 h-10 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors flex items-center justify-center" title="Delete reminder">
            ✕
          </button>
        </div>
      </div>
    </div>

    <!-- Quick Preset Reminders -->
    <div>
      <h4 class="font-semibold text-sm mb-2">Quick Presets</h4>
      <div class="space-y-2">
        <button
          v-for="preset in presets"
          :key="preset.title"
          @click="addPresetReminder(preset)"
          class="w-full p-3 text-left rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-primary-50 dark:hover:bg-gray-700 transition-colors text-sm"
        >
          <div class="font-medium">{{ preset.title }}</div>
          <div class="text-xs text-gray-500">{{ preset.description }}</div>
        </button>
      </div>
    </div>

    <!-- Add Custom Reminder -->
    <div class="border-t pt-4">
      <h4 class="font-semibold text-sm mb-3">Create Custom Reminder</h4>
      <div class="space-y-3">
        <div>
          <label class="block text-sm font-medium mb-1">Title</label>
          <input v-model="customReminder.title" type="text" placeholder="e.g., Pay Bills" class="w-full px-3 py-2 border rounded dark:bg-gray-700" />
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Description</label>
          <input v-model="customReminder.description" type="text" placeholder="e.g., Pay electric bill" class="w-full px-3 py-2 border rounded dark:bg-gray-700" />
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Time</label>
          <input v-model="customReminder.time" type="time" class="w-full px-3 py-2 border rounded dark:bg-gray-700" />
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Frequency</label>
          <select v-model="customReminder.type" class="w-full px-3 py-2 border rounded dark:bg-gray-700">
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>

        <div v-if="customReminder.type === 'weekly'" class="space-y-2">
          <label class="block text-sm font-medium">Days of Week</label>
          <div class="grid grid-cols-4 gap-2">
            <button
              v-for="(day, idx) in ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']"
              :key="idx"
              @click="toggleWeekday(idx)"
              :class="['py-2 rounded text-sm font-medium', customReminder.daysOfWeek?.includes(idx) ? 'bg-primary-500 text-white' : 'bg-gray-200 dark:bg-gray-700']"
            >
              {{ day }}
            </button>
          </div>
        </div>

        <div v-if="customReminder.type === 'monthly'" class="space-y-2">
          <label class="block text-sm font-medium mb-1">Day of Month</label>
          <input v-model.number="customReminder.day" type="number" min="1" max="31" class="w-full px-3 py-2 border rounded dark:bg-gray-700" />
        </div>

        <button @click="saveCustomReminder" class="w-full py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors">
          Add Reminder
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRemindersStore, type Reminder } from '@/stores/reminders'
import { useUIStore } from '@/stores/ui'

const remindersStore = useRemindersStore()
const uiStore = useUIStore()

const reminders = computed(() => remindersStore.getReminders)
const presets = computed(() => remindersStore.getPredefinedReminders())

const customReminder = ref({
  title: '',
  description: '',
  time: '09:00',
  type: 'daily' as 'daily' | 'weekly' | 'monthly',
  daysOfWeek: [1, 3, 5], // Mon, Wed, Fri
  day: 1
})

onMounted(async () => {
  await remindersStore.loadReminders()
})

async function addPresetReminder(preset: any) {
  try {
    await remindersStore.addReminder({
      title: preset.title,
      description: preset.description,
      time: preset.time,
      type: preset.type,
      enabled: true,
      daysOfWeek: preset.daysOfWeek,
      day: preset.day
    })
    uiStore.notify(`✓ ${preset.title} added!`, 'success')
  } catch (error) {
    uiStore.notify('Error adding reminder', 'error')
  }
}

async function saveCustomReminder() {
  if (!customReminder.value.title || !customReminder.value.time) {
    uiStore.notify('Please fill in title and time', 'error')
    return
  }

  try {
    await remindersStore.addReminder({
      title: customReminder.value.title,
      description: customReminder.value.description,
      time: customReminder.value.time,
      type: customReminder.value.type,
      enabled: true,
      daysOfWeek: customReminder.value.type === 'weekly' ? customReminder.value.daysOfWeek : undefined,
      day: customReminder.value.type === 'monthly' ? customReminder.value.day : undefined
    })

    // Reset form
    customReminder.value = {
      title: '',
      description: '',
      time: '09:00',
      type: 'daily',
      daysOfWeek: [1, 3, 5],
      day: 1
    }

    uiStore.notify('✓ Reminder created!', 'success')
  } catch (error) {
    uiStore.notify('Error creating reminder', 'error')
  }
}

async function toggleReminder(id: number) {
  try {
    const reminder = reminders.value.find(r => r.id === id)
    if (reminder) {
      await remindersStore.updateReminder(id, { enabled: !reminder.enabled })
    }
  } catch (error) {
    uiStore.notify('Error updating reminder', 'error')
  }
}

async function deleteReminder(id: number) {
  try {
    await remindersStore.deleteReminder(id)
    uiStore.notify('✓ Reminder deleted', 'success')
  } catch (error) {
    uiStore.notify('Error deleting reminder', 'error')
  }
}

function toggleWeekday(day: number) {
  if (!customReminder.value.daysOfWeek) {
    customReminder.value.daysOfWeek = []
  }
  const idx = customReminder.value.daysOfWeek.indexOf(day)
  if (idx > -1) {
    customReminder.value.daysOfWeek.splice(idx, 1)
  } else {
    customReminder.value.daysOfWeek.push(day)
  }
}
</script>
