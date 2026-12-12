/**
 * Adaptador Supabase (a ser implementado na integração).
 *
 * Passos para ativar:
 *   1. npm i @supabase/supabase-js
 *   2. Criar as tabelas com o script em /supabase/schema.sql
 *   3. Preencher VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env
 *   4. Definir VITE_DATA_SOURCE=supabase
 *   5. Descomentar a implementação abaixo
 *
 * A interface é idêntica à do localStorageAdapter, então nenhum outro arquivo
 * precisa mudar.
 */

// import { createClient } from '@supabase/supabase-js'
//
// const supabase = createClient(
//   import.meta.env.VITE_SUPABASE_URL,
//   import.meta.env.VITE_SUPABASE_ANON_KEY,
// )
//
// const unwrap = ({ data, error }) => {
//   if (error) throw new Error(error.message)
//   return data
// }
//
// export const supabaseAdapter = {
//   async list(table, { filter, orderBy = 'created_at', ascending = false } = {}) {
//     let q = supabase.from(table).select('*').order(orderBy, { ascending })
//     if (filter) Object.entries(filter).forEach(([k, v]) => (q = q.eq(k, v)))
//     return unwrap(await q)
//   },
//   async get(table, id) {
//     return unwrap(await supabase.from(table).select('*').eq('id', id).maybeSingle())
//   },
//   async insert(table, data) {
//     return unwrap(await supabase.from(table).insert(data).select().single())
//   },
//   async update(table, id, patch) {
//     return unwrap(await supabase.from(table).update(patch).eq('id', id).select().single())
//   },
//   async remove(table, id) {
//     unwrap(await supabase.from(table).delete().eq('id', id))
//   },
// }

export const supabaseAdapter = null
