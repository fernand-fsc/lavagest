import { db, TABLES, notifyDataChange } from '../db'
import { validateOrdem } from '../domain/validators'
import { STATUS, calcularTotal, gerarMudancaStatus, isFinalizada } from '../domain/ordemServico'
import { pagamentosRepository } from './pagamentosRepository'

const T = TABLES.ordens

async function proximoNumero() {
  const ordens = await db.list(T, { orderBy: 'numero', ascending: false })
  return (ordens[0]?.numero ?? 0) + 1
}

export const ordensRepository = {
  list: () => db.list(T, { orderBy: 'entrada_em', ascending: false }),
  get: (id) => db.get(T, id),

  /** Cria a OS registrando a entrada do veículo. */
  async create(data) {
    validateOrdem(data)
    const row = await db.insert(T, {
      numero: await proximoNumero(),
      cliente_id: data.cliente_id,
      veiculo_id: data.veiculo_id,
      itens: data.itens,
      valor_total: calcularTotal(data.itens),
      observacoes: data.observacoes?.trim() || null,
      status: STATUS.AGUARDANDO,
      entrada_em: data.entrada_em || new Date().toISOString(),
    })
    notifyDataChange(T)
    return row
  },

  /** Edita serviços/observações enquanto a OS não foi finalizada. */
  async update(id, data) {
    const atual = await db.get(T, id)
    if (isFinalizada(atual.status)) throw new Error('Ordens finalizadas não podem ser editadas.')
    validateOrdem(data)
    const row = await db.update(T, id, {
      cliente_id: data.cliente_id,
      veiculo_id: data.veiculo_id,
      itens: data.itens,
      valor_total: calcularTotal(data.itens),
      observacoes: data.observacoes?.trim() || null,
    })
    notifyDataChange(T)
    return row
  },

  listByCliente: (clienteId) => db.list(T, { filter: { cliente_id: clienteId }, orderBy: 'entrada_em' }),
  listByVeiculo: (veiculoId) => db.list(T, { filter: { veiculo_id: veiculoId }, orderBy: 'entrada_em' }),

  /**
   * Entrega o veículo e registra o pagamento.
   * pagamento: { forma_pagamento, confirmado } — se não confirmado, fica pendente no Financeiro.
   */
  async entregar(id, pagamento) {
    const atual = await db.get(T, id)
    gerarMudancaStatus(atual, STATUS.ENTREGUE) // valida a transição antes de gravar o pagamento
    await pagamentosRepository.registrar({ ordem: atual, ...pagamento })
    return this.changeStatus(id, STATUS.ENTREGUE)
  },

  async changeStatus(id, novoStatus, extras) {
    const atual = await db.get(T, id)
    const patch = gerarMudancaStatus(atual, novoStatus, extras)
    const row = await db.update(T, id, patch)
    notifyDataChange(T)
    return row
  },
}
