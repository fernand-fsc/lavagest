import { db, TABLES, isDemoMode } from './db'
import { STATUS, calcularTotal } from './domain/ordemServico'
import { STATUS_PAGAMENTO } from './domain/pagamentos'

// Altere ao mudar a estrutura dos dados de demonstração (força recriação).
const SEED_VERSION = '2'
const VERSION_KEY = 'lavagest:seed-version'

/** Popula o LocalStorage com dados de demonstração (somente no modo local). */
export function seedDemoData({ force = false } = {}) {
  if (!isDemoMode) return
  if (!force && localStorage.getItem(VERSION_KEY) === SEED_VERSION) return
  db.clearAll()

  const now = new Date()
  const id = () => crypto.randomUUID()
  const ago = (min) => new Date(now.getTime() - min * 60000).toISOString()
  /** Data em dias anteriores, num horário comercial fixo (h:m). */
  const diasAtras = (dias, h, m = 0) => {
    const d = new Date(now)
    d.setDate(d.getDate() - dias)
    d.setHours(h, m, 0, 0)
    return d
  }
  const plus = (date, min) => new Date(date.getTime() + min * 60000).toISOString()

  const servicos = [
    ['Lavagem simples', 'Lavagem externa com shampoo neutro e secagem.', 35],
    ['Lavagem completa', 'Lavagem externa e interna, aspiração e limpeza de painel.', 60],
    ['Lavagem de motor', 'Limpeza do motor com desengraxante e proteção de plásticos.', 50],
    ['Higienização interna', 'Limpeza profunda de bancos, carpetes e teto.', 120],
    ['Polimento', 'Polimento técnico da pintura para remoção de riscos leves.', 250],
    ['Enceramento', 'Aplicação de cera protetora com acabamento brilhante.', 80],
  ].map(([nome, descricao, preco]) => ({
    id: id(), nome, descricao, preco, ativo: true, created_at: ago(60 * 24 * 40), updated_at: ago(60 * 24 * 40),
  }))
  const [SIMPLES, COMPLETA, MOTOR, HIGIENIZACAO, POLIMENTO, ENCERAMENTO] = servicos.map((_, i) => i)

  const clientes = [
    ['Ana Souza', '11987654321', '52998224725'],
    ['Bruno Lima', '11991234567', null],
    ['Carla Mendes', '11999887766', null],
    ['Diego Ferreira', '11988776655', '39053344705'],
    ['Eduarda Rocha', '11977665544', null],
    ['Felipe Andrade', '11966554433', null],
  ].map(([nome, telefone, cpf]) => ({ id: id(), nome, telefone, cpf, created_at: ago(60 * 24 * 35), updated_at: ago(60 * 24 * 35) }))

  const veiculos = [
    [0, 'BRA2E19', 'Volkswagen', 'Gol', 'Prata', 2019],
    [1, 'QWE1234', 'Fiat', 'Argo', 'Branco', 2021],
    [1, 'RTY5F67', 'Honda', 'HR-V', 'Preto', 2022],
    [2, 'KLM4N56', 'Chevrolet', 'Onix', 'Vermelho', 2020],
    [3, 'ZXC9V87', 'Toyota', 'Corolla', 'Cinza', 2023],
    [4, 'HJK3L21', 'Hyundai', 'HB20', 'Azul', null],
    [5, 'MNB7C65', 'Jeep', 'Renegade', 'Branco', 2021],
  ].map(([c, placa, marca, modelo, cor, ano]) => ({
    id: id(), cliente_id: clientes[c].id, placa, marca, modelo, cor, ano, created_at: ago(60 * 24 * 35), updated_at: ago(60 * 24 * 35),
  }))

  const ordens = []
  const pagamentos = []
  let numero = 0

  /**
   * Cria uma OS. `t` = linha do tempo em ISO: { entrada, inicio, concluida, entregue, cancelada }.
   * `pg` = { forma, pendente } para OS entregues.
   */
  const os = (v, itensIdx, status, t, { obs = null, pg, motivo } = {}) => {
    const veiculo = veiculos[v]
    const itens = itensIdx.map((i) => ({ servico_id: servicos[i].id, nome: servicos[i].nome, preco: servicos[i].preco }))
    const ordem = {
      id: id(), numero: ++numero, cliente_id: veiculo.cliente_id, veiculo_id: veiculo.id, itens,
      valor_total: calcularTotal(itens), observacoes: obs, status,
      entrada_em: t.entrada, inicio_lavagem_em: t.inicio ?? null, concluida_em: t.concluida ?? null,
      entregue_em: t.entregue ?? null, cancelada_em: t.cancelada ?? null, motivo_cancelamento: motivo ?? null,
      created_at: t.entrada, updated_at: t.entregue ?? t.cancelada ?? t.concluida ?? t.inicio ?? t.entrada,
    }
    ordens.push(ordem)
    if (status === STATUS.ENTREGUE) {
      pagamentos.push({
        id: id(), ordem_id: ordem.id, valor: ordem.valor_total, forma_pagamento: pg?.forma ?? 'pix',
        status: pg?.pendente ? STATUS_PAGAMENTO.PENDENTE : STATUS_PAGAMENTO.CONFIRMADO,
        confirmado_em: pg?.pendente ? null : t.entregue,
        created_at: t.entregue, updated_at: t.entregue,
      })
    }
  }

  /** OS já entregue em dias anteriores. */
  const passada = (dias, h, v, itens, forma, extra = {}) => {
    const e = diasAtras(dias, h)
    os(v, itens, STATUS.ENTREGUE, { entrada: e.toISOString(), inicio: plus(e, 10), concluida: plus(e, 70), entregue: plus(e, 90) }, { pg: { forma, ...extra } })
  }

  // Histórico dos últimos dias
  passada(11, 9, 0, [COMPLETA], 'pix')
  passada(10, 10, 3, [SIMPLES], 'dinheiro')
  passada(9, 14, 4, [COMPLETA, ENCERAMENTO], 'credito')
  passada(8, 9, 1, [SIMPLES, MOTOR], 'debito')
  passada(7, 11, 6, [HIGIENIZACAO], 'pix')
  passada(6, 15, 2, [POLIMENTO, ENCERAMENTO], 'credito')
  passada(5, 9, 5, [COMPLETA], 'dinheiro')
  {
    const e = diasAtras(4, 13)
    os(3, [COMPLETA], STATUS.CANCELADA, { entrada: e.toISOString(), cancelada: plus(e, 15) }, { motivo: 'Cliente desistiu do serviço.' })
  }
  passada(4, 16, 0, [SIMPLES], 'pix')
  passada(3, 10, 4, [MOTOR, SIMPLES], 'debito')
  passada(2, 9, 6, [COMPLETA, ENCERAMENTO], 'pix')
  passada(1, 14, 1, [HIGIENIZACAO, COMPLETA], 'credito', { pendente: true }) // aguardando confirmação da maquininha
  passada(1, 16, 3, [SIMPLES], 'dinheiro')

  // Movimento de hoje
  os(0, [COMPLETA, ENCERAMENTO], STATUS.ENTREGUE, { entrada: ago(300), inicio: ago(290), concluida: ago(220), entregue: ago(200) }, { pg: { forma: 'pix' } })
  os(3, [SIMPLES], STATUS.ENTREGUE, { entrada: ago(240), inicio: ago(230), concluida: ago(200), entregue: ago(180) }, { pg: { forma: 'dinheiro' } })
  os(4, [HIGIENIZACAO], STATUS.CONCLUIDA, { entrada: ago(180), inicio: ago(170), concluida: ago(40) })
  os(1, [COMPLETA], STATUS.EM_LAVAGEM, { entrada: ago(70), inicio: ago(50) }, { obs: 'Atenção ao arranhão na porta traseira esquerda.' })
  os(2, [SIMPLES, MOTOR], STATUS.AGUARDANDO, { entrada: ago(25) })
  os(5, [COMPLETA], STATUS.AGUARDANDO, { entrada: ago(10) }, { obs: 'Cliente volta para buscar às 18h.' })

  db.bulkWrite(TABLES.servicos, servicos)
  db.bulkWrite(TABLES.clientes, clientes)
  db.bulkWrite(TABLES.veiculos, veiculos)
  db.bulkWrite(TABLES.ordens, ordens)
  db.bulkWrite(TABLES.pagamentos, pagamentos)
  localStorage.setItem(VERSION_KEY, SEED_VERSION)
}
