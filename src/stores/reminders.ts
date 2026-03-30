import { defineStore } from 'pinia'
import { LocalNotifications } from '@capacitor/local-notifications'

export interface Reminder {
  id: number
  title: string
  description: string
  time: string // HH:mm format
  enabled: boolean
  type: 'daily' | 'weekly' | 'monthly' | 'custom'
  daysOfWeek?: number[] // 0-6 for Sun-Sat
  day?: number // day of month for monthly
  nextDate?: string // ISO date for next occurrence
}

export const useRemindersStore = defineStore('reminders', {
  state: () => ({
    reminders: [] as Reminder[],
    notificationIds: new Map<number, string>() // reminder id -> notification id
  }),

  getters: {
    getReminders(): Reminder[] {
      return this.reminders
    },
    getEnabledReminders(): Reminder[] {
      return this.reminders.filter(r => r.enabled)
    }
  },

  actions: {
    // Initialize reminders from storage
    async loadReminders() {
      try {
        const stored = localStorage.getItem('moneyflow_reminders')
        if (stored) {
          this.reminders = JSON.parse(stored)
          // Schedule all enabled reminders
          await Promise.all(this.getEnabledReminders.map(r => this.scheduleReminder(r)))
        }
      } catch (error) {
        console.error('Error loading reminders:', error)
      }
    },

    // Save reminders to storage
    saveReminders() {
      try {
        localStorage.setItem('moneyflow_reminders', JSON.stringify(this.reminders))
      } catch (error) {
        console.error('Error saving reminders:', error)
      }
    },

    // Add new reminder
    async addReminder(reminder: Omit<Reminder, 'id'>) {
      try {
        const id = Date.now()
        const newReminder: Reminder = {
          ...reminder,
          id
        }
        this.reminders.push(newReminder)
        
        if (reminder.enabled) {
          await this.scheduleReminder(newReminder)
        }
        
        this.saveReminders()
        return id
      } catch (error) {
        console.error('Error adding reminder:', error)
        throw error
      }
    },

    // Update reminder
    async updateReminder(id: number, updates: Partial<Reminder>) {
      try {
        const reminder = this.reminders.find(r => r.id === id)
        if (!reminder) return

        // Cancel existing notification if it exists
        if (this.notificationIds.has(id)) {
          const notifId = parseInt(this.notificationIds.get(id)!)
          await LocalNotifications.cancel({ notifications: [{ id: notifId }] })
          this.notificationIds.delete(id)
        }

        Object.assign(reminder, updates)

        if (updates.enabled && reminder.enabled) {
          await this.scheduleReminder(reminder)
        }

        this.saveReminders()
      } catch (error) {
        console.error('Error updating reminder:', error)
        throw error
      }
    },

    // Delete reminder
    async deleteReminder(id: number) {
      try {
        // Cancel notification
        if (this.notificationIds.has(id)) {
          const notifId = parseInt(this.notificationIds.get(id)!)
          await LocalNotifications.cancel({ notifications: [{ id: notifId }] })
          this.notificationIds.delete(id)
        }

        this.reminders = this.reminders.filter(r => r.id !== id)
        this.saveReminders()
      } catch (error) {
        console.error('Error deleting reminder:', error)
        throw error
      }
    },

    // Schedule a reminder notification
    async scheduleReminder(reminder: Reminder) {
      try {
        // Check if permission granted
        const permission = await LocalNotifications.checkPermissions()
        if (permission.display !== 'granted') {
          const result = await LocalNotifications.requestPermissions()
          if (result.display !== 'granted') {
            console.warn('Notification permission denied')
            return
          }
        }

        const nextDate = this.calculateNextOccurrence(reminder)
        if (!nextDate) return

        const notifId = reminder.id
        const date = new Date(nextDate)
        date.setHours(parseInt(reminder.time.split(':')[0]))
        date.setMinutes(parseInt(reminder.time.split(':')[1]))
        date.setSeconds(0)

        // Schedule notification
        await LocalNotifications.schedule({
          notifications: [
            {
              id: notifId,
              title: reminder.title,
              body: reminder.description,
              schedule: {
                at: date,
                // Repeat based on type
                ...(reminder.type === 'daily' && { every: 'day' }),
                ...(reminder.type === 'weekly' && { every: 'week' }),
                ...(reminder.type === 'monthly' && { every: 'month' })
              },
              smallIcon: 'ic_stat_icon_config_sample',
              largeIcon: 'ic_launcher_foreground'
            }
          ]
        })

        this.notificationIds.set(reminder.id, notifId.toString())
        console.log('Reminder scheduled:', reminder.title)
      } catch (error) {
        console.error('Error scheduling reminder:', error)
      }
    },

    // Calculate next occurrence date for reminder
    calculateNextOccurrence(reminder: Reminder): string | null {
      const now = new Date()
      let nextDate = new Date(now)

      switch (reminder.type) {
        case 'daily':
          const [hours, minutes] = reminder.time.split(':').map(Number)
          nextDate.setHours(hours, minutes, 0, 0)
          if (nextDate < now) {
            nextDate.setDate(nextDate.getDate() + 1)
          }
          break

        case 'weekly':
          if (reminder.daysOfWeek && reminder.daysOfWeek.length > 0) {
            let daysToAdd = 0
            const currentDay = now.getDay()
            const sortedDays = reminder.daysOfWeek.sort()
            
            const nextDay = sortedDays.find(d => d > currentDay)
            if (nextDay !== undefined) {
              daysToAdd = nextDay - currentDay
            } else {
              daysToAdd = 7 - currentDay + sortedDays[0]
            }
            
            nextDate.setDate(nextDate.getDate() + daysToAdd)
          }
          break

        case 'monthly':
          if (reminder.day) {
            nextDate.setDate(reminder.day)
            if (nextDate < now) {
              nextDate.setMonth(nextDate.getMonth() + 1)
              nextDate.setDate(reminder.day)
            }
          }
          break

        case 'custom':
          // Custom reminders are one-time
          if (reminder.nextDate) {
            nextDate = new Date(reminder.nextDate + 'T' + reminder.time)
          }
          break
      }

      return nextDate.toISOString().split('T')[0]
    },

    // Get predefined reminders for quick setup
    getPredefinedReminders() {
      return [
        {
          title: '📊 Daily Budget Check',
          description: 'Check your daily spending and budget progress',
          time: '09:00',
          type: 'daily' as const,
          enabled: false
        },
        {
          title: '💰 Weekly Review',
          description: 'Review your weekly transactions and budgets',
          time: '18:00',
          type: 'weekly' as const,
          daysOfWeek: [0], // Sunday
          enabled: false
        },
        {
          title: '📝 Monthly Summary',
          description: 'Check your monthly income and expenses',
          time: '10:00',
          type: 'monthly' as const,
          day: 1, // 1st of month
          enabled: false
        },
        {
          title: '🤑 Income Reminder',
          description: 'Log your income transaction',
          time: '08:00',
          type: 'daily' as const,
          enabled: false
        },
        {
          title: '💳 Expense Check',
          description: 'Link your credit card and check recent transactions',
          time: '20:00',
          type: 'daily' as const,
          enabled: false
        }
      ]
    }
  }
})
