import { Category } from '@/types'

export const categories: Category[] = [
  { name: 'Salary', emoji: '💼', icon: 'briefcase', color: '#60a5fa', type: 'income' },
  { name: 'Interest', emoji: '💰', icon: 'money', color: '#34d399', type: 'income' },
  { name: 'Food', emoji: '🍔', icon: 'food', color: '#FF6B6B', type: 'expense' },
  { name: 'Transportation', emoji: '🚗', icon: 'car', color: '#4ECDC4', type: 'expense' },
  { name: 'Entertainment', emoji: '🎬', icon: 'shop', color: '#95E1D3', type: 'expense' },
  { name: 'Utilities', emoji: '💡', color: '#F38181', type: 'expense' },
  { name: 'Shopping', emoji: '🛍️', icon: 'shop', color: '#AA96DA', type: 'expense' },
  { name: 'Health', emoji: '⚕️', color: '#FCBAD3', type: 'expense' },
  { name: 'Education', emoji: '📚', color: '#A8DADC', type: 'expense' },
  { name: 'Groceries', emoji: '🛒', icon: 'shop', color: '#FFA07A', type: 'expense' },
  { name: 'Restaurant', emoji: '🍽️', icon: 'food', color: '#FFB6C1', type: 'expense' },
  { name: 'Coffee', emoji: '☕', icon: 'food', color: '#DEB887', type: 'expense' },
  { name: 'Travel', emoji: '✈️', icon: 'shop', color: '#87CEEB', type: 'expense' },
  { name: 'Rent', emoji: '🏠', color: '#8B4513', type: 'expense' },
  { name: 'Internet', emoji: '📡', color: '#4682B4', type: 'expense' },
  { name: 'Other', emoji: '📌', color: '#A9A9A9', type: 'expense' }
]