import axios from 'axios'
import { CurrencyRate } from '@/types'

export async function fetchCurrencyRates(): Promise<CurrencyRate[]> {
  try {
    const response = await axios.get('https://api.exchangerate-api.com/v4/latest/USD')
    return Object.entries(response.data.rates).map(([code, rate]) => ({
      code,
      symbol: getCurrencySymbol(code),
      rate: rate as number
    }))
  } catch {
    return getDefaultRates()
  }
}

export function convertAmount(amount: number, from: string, to: string, rates: CurrencyRate[]): number {
  if (from === to) return amount
  const fromRate = rates.find(r => r.code === from)?.rate || 1
  const toRate = rates.find(r => r.code === to)?.rate || 1
  return (amount / fromRate) * toRate
}

export function formatCurrency(amount: number, currency: string, rates: CurrencyRate[]): string {
  const symbol = rates.find(r => r.code === currency)?.symbol || '$'
  return `${symbol}${amount.toFixed(2)}`
}

function getCurrencySymbol(code: string): string {
  const symbols: Record<string, string> = {
    USD: '$', EUR: '€', GBP: '£', DZD: 'د.ج', AED: 'د.إ', SAR: '﷼',
    MAD: 'د.م.', TND: 'د.ت', EGP: '£', JOD: 'د.ا', JPY: '¥', CNY: '¥'
  }
  return symbols[code] || code
}

function getDefaultRates(): CurrencyRate[] {
  return [
    { code: 'USD', symbol: '$', rate: 1.0 },
    { code: 'EUR', symbol: '€', rate: 0.92 },
    { code: 'DZD', symbol: 'د.ج', rate: 134.5 }
  ]
}