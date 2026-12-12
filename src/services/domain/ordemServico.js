/**
 * Regras de negócio das Ordens de Serviço.
 * Independente de React e da fonte de dados.
 */

export const STATUS = {
  AGUARDANDO: 'aguardando',
  EM_LAVAGEM: 'em_lavagem',
  CONCLUIDA: 'concluida',
  ENTREGUE: 'entregue',
  CANCELADA: 'cancelada',
}

export const STATUS_INFO = {
  [STATUS.AGUARDANDO]: { label: 'Aguardando', tone: 'amber' },
  [STATUS.EM_LAVAGEM]: { label: 'Em lavagem', tone: 'blue' },
  [STATUS.CONCLUIDA]: { label: 'Concluída', tone: 'green' },
  [STATUS.ENTREGUE]: { label: 'Entregue', tone: 'slate' },
  [STATUS.CANCELADA]: { label: 'Cancelada', tone: 'red' },
}

export const STATUS_LIST = Object.values(STATUS)

/** Transições permitidas a partir de cada status. */
export const TRANSICOES = {
  [STATUS.AGUARDANDO]: [STATUS.EM_LAVAGEM, STATUS.CANCELADA],
  [STATUS.EM_LAVAGEM]: [STATUS.CONCLUIDA, STATUS.AGUARDANDO, STATUS.CANCELADA],
  [STATUS.CONCLUIDA]: [STATUS.ENTREGUE, STATUS.EM_LAVAGEM],
  [STATUS.ENTREGUE]: [],
  [STATUS.CANCELADA]: [],
}

/** Campo de data/hora registrado ao entrar em cada status. */
const CAMPO_DATA = {
  [STATUS.EM_LAVAGEM]: 'inicio_lavagem_em',
  [STATUS.CONCLUIDA]: 'concluida_em',
  [STATUS.ENTREGUE]: 'entregue_em',
  [STATUS.CANCELADA]: 'cancelada_em',
}

/** Próxima ação "principal" sugerida para a OS. */
export const PROXIMA_ACAO = {
  [STATUS.AGUARDANDO]: { status: STATUS.EM_LAVAGEM, label: 'Iniciar lavagem' },
  [STATUS.EM_LAVAGEM]: { status: STATUS.CONCLUIDA, label: 'Concluir' },
  [STATUS.CONCLUIDA]: { status: STATUS.ENTREGUE, label: 'Entregar' },
}

export const podeTransitar = (de, para) => TRANSICOES[de]?.includes(para) ?? false

export const isFinalizada = (status) => status === STATUS.ENTREGUE || status === STATUS.CANCELADA

/** Soma o valor dos itens (serviços) da OS. */
export function calcularTotal(itens = []) {
  const total = itens.reduce((acc, item) => acc + (Number(item.preco) || 0), 0)
  return Math.round(total * 100) / 100
}

/** Converte serviços do catálogo em itens "congelados" da OS (preserva o preço da época). */
export const servicosParaItens = (servicos) =>
  servicos.map((s) => ({ servico_id: s.id, nome: s.nome, preco: Number(s.preco) }))

/**
 * Gera o patch para mudar o status de uma OS, validando a transição e
 * registrando as datas correspondentes.
 */
export function gerarMudancaStatus(ordem, novoStatus, extras = {}) {
  if (!podeTransitar(ordem.status, novoStatus)) {
    const de = STATUS_INFO[ordem.status]?.label
    const para = STATUS_INFO[novoStatus]?.label
    throw new Error(`Não é possível mudar de "${de}" para "${para}".`)
  }
  const patch = { status: novoStatus }
  const campo = CAMPO_DATA[novoStatus]
  if (campo) patch[campo] = new Date().toISOString()

  if (novoStatus === STATUS.CANCELADA && extras.motivo_cancelamento) {
    patch.motivo_cancelamento = extras.motivo_cancelamento
  }
  return patch
}

/** Indicadores operacionais do dia (o faturamento vem de pagamentos.js). */
export function calcularIndicadoresDia(ordens, isToday) {
  const count = (status) => ordens.filter((o) => o.status === status).length
  return {
    totalDia: ordens.filter((o) => isToday(o.entrada_em) && o.status !== STATUS.CANCELADA).length,
    aguardando: count(STATUS.AGUARDANDO),
    emLavagem: count(STATUS.EM_LAVAGEM),
    concluidasDia: ordens.filter(
      (o) => [STATUS.CONCLUIDA, STATUS.ENTREGUE].includes(o.status) && isToday(o.concluida_em),
    ).length,
    entreguesDia: ordens.filter((o) => o.status === STATUS.ENTREGUE && isToday(o.entregue_em)).length,
    canceladasDia: ordens.filter((o) => o.status === STATUS.CANCELADA && isToday(o.cancelada_em)).length,
  }
}
