import { defineStore } from 'pinia'
import { ref } from 'vue'
import { Database } from 'sql.js'
import * as dbUtils from '@/utils/database'
import { createSqlJsAdapter, createNativeAdapter } from '@/utils/db-adapters'
import { Transaction, Wallet, Budget, Goal, Bill } from '@/types'
import { convertAmount } from '@/utils/currency'
import { useCurrencyStore } from '@/stores/currency'
export const useDatabaseStore = defineStore('database', () => {
  const db = ref<Database | null>(null)
  const isReady = ref(false)
  const lastUpdated = ref<number>(0)
  const lastAction = ref<any | null>(null)
  // DB engine selector: 'sqljs' (in-browser) or 'native' (placeholder for Capacitor/native sqlite)
  const engine = ref<'sqljs' | 'native'>('sqljs')

  // in-memory reactive caches so reads remain synchronous across engines
  const transactionsCache = ref<Transaction[]>([])
  const walletsCache = ref<Wallet[]>([])
  const budgetsCache = ref<Budget[]>([])
  const goalsCache = ref<Goal[]>([])
  const billsCache = ref<Bill[]>([])
  const billPaymentsCache = ref<Array<{ id: number; billId: number; walletId: number; transactionId: number; paidAt: string }>>([])

  // internal adapter instance
  let adapter: any = null

  async function initDatabase(selectedEngine?: 'sqljs' | 'native') {
    if (selectedEngine) engine.value = selectedEngine
    if (engine.value === 'sqljs') {
      adapter = createSqlJsAdapter()
      const d = await adapter.init()
      db.value = d as Database
    } else {
      adapter = createNativeAdapter()
      await adapter.init()
      // native adapter doesn't expose a sql.js Database object
      db.value = null
    }
    isReady.value = true
    lastUpdated.value = Date.now()
    // populate caches from the adapter
    await refreshAllCaches()
  }

  async function refreshTransactions() {
    try {
      const res = await adapter?.exec('SELECT id,date,amount,currency,category,description,walletId,type FROM transactions ORDER BY date DESC')
      if (!res || res.length === 0) { transactionsCache.value = []; return }
      const mapped = res[0].values.map((row: any) => {
        // Normalize date values: handle date-only strings or midnight timestamps (common when dates saved without time)
        let raw = row[1] as string
        let dt: Date
        const now = new Date()
        const todayStr = now.toISOString().split('T')[0]
        // If raw is a date-only string like 'YYYY-MM-DD'
        if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
          const [y, m, d] = raw.split('-').map((s: string) => parseInt(s, 10))
          dt = new Date(y, m - 1, d, now.getHours(), now.getMinutes(), now.getSeconds())
        } else {
          dt = new Date(raw)
          // If the raw string refers to today's date but time is midnight (or parsing shifted it), treat as 'now'
          if (raw.startsWith(todayStr) || /T00:00:00(\.0+)?(Z)?$/.test(raw)) {
            // use current time to avoid timezone offset showing many hours ago
            dt = new Date(now)
          }
        }
        const iso = isNaN(dt.getTime()) ? new Date().toISOString() : dt.toISOString()
        return {
          id: row[0] as number,
          date: iso,
          amount: row[2] as number,
          currency: row[3] as string,
          category: row[4] as string,
          description: row[5] as string,
          walletId: row[6] as number,
          type: row[7] as 'income' | 'expense'
        }
      })
      // ensure newest-first ordering by timestamp
      transactionsCache.value = mapped.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())
    } catch (e) {
      console.warn('refreshTransactions failed', e)
      transactionsCache.value = []
    }
  }

  async function refreshWallets() {
    try {
      const res = await adapter?.exec('SELECT id,name,type,balance,currency FROM wallets')
      if (!res || res.length === 0) { walletsCache.value = []; return }
      walletsCache.value = res[0].values.map((row: any) => ({ id: row[0] as number, name: row[1] as string, type: row[2] as string, balance: row[3] as number, currency: row[4] as string }))
    } catch (e) { walletsCache.value = []; console.warn('refreshWallets failed', e) }
  }

  async function refreshBudgets() {
    try {
      const res = await adapter?.exec('SELECT id,category,monthlyLimit,currency FROM budgets')
      if (!res || res.length === 0) { budgetsCache.value = []; return }
      budgetsCache.value = res[0].values.map((row: any) => ({ id: row[0] as number, category: row[1] as string, monthlyLimit: row[2] as number, currency: row[3] as string }))
    } catch (e) { budgetsCache.value = []; console.warn('refreshBudgets failed', e) }
  }

  async function refreshGoals() {
    try {
      const res = await adapter?.exec('SELECT id,name,targetAmount,currentAmount,currency,deadline FROM goals')
      if (!res || res.length === 0) { goalsCache.value = []; return }
      goalsCache.value = res[0].values.map((row: any) => ({ id: row[0] as number, name: row[1] as string, targetAmount: row[2] as number, currentAmount: row[3] as number, currency: row[4] as string, deadline: row[5] as string }))
    } catch (e) { goalsCache.value = []; console.warn('refreshGoals failed', e) }
  }

  async function refreshBills() {
    try {
      const res = await adapter?.exec('SELECT id,name,amount,currency,dueDate,frequency,category,reminderDays,notes,isPaid FROM bills ORDER BY dueDate')
      if (!res || res.length === 0) { billsCache.value = []; return }
      billsCache.value = res[0].values.map((row: any) => ({ id: row[0] as number, name: row[1] as string, amount: row[2] as number, currency: row[3] as string, dueDate: row[4] as string, frequency: row[5] as string, category: row[6] as string, reminderDays: row[7] as number, notes: row[8] as string, isPaid: !!row[9] }))
    } catch (e) { billsCache.value = []; console.warn('refreshBills failed', e) }
  }

  async function refreshBillPayments() {
    try {
      const res = await adapter?.exec('SELECT id,billId,walletId,transactionId,paidAt FROM bill_payments ORDER BY paidAt DESC')
      if (!res || res.length === 0) { billPaymentsCache.value = []; return }
      billPaymentsCache.value = res[0].values.map((r: any) => ({ id: r[0] as number, billId: r[1] as number, walletId: r[2] as number, transactionId: r[3] as number, paidAt: r[4] as string }))
    } catch (e) { billPaymentsCache.value = []; console.warn('refreshBillPayments failed', e) }
  }

  async function refreshAllCaches() {
    await Promise.all([
      refreshWallets(),
      refreshTransactions(),
      refreshBudgets(),
      refreshGoals(),
      refreshBills(),
      refreshBillPayments()
    ])
  }

  async function setEngine(e: 'sqljs' | 'native') {
    engine.value = e
    if (e === 'sqljs') {
      adapter = createSqlJsAdapter()
      const d = await adapter.init()
      db.value = d as Database
    } else {
      adapter = createNativeAdapter()
      await adapter.init()
      db.value = null
    }
    lastUpdated.value = Date.now()
  }

  function save() {
    try {
      adapter?.save()
    } catch (e) {
      // fallback to previous behavior
      if (db.value) dbUtils.saveDatabase(db.value)
    }
  }

  function clearLastAction() {
    lastAction.value = null
  }

  async function undoLast() {
    if (!lastAction.value) return
    const a = lastAction.value
    try {
      if (a.type === 'add') {
        // remove added transaction
        await adapter?.run('DELETE FROM transactions WHERE id=?', [a.payload.id])
      } else if (a.type === 'delete') {
        // re-insert deleted transaction
        const t = a.payload as Transaction
        await adapter?.run('INSERT INTO transactions (id,date,amount,currency,category,description,walletId,type) VALUES (?,?,?,?,?,?,?,?)', [t.id, t.date, t.amount, t.currency, t.category, t.description, t.walletId, t.type])
      } else if (a.type === 'update') {
        // restore previous transaction
        const t = a.payload as Transaction
        await adapter?.run('UPDATE transactions SET amount=?, category=?, description=?, date=?, type=?, currency=?, walletId=? WHERE id=?', [t.amount, t.category, t.description, t.date, t.type, t.currency, t.walletId, t.id])
      }
      try { adapter?.save() } catch {}
      await refreshAllCaches()
      lastUpdated.value = Date.now()
    } catch (e) {
      console.error('Failed to undo last action', e)
    } finally {
      clearLastAction()
    }
  }

  // Transactions
  async function addTransaction(t: Omit<Transaction, 'id'>) {
    try {
      await adapter?.run(
        'INSERT INTO transactions (date,amount,currency,category,description,walletId,type) VALUES (?,?,?,?,?,?,?)',
        [t.date, t.amount, t.currency, t.category, t.description, t.walletId, t.type]
      )
    // Update wallet balance according to transaction type (convert to wallet currency)
    try {
      // Use the in-store getter to find the wallet
      const wallets = getWallets()
      const w = wallets.find(x => x.id === t.walletId)
      if (w) {
        try {
          const currencyStore = useCurrencyStore()
          const converted = convertAmount(t.amount, t.currency, w.currency, currencyStore.rates)
          const newBalance = t.type === 'income' ? (w.balance + converted) : (w.balance - converted)
          adapter?.run('UPDATE wallets SET balance=? WHERE id=?', [newBalance, w.id])
        } catch (e) {
          // fallback without rate conversion
          const converted = convertAmount(t.amount, t.currency, w.currency, [])
          const newBalance = t.type === 'income' ? (w.balance + converted) : (w.balance - converted)
          adapter?.run('UPDATE wallets SET balance=? WHERE id=?', [newBalance, w.id])
        }
      }
    } catch (e) {
      console.error('Failed to update wallet balance after transaction', e)
    }
      // capture the last inserted id for undo
      try {
        const res = await adapter?.exec('SELECT last_insert_rowid()')
        const newId = res && res[0] && res[0].values && res[0].values[0] ? (res[0].values[0][0] as number) : undefined
        if (newId) {
          lastAction.value = { type: 'add', payload: { id: newId } }
        }
      } catch (e) {
        console.error('Failed to capture inserted id', e)
      }

      // persist and refresh caches
      try { adapter?.save() } catch {}
      await Promise.all([refreshTransactions(), refreshWallets()])
      lastUpdated.value = Date.now()
    } catch (e) {
      console.error('addTransaction failed', e)
    }
  }

  function getTransactions(): Transaction[] {
    // access lastUpdated so callers become reactive to DB changes
    const _ = lastUpdated.value
    return transactionsCache.value
  }

  // Wallets
  async function addWallet(w: Omit<Wallet, 'id'>) {
    try {
      await adapter?.run('INSERT INTO wallets (name,type,balance,currency) VALUES (?,?,?,?)', [w.name, w.type, w.balance, w.currency])
      try { adapter?.save() } catch {}
      await refreshWallets()
      lastUpdated.value = Date.now()
    } catch (e) {
      console.error('addWallet failed', e)
    }
  }

  function getWallets(): Wallet[] {
    const _ = lastUpdated.value
    return walletsCache.value
  }

  async function updateTransaction(id: number, updates: Partial<Transaction>) {
  // Fetch old transaction to revert its effect
  const old = getTransactions().find(t => t.id === id)
  if (old) {
    lastAction.value = { type: 'update', payload: { ...old } }
  }
  if (old) {
    try {
      const currencyStore = useCurrencyStore()
      const wallets = getWallets()
      const oldWallet = wallets.find(w => w.id === old.walletId)
      if (oldWallet) {
        const convertedOld = convertAmount(old.amount, old.currency, oldWallet.currency, currencyStore.rates)
        // revert old effect
        const reverted = old.type === 'income' ? (oldWallet.balance - convertedOld) : (oldWallet.balance + convertedOld)
          adapter?.run('UPDATE wallets SET balance=? WHERE id=?', [reverted, oldWallet.id])
      }
    } catch (e) {
      console.error('Failed to revert old transaction balance during update', e)
    }
  }

  // Apply update to transaction row
      await adapter?.run(
    'UPDATE transactions SET amount=?, category=?, description=?, date=?, type=?, currency=?, walletId=? WHERE id=?',
    [updates.amount ?? old?.amount, updates.category ?? old?.category, updates.description ?? old?.description, updates.date ?? old?.date, updates.type ?? old?.type, updates.currency ?? old?.currency, updates.walletId ?? old?.walletId, id]
  )

  // Apply new effect
  const newTx = { ...(old || {}), ...(updates as any) } as Transaction
  try {
    const currencyStore = useCurrencyStore()
    const wallets = getWallets()
    const newWallet = wallets.find(w => w.id === newTx.walletId)
    if (newWallet) {
      const convertedNew = convertAmount(newTx.amount, newTx.currency, newWallet.currency, currencyStore.rates)
      const applied = newTx.type === 'income' ? (newWallet.balance + convertedNew) : (newWallet.balance - convertedNew)
        adapter?.run('UPDATE wallets SET balance=? WHERE id=?', [applied, newWallet.id])
    }
  } catch (e) {
    console.error('Failed to apply new transaction balance during update', e)
  }

  try { adapter?.save() } catch {}
  await Promise.all([refreshTransactions(), refreshWallets()])
  lastUpdated.value = Date.now()
}

  async function updateWallet(id: number, updates: Partial<Wallet>) {
    if (updates.balance !== undefined) {
      await adapter?.run('UPDATE wallets SET balance=? WHERE id=?', [updates.balance, id])
      try { adapter?.save() } catch {}
      await refreshWallets()
      lastUpdated.value = Date.now()
    }
  }

  function updateBudget(id: number, updates: Partial<Budget>) {
    if (updates.monthlyLimit !== undefined) {
      adapter?.run('UPDATE budgets SET monthlyLimit=? WHERE id=?', [updates.monthlyLimit, id])
      try { adapter?.save() } catch {}
      refreshBudgets()
      lastUpdated.value = Date.now()
    }
  }

  // Budgets CRUD
  function getBudgets(): Budget[] {
    const _ = lastUpdated.value
    return budgetsCache.value
  }

  function addBudget(b: Omit<Budget, 'id'>) {
    adapter?.run('INSERT INTO budgets (category,monthlyLimit,currency) VALUES (?,?,?)', [b.category, b.monthlyLimit, b.currency])
    try { adapter?.save() } catch {}
    refreshBudgets()
    lastUpdated.value = Date.now()
  }

  function deleteBudget(id: number) {
    adapter?.run('DELETE FROM budgets WHERE id=?', [id])
    try { adapter?.save() } catch {}
    refreshBudgets()
    lastUpdated.value = Date.now()
  }

  // Goals CRUD
  function getGoals(): Goal[] {
    const _ = lastUpdated.value
    return goalsCache.value
  }

  function addGoal(g: Omit<Goal, 'id'>) {
    adapter?.run('INSERT INTO goals (name,targetAmount,currentAmount,currency,deadline) VALUES (?,?,?,?,?)', [g.name, g.targetAmount, g.currentAmount, g.currency, g.deadline])
    try { adapter?.save() } catch {}
    refreshGoals()
    lastUpdated.value = Date.now()
  }

  function updateGoal(id: number, updates: Partial<Goal>) {
    (async () => {
      try {
        const existing = getGoals().find(g => g.id === id)
        if (!existing) return
        await adapter?.run('UPDATE goals SET name=?, targetAmount=?, currentAmount=?, currency=?, deadline=? WHERE id=?', [
          updates.name ?? existing.name,
          updates.targetAmount ?? existing.targetAmount,
          updates.currentAmount ?? existing.currentAmount,
          updates.currency ?? existing.currency,
          updates.deadline ?? existing.deadline,
          id
        ])
        try { adapter?.save() } catch {}
        await refreshGoals()
        lastUpdated.value = Date.now()
      } catch (e) {
        console.error('updateGoal failed', e)
      }
    })()
  }

  function deleteGoal(id: number) {
    adapter?.run('DELETE FROM goals WHERE id=?', [id])
    try { adapter?.save() } catch {}
    refreshGoals()
    lastUpdated.value = Date.now()
  }

  // Delete transaction
  function deleteTransaction(id: number) {
    (async () => {
      const tx = getTransactions().find(t => t.id === id)
      if (tx) {
        lastAction.value = { type: 'delete', payload: { ...tx } }
      }
      if (tx) {
        try {
          const currencyStore = useCurrencyStore()
          const wallets = getWallets()
          const w = wallets.find(x => x.id === tx.walletId)
          if (w) {
            const converted = convertAmount(tx.amount, tx.currency, w.currency, currencyStore.rates)
            // reverse the transaction effect
            const newBalance = tx.type === 'income' ? (w.balance - converted) : (w.balance + converted)
            await adapter?.run('UPDATE wallets SET balance=? WHERE id=?', [newBalance, w.id])
          }
        } catch (e) {
          console.error('Failed to revert wallet balance when deleting transaction', e)
        }
      }
      await adapter?.run('DELETE FROM transactions WHERE id=?', [id])
      try { adapter?.save() } catch {}
      await Promise.all([refreshTransactions(), refreshWallets()])
      lastUpdated.value = Date.now()
    })()
  }

  function deleteWallet(id: number) {
    (async () => {
      await adapter?.run('DELETE FROM wallets WHERE id=?', [id])
      try { adapter?.save() } catch {}
      await refreshWallets()
      lastUpdated.value = Date.now()
    })()
  }

  // Bills CRUD
  function getBills(): Bill[] {
    const _ = lastUpdated.value
    return billsCache.value
  }

  function addBill(b: Omit<Bill, 'id'>) {
    (async () => {
      try {
        await adapter?.run(
          'INSERT INTO bills (name,amount,currency,dueDate,frequency,category,reminderDays,notes,isPaid) VALUES (?,?,?,?,?,?,?,?,?)',
          [b.name, b.amount, b.currency, b.dueDate, b.frequency, b.category, b.reminderDays, b.notes, b.isPaid ? 1 : 0]
        )
        try { adapter?.save() } catch {}
        await refreshBills()
        lastUpdated.value = Date.now()
      } catch (e) {
        console.error('addBill failed', e)
      }
    })()
  }

  function updateBill(id: number, updates: Partial<Bill>) {
    (async () => {
      try {
        const existing = getBills().find(b => b.id === id)
        if (!existing) return
        await adapter?.run('UPDATE bills SET name=?, amount=?, currency=?, dueDate=?, frequency=?, category=?, reminderDays=?, notes=?, isPaid=? WHERE id=?', [
          updates.name ?? existing.name,
          updates.amount ?? existing.amount,
          updates.currency ?? existing.currency,
          updates.dueDate ?? existing.dueDate,
          updates.frequency ?? existing.frequency,
          updates.category ?? existing.category,
          updates.reminderDays ?? existing.reminderDays,
          updates.notes ?? existing.notes,
          updates.isPaid !== undefined ? (updates.isPaid ? 1 : 0) : (existing.isPaid ? 1 : 0),
          id
        ])
        try { adapter?.save() } catch {}
        await refreshBills()
        lastUpdated.value = Date.now()
      } catch (e) {
        console.error('updateBill failed', e)
      }
    })()
  }

  // Pay a bill: create a transaction (expense) and mark bill as paid
  async function payBill(billId: number, walletId?: number) {
    const bills = getBills()
    const bill = bills.find(b => b.id === billId)
    if (!bill) return
    if (bill.isPaid) return

    const wallets = getWallets()
    const w = walletId ? wallets.find(x => x.id === walletId) : wallets[0]
    if (!w) return

    // create transaction (expense)
    await addTransaction({
      date: new Date().toISOString(),
      amount: bill.amount,
      currency: bill.currency,
      category: bill.category,
      description: `Paid bill: ${bill.name}`,
      walletId: w.id,
      type: 'expense'
    })

    // capture transaction id and record bill payment
    try {
      const res = await adapter?.exec('SELECT last_insert_rowid()')
      const txId = res && res[0] && res[0].values && res[0].values[0] ? (res[0].values[0][0] as number) : undefined
      if (txId) {
        // ensure payments table exists
        await adapter?.run('CREATE TABLE IF NOT EXISTS bill_payments (id INTEGER PRIMARY KEY AUTOINCREMENT, billId INTEGER, walletId INTEGER, transactionId INTEGER, paidAt TEXT)')
        await adapter?.run('INSERT INTO bill_payments (billId,walletId,transactionId,paidAt) VALUES (?,?,?,?)', [bill.id, w.id, txId, new Date().toISOString()])
      }
    } catch (e) {
      console.error('Failed to record bill payment', e)
    }

    // mark bill as paid
    await adapter?.run('UPDATE bills SET isPaid=1 WHERE id=?', [billId])
    try { adapter?.save() } catch {}
    await Promise.all([refreshBills(), refreshTransactions(), refreshBillPayments(), refreshWallets()])
    lastUpdated.value = Date.now()
  }

  function deleteBill(id: number) {
    (async () => {
      await adapter?.run('DELETE FROM bills WHERE id=?', [id])
      try { adapter?.save() } catch {}
      await refreshBills()
      lastUpdated.value = Date.now()
    })()
  }

  function getBillPayments(): Array<{ id: number; billId: number; walletId: number; transactionId: number; paidAt: string }> {
    const _ = lastUpdated.value
    return billPaymentsCache.value
  }
  return {
    db, isReady, initDatabase, save,
    // engine selector for future native migrations
    engine, setEngine,
    addTransaction, getTransactions, deleteTransaction,
    lastAction, undoLast, clearLastAction,
    addWallet, getWallets, updateTransaction,
    updateWallet,
    updateBudget,
    deleteWallet,
    // Bills
    getBills, addBill, updateBill, deleteBill
    ,
    payBill,
    // Budgets
    getBudgets, addBudget, deleteBudget,
    // Goals
    getGoals, addGoal, updateGoal, deleteGoal
    , lastUpdated
  }
})