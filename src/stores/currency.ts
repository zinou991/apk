import { defineStore } from 'pinia'
import { ref } from 'vue'
import { CurrencyRate } from '@/types'
import { fetchCurrencyRates } from '@/utils/currency'

export const useCurrencyStore = defineStore('currency', () => {
  const rates = ref<CurrencyRate[]>([])
  const loading = ref(false)

  async function loadRates() {
    loading.value = true
    try {
      rates.value = await fetchCurrencyRates()
    } finally {
      loading.value = false
    }
  }

  return { rates, loading, loadRates }
})