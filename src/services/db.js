import { localStorageAdapter } from './adapters/localStorageAdapter'
import { supabaseAdapter } from './adapters/supabaseAdapter'

/**
 * Ponto único de acesso ao banco de dados.
 * Os repositórios usam apenas `db`, nunca um adaptador diretamente.
 */
const source = import.meta.env.VITE_DATA_SOURCE ?? 'local'

export const isDemoMode = source !== 'supabase' || !supabaseAdapter

export const db = isDemoMode ? localStorageAdapter : supabaseAdapter

export const TABLES = {
  clientes: 'clientes',
  veiculos: 'veiculos',
  servicos: 'servicos',
  ordens: 'ordens_servico',
  pagamentos: 'pagamentos',
}

/* ---- Notificação de mudanças (para recarregar telas após gravações) ---- */
const listeners = new Set()

export const onDataChange = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export const notifyDataChange = (table) => listeners.forEach((fn) => fn(table))
