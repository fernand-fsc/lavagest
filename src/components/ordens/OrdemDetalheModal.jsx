import { Modal, StatusBadge, Badge } from '../ui'
import { formaPagamentoLabel, STATUS_PAGAMENTO_INFO } from '../../services/domain/pagamentos'
import { pagamentosRepository } from '../../services'
import { useQuery } from '../../hooks/useQuery'
import { formatCurrency, formatDateTime, formatPlate, maskPhone } from '../../utils/format'

const Row = ({ label, value }) => (
  <div className="flex justify-between gap-4 py-1.5 text-sm">
    <span className="text-gray-500">{label}</span>
    <span className="text-right font-medium text-gray-800">{value}</span>
  </div>
)

export function OrdemDetalheModal({ ordem, cliente, veiculo, onClose }) {
  const { data: pagamentos } = useQuery(() => (ordem ? pagamentosRepository.listByOrdem(ordem.id) : []), [ordem?.id])
  if (!ordem) return null
  const pagamento = pagamentos?.[0]
  const timeline = [
    ['Entrada', ordem.entrada_em],
    ['Início da lavagem', ordem.inicio_lavagem_em],
    ['Conclusão', ordem.concluida_em],
    ['Entrega', ordem.entregue_em],
    ['Cancelamento', ordem.cancelada_em],
  ].filter(([, v]) => v)

  return (
    <Modal open onClose={onClose} title={`OS #${ordem.numero}`} subtitle={formatDateTime(ordem.entrada_em)}>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <StatusBadge status={ordem.status} />
          <span className="text-xl font-semibold text-brand-800">{formatCurrency(ordem.valor_total)}</span>
        </div>
        <section>
          <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">Cliente e veículo</h3>
          <Row label="Cliente" value={cliente?.nome ?? '—'} />
          <Row label="Telefone" value={cliente ? maskPhone(cliente.telefone) : '—'} />
          <Row label="Veículo" value={veiculo ? `${veiculo.marca} ${veiculo.modelo} · ${veiculo.cor}` : '—'} />
          <Row label="Placa" value={<span className="font-mono">{formatPlate(veiculo?.placa)}</span>} />
        </section>
        <section>
          <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">Serviços</h3>
          {ordem.itens.map((i) => <Row key={i.servico_id} label={i.nome} value={formatCurrency(i.preco)} />)}
        </section>
        {ordem.observacoes && (
          <section>
            <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">Observações</h3>
            <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{ordem.observacoes}</p>
          </section>
        )}
        <section>
          <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">Histórico</h3>
          {timeline.map(([l, v]) => <Row key={l} label={l} value={formatDateTime(v)} />)}
          {pagamento && (
            <Row
              label="Pagamento"
              value={
                <span className="inline-flex items-center gap-2">
                  {formaPagamentoLabel(pagamento.forma_pagamento)}
                  <Badge tone={STATUS_PAGAMENTO_INFO[pagamento.status].tone}>{STATUS_PAGAMENTO_INFO[pagamento.status].label}</Badge>
                </span>
              }
            />
          )}
          {ordem.motivo_cancelamento && <Row label="Motivo do cancelamento" value={ordem.motivo_cancelamento} />}
        </section>
      </div>
    </Modal>
  )
}
