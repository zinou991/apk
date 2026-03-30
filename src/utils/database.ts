import initSqlJs, { Database } from 'sql.js'

let db: Database | null = null

export async function initDatabase(): Promise<Database> {
  if (db) return db

  const SQL = await initSqlJs({
    locateFile: file => `https://sql.js.org/dist/${file}`
  })

  const saved = localStorage.getItem('moneyflow_db')

  if (saved) {
    const buf = Uint8Array.from(atob(saved), c => c.charCodeAt(0))
    db = new SQL.Database(buf)
  } else {
    db = new SQL.Database()
    createTables(db)
  }

  // Ensure required tables exist even for loaded/saved databases
  try { createTables(db as Database) } catch (e) { /* ignore */ }

  return db
}

export function saveDatabase(database: Database): void {
  const data = database.export()
  const base64 = btoa(String.fromCharCode(...data))
  localStorage.setItem('moneyflow_db', base64)
}

function createTables(database: Database): void {
  database.run(`CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT, amount REAL, currency TEXT, category TEXT,
    description TEXT, walletId INTEGER, type TEXT
  )`)

  database.run(`CREATE TABLE IF NOT EXISTS wallets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT, type TEXT, balance REAL, currency TEXT
  )`)

  database.run(`CREATE TABLE IF NOT EXISTS budgets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT, monthlyLimit REAL, currency TEXT
  )`)

  database.run(`CREATE TABLE IF NOT EXISTS goals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT, targetAmount REAL, currentAmount REAL,
    currency TEXT, deadline TEXT
  )`)

  database.run(`CREATE TABLE IF NOT EXISTS bills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT, amount REAL, currency TEXT, dueDate TEXT,
    frequency TEXT, category TEXT, reminderDays INTEGER,
    notes TEXT, isPaid INTEGER
  )`)

  database.run(`CREATE TABLE IF NOT EXISTS bill_payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    billId INTEGER, walletId INTEGER, transactionId INTEGER, paidAt TEXT
  )`)
}

export function getDatabase(): Database {
  if (!db) throw new Error('Database not initialized')
  return db
}