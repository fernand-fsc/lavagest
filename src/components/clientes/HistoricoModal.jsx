import { useState } from 'react'
import { History } from 'lucide-react'
import { Modal, StatusBadge, EmptyState, Spinner } from '../ui'
import { OrdemDetalheModal } from '../ordens/OrdemDetalheModal'
import { useQuery } from '../../hooks/useQuery'
import { ordensRepository } from '../../services'
import { STATUS } from '../../services/domain/ordemServico'
import { formatCurrency, formatDateTime, formatPlate } from '../../utils/format'

/**
 * Histórico de lavagens de um cliente ou de um veículo.
 * alvo: { tipo: 'cliente' | 'veiculo', item }
 */
export function HistoricoModal({ alvo, onClose, clienteById, veiculoById }) {
  const [detalhe, setDetalhe] = useState(null)
  const { data: ordens, loading } = useQuery(
    () =>
      !alvo ? [] : alvo.tipo === 'cliente' ? ordensRepository.listByCliente(alvo.item.id) : ordensRepository.listByVeiculo(alvo.item.id),
    [alvo?.item.id],
  )

  if (!alvo) return null
  const lista = ordens ?? []
  const entregues = lista.filter((o) => o.status === STATUS.ENTREGUE)
  const totalGasto = entregues.reduce((acc, o) => acc + Number(o.valor_total), 0)
  const titulo =
    alvo.tipo === 'cliente' ? alvo.item.nome : `${alvo.item.marca} ${alvo.item.modelo} · ${formatPlate(alvo.item.placa)}`

  return (
    <>
      <Modal open onClose={onClose} size="lg" title="Histórico de lavagens" subtitle={titulo}>
        {loading ? (
          <Spinner />
        ) : lista.length === 0 ? (
          <EmptyState icon={History} title="Nenhuma lavagem registrada" description="As ordens de serviço aparecerão aqui." />
        ) : (
          <>
            <div className="mb-4 grid grid-cols-3 gap-3">
              {[
                ['Ordens', lista.length],
                ['Entregues', entregues.length],
                ['Total gasto', formatCurrency(totalGasto)],
              ].map(([label, valor]) => (
                <div key={label} className="rounded-xl bg-gray-50 p-3">
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="mt-0.5 font-semibold text-gray-900">{valor}</p>
                </div>
              ))}
            </div>
            <ul className="divide-y divide-gray-100 rounded-xl ring-1 ring-gray-100">
              {lista.map((o) => {
                const v = veiculoById[o.veiculo_id]
                return (
                  <li key={o.id}>
                    <button onClick={() => setDetalhe(o)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-gray-50">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900">
                          OS #{o.numero} · {formatDateTime(o.entrada_em)}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {alvo.tipo === 'cliente' && v ? `${v.modelo} ${formatPlate(v.placa)} · ` : ''}
                          {alvo.tipo === 'veiculo' ? `${clienteById[o.cliente_id]?.nome ?? '—'} · ` : ''}
                          {o.itens.map((i) => i.nome).join(', ')}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <StatusBadge status={o.status} />
                        <p className="mt-1 text-xs font-medium text-gray-700">{formatCurrency(o.valor_total)}</p>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </Modal>
      <OrdemDetalheModal
        ordem={detalhe}
        cliente={detalhe && clienteById[detalhe.cliente_id]}
        veiculo={detalhe && veiculoById[detalhe.veiculo_id]}
        onClose={() => setDetalhe(null)}
      />
    </>
  )
}
