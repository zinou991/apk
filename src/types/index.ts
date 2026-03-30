export interface Transaction {
  id: number
  date: string
  amount: number
  currency: string
  category: string
  description: string
  walletId: number
  type: 'income' | 'expense'
}

export interface Wallet {
  id: number
  name: string
  type: string
  balance: number
  currency: string
}

export interface Budget {
  id: number
  category: string
  monthlyLimit: number
  currency: string
}

export interface Goal {
  id: number
  name: string
  targetAmount: number
  currentAmount: number
  currency: string
  deadline: string
}

export interface Bill {
  id: number
  name: string
  amount: number
  currency: string
  dueDate: string
  frequency: string
  category: string
  reminderDays: number
  notes: string
  isPaid: boolean
}

export interface Category {
  name: string
  emoji: string
  color: string
  type: 'income' | 'expense'
  icon?: string
  description?: string
  isDefault?: boolean
  createdAt?: number
  updatedAt?: number
}

export interface CategoryValidation {
  isValid: boolean
  errors: Record<string, string>
}

export interface CategoryStats {
  totalUsage: number
  lastUsed?: string
  transactionCount: number
}

export interface CurrencyRate {
  code: string
  symbol: string
  rate: number
}

export type Theme = 'Light' | 'Dark' | 'Ocean' | 'Forest' | 'Sunset' 