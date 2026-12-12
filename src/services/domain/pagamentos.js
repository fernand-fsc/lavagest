/**
 * Regras de negócio dos pagamentos.
 * Faturamento = somente pagamentos com status CONFIRMADO.
 */

export const FORMAS_PAGAMENTO = [
  { value: 'dinheiro', label: 'Dinheiro' },
  { value: 'pix', label: 'Pix' },
  { value: 'debito', label: 'Cartão de débito' },
  { value: 'credito', label: 'Cartão de crédito' },
]

export const formaPagamentoLabel = (value) => FORMAS_PAGAMENTO.find((f) => f.value === value)?.label ?? '—'

export const STATUS_PAGAMENTO = {
  PENDENTE: 'pendente',
  CONFIRMADO: 'confirmado',
}

export const STATUS_PAGAMENTO_INFO = {
  pendente: { label: 'Pendente', tone: 'amber' },
  confirmado: { label: 'Confirmado', tone: 'green' },
}

export const isConfirmado = (p) => p.status === STATUS_PAGAMENTO.CONFIRMADO

const sameMonth = (iso, ref = new Date()) => {
  if (!iso) return false
  const d = new Date(iso)
  return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth()
}

const soma = (lista) => Math.round(lista.reduce((acc, p) => acc + Number(p.valor || 0), 0) * 100) / 100

/** Totais recebidos (apenas confirmados), considerando a data da confirmação. */
export function calcularResumoFinanceiro(pagamentos, isToday) {
  const confirmados = pagamentos.filter(isConfirmado)
  const hoje = confirmados.filter((p) => isToday(p.confirmado_em))
  const mes = confirmados.filter((p) => sameMonth(p.confirmado_em))
  const pendentes = pagamentos.filter((p) => p.status === STATUS_PAGAMENTO.PENDENTE)

  const porForma = FORMAS_PAGAMENTO.map((f) => ({
    ...f,
    total: soma(mes.filter((p) => p.forma_pagamento === f.value)),
  }))

  return {
    recebidoDia: soma(hoje),
    recebidoMes: soma(mes),
    qtdDia: hoje.length,
    qtdMes: mes.length,
    pendente: soma(pendentes),
    qtdPendentes: pendentes.length,
    porForma,
  }
}
