/**
 * Adaptador de dados baseado em LocalStorage.
 *
 * Usado apenas para demonstração / desenvolvimento. Expõe a MESMA interface
 * assíncrona que o adaptador do Supabase (supabaseAdapter.js), para que a troca
 * seja feita sem alterar repositórios, hooks ou componentes.
 *
 * Interface:
 *   list(table, { filter?, orderBy?, ascending? }) -> Promise<Row[]>
 *   get(table, id)                                -> Promise<Row | null>
 *   insert(table, data)                           -> Promise<Row>
 *   update(table, id, patch)                      -> Promise<Row>
 *   remove(table, id)                             -> Promise<void>
 */

const PREFIX = 'lavagest:'

const read = (table) => {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + table)) ?? []
  } catch {
    return []
  }
}

const write = (table, rows) => localStorage.setItem(PREFIX + table, JSON.stringify(rows))

const uuid = () =>
  crypto.randomUUID?.() ??
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })

const clone = (v) => JSON.parse(JSON.stringify(v))

export const localStorageAdapter = {
  async list(table, { filter, orderBy = 'created_at', ascending = false } = {}) {
    let rows = read(table)
    if (filter) {
      rows = rows.filter((row) => Object.entries(filter).every(([k, v]) => row[k] === v))
    }
    rows.sort((a, b) => {
      const av = a[orderBy] ?? ''
      const bv = b[orderBy] ?? ''
      if (av === bv) return 0
      return (av > bv ? 1 : -1) * (ascending ? 1 : -1)
    })
    return clone(rows)
  },

  async get(table, id) {
    const row = read(table).find((r) => r.id === id)
    return row ? clone(row) : null
  },

  async insert(table, data) {
    const rows = read(table)
    const now = new Date().toISOString()
    const row = { id: uuid(), created_at: now, updated_at: now, ...data }
    rows.push(row)
    write(table, rows)
    return clone(row)
  },

  async update(table, id, patch) {
    const rows = read(table)
    const idx = rows.findIndex((r) => r.id === id)
    if (idx === -1) throw new Error('Registro não encontrado.')
    rows[idx] = { ...rows[idx], ...patch, id, updated_at: new Date().toISOString() }
    write(table, rows)
    return clone(rows[idx])
  },

  async remove(table, id) {
    write(table, read(table).filter((r) => r.id !== id))
  },

  // Utilitários exclusivos do modo demonstração
  isEmpty(table) {
    return read(table).length === 0
  },
  bulkWrite(table, rows) {
    write(table, rows)
  },
  clearAll() {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k))
  },
}
