import { Database } from 'sql.js'
import * as dbUtils from '@/utils/database'

export function createSqlJsAdapter() {
  let db: Database | null = null
  return {
    async init() {
      db = await dbUtils.initDatabase()
      return db
    },
    run(sql: string, params?: any[]) {
      db?.run(sql, params)
    },
    exec(sql: string) {
      return db ? db.exec(sql) : undefined
    },
    save() {
      if (db) dbUtils.saveDatabase(db)
    },
    getDb() { return db }
  }
}

export function createNativeAdapter() {
  // Placeholder native adapter. When the Capacitor sqlite plugin is installed
  // we'll implement this to use native SQLite APIs. For now it throws helpful
  // errors so the developer knows to finish wiring.
  let nativeAvailable = false
  let sqliteConn: any = null
  let dbHandle: any = null

  async function init() {
    try {
      const mod = await import('@capacitor-community/sqlite')
      const CapacitorSQLite = (mod as any).CapacitorSQLite || (mod as any).CapacitorSqlite || (mod as any).default
      const SQLiteConnection = (mod as any).SQLiteConnection || (mod as any).SQLiteDBConnection || undefined
      if (!CapacitorSQLite || !SQLiteConnection) {
        // plugin shape unexpected
        console.warn('Native sqlite plugin loaded but missing expected exports', Object.keys(mod))
        nativeAvailable = false
        return null
      }

      // create a connection manager
      sqliteConn = new SQLiteConnection(CapacitorSQLite)
      // create/open a database named 'moneyflow'
      try {
        await sqliteConn.createConnection('moneyflow', false, 'no-encryption', 1)
      } catch (e) {
        // ignore if already exists
      }
      dbHandle = await sqliteConn.openConnection('moneyflow')
      nativeAvailable = true
      // Ensure schema exists on native DB (migrations)
      try {
        const migration = `
        CREATE TABLE IF NOT EXISTS transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          date TEXT, amount REAL, currency TEXT, category TEXT,
          description TEXT, walletId INTEGER, type TEXT
        );

        CREATE TABLE IF NOT EXISTS wallets (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT, type TEXT, balance REAL, currency TEXT
        );

        CREATE TABLE IF NOT EXISTS budgets (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          category TEXT, monthlyLimit REAL, currency TEXT
        );

        CREATE TABLE IF NOT EXISTS goals (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT, targetAmount REAL, currentAmount REAL,
          currency TEXT, deadline TEXT
        );

        CREATE TABLE IF NOT EXISTS bills (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT, amount REAL, currency TEXT, dueDate TEXT,
          frequency TEXT, category TEXT, reminderDays INTEGER,
          notes TEXT, isPaid INTEGER
        );

        CREATE TABLE IF NOT EXISTS bill_payments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          billId INTEGER, walletId INTEGER, transactionId INTEGER, paidAt TEXT
        );
        `

        if (typeof dbHandle.execute === 'function') {
          await dbHandle.execute({ statements: migration })
        } else if (typeof dbHandle.run === 'function') {
          // Some plugin shapes accept multiple statements via run
          await dbHandle.run(migration)
        } else if (typeof dbHandle.query === 'function') {
          await dbHandle.query(migration)
        }
      } catch (e) {
        console.warn('Native adapter migration failed', e)
      }

      return dbHandle
    } catch (e) {
      console.warn('Native sqlite adapter not available:', e)
      nativeAvailable = false
      return null
    }
  }

  async function run(sql: string, params?: any[]) {
    if (!nativeAvailable || !dbHandle) throw new Error('Native sqlite adapter not initialized')
    // Prefer a simple execute API if available
    if (typeof dbHandle.execute === 'function') {
      // execute accepts an object with `statements` (semicolon-separated)
      return await dbHandle.execute({ statements: sql })
    }
    if (typeof dbHandle.run === 'function') {
      return await dbHandle.run(sql, params || [])
    }
    // as a last resort, try query for statements without results
    if (typeof dbHandle.query === 'function') {
      await dbHandle.query(sql)
      return
    }
    throw new Error('Native sqlite run() not supported by this plugin version')
  }

  async function exec(sql: string) {
    if (!nativeAvailable || !dbHandle) throw new Error('Native sqlite adapter not initialized')
    // Try query which returns rows
    if (typeof dbHandle.query === 'function') {
      const res = await dbHandle.query(sql)
      // Typical return shape: { values: [ {col: val, ...}, ... ] }
      const rows = res && (res.values || res.rows || res.result || res) || []
      if (!Array.isArray(rows) || rows.length === 0) return []
      // if rows are objects, map to columns + values arrays
      if (typeof rows[0] === 'object' && !Array.isArray(rows[0])) {
        const columns = Object.keys(rows[0])
        const values = rows.map((r: any) => columns.map(c => r[c]))
        return [{ columns, values }]
      }
      // if rows are arrays already
      return [{ columns: [], values: rows }]
    }

    // If only execute is available (no rows), return empty
    if (typeof dbHandle.execute === 'function') {
      await dbHandle.execute({ statements: sql })
      return []
    }

    throw new Error('Native sqlite exec() not supported by this plugin version')
  }

  function save() {
    // Native persists automatically; nothing to do here
  }

  return { init, run, exec, save }
}
