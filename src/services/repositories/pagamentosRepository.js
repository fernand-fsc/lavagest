import { db, TABLES, notifyDataChange } from '../db'
import { FORMAS_PAGAMENTO, STATUS_PAGAMENTO } from '../domain/pagamentos'

const T = TABLES.pagamentos

export const pagamentosRepository = {
  list: () => db.list(T, { orderBy: 'created_at', ascending: false }),
  listByOrdem: (ordemId) => db.list(T, { filter: { ordem_id: ordemId } }),

  /** Registra o pagamento de uma OS (confirmado na hora ou pendente). */
  async registrar({ ordem, forma_pagamento, confirmado }) {
    if (!FORMAS_PAGAMENTO.some((f) => f.value === forma_pagamento)) {
      throw new Error('Informe a forma de pagamento.')
    }
    const existentes = await db.list(T, { filter: { ordem_id: ordem.id } })
    if (existentes.length) throw new Error(`A OS #${ordem.numero} já possui pagamento registrado.`)

    const agora = new Date().toISOString()
    const row = await db.insert(T, {
      ordem_id: ordem.id,
      valor: Number(ordem.valor_total),
      forma_pagamento,
      status: confirmado ? STATUS_PAGAMENTO.CONFIRMADO : STATUS_PAGAMENTO.PENDENTE,
      confirmado_em: confirmado ? agora : null,
    })
    notifyDataChange(T)
    return row
  },

  async confirmar(id) {
    const atual = await db.get(T, id)
    if (atual.status === STATUS_PAGAMENTO.CONFIRMADO) return atual
    const row = await db.update(T, id, { status: STATUS_PAGAMENTO.CONFIRMADO, confirmado_em: new Date().toISOString() })
    notifyDataChange(T)
    return row
  },
}
