import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, ClipboardList, Eye, Pencil, Ban, Undo2, Clock, StickyNote } from 'lucide-react'
import { PageHeader, Button, Card, StatusBadge, SearchInput, Spinner, EmptyState, Modal, Field, Textarea } from '../components/ui'
import { OrdemFormModal } from '../components/ordens/OrdemFormModal'
import { EntregaModal } from '../components/ordens/EntregaModal'
import { OrdemDetalheModal } from '../components/ordens/OrdemDetalheModal'
import { useQuery } from '../hooks/useQuery'
import { useLookups } from '../hooks/useLookups'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import { PERMISSOES } from '../services/domain/permissions'
import { ordensRepository } from '../services'
import { STATUS, STATUS_INFO, PROXIMA_ACAO, TRANSICOES, isFinalizada } from '../services/domain/ordemServico'
import { formatCurrency, formatPlate, formatTime, formatDateTime, isToday } from '../utils/format'

const FILTROS = [
  { key: 'andamento', label: 'Em andamento', match: (o) => !isFinalizada(o.status) },
  ...Object.values(STATUS).map((s) => ({ key: s, label: STATUS_INFO[s].label, match: (o) => o.status === s })),
  { key: 'todas', label: 'Todas', match: () => true },
]

const ACCENT = {
  aguardando: 'border-l-amber-400',
  em_lavagem: 'border-l-sky-500',
  concluida: 'border-l-brand-500',
  entregue: 'border-l-gray-300',
  cancelada: 'border-l-red-400',
}

export default function Ordens() {
  const toast = useToast()
  const { pode } = useAuth()
  const [params, setParams] = useSearchParams()
  const { data: ordens, loading } = useQuery(() => ordensRepository.list())
  const lookups = useLookups()
  const { clienteById, veiculoById } = lookups

  const [filtro, setFiltro] = useState('andamento')
  const [busca, setBusca] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editando, setEditando] = useState(null)
  const [entregando, setEntregando] = useState(null)
  const [detalhe, setDetalhe] = useState(null)
  const [cancelando, setCancelando] = useState(null)
  const [motivo, setMotivo] = useState('')

  // Abre "nova OS" quando vem do Dashboard (?nova=1)
  useEffect(() => {
    if (params.get('nova')) {
      setEditando(null)
      setFormOpen(true)
      setParams({}, { replace: true })
    }
  }, [params, setParams])

  const contagem = useMemo(
    () => Object.fromEntries(FILTROS.map((f) => [f.key, (ordens ?? []).filter(f.match).length])),
    [ordens],
  )

  const lista = useMemo(() => {
    const f = FILTROS.find((x) => x.key === filtro)
    const q = busca.trim().toLowerCase()
    return (ordens ?? []).filter(f.match).filter((o) => {
      if (!q) return true
      const v = veiculoById[o.veiculo_id]
      const c = clienteById[o.cliente_id]
      return [String(o.numero), v?.placa, v?.modelo, v?.marca, c?.nome].some((t) => t?.toLowerCase().includes(q))
    })
  }, [ordens, filtro, busca, veiculoById, clienteById])

  const mudarStatus = async (ordem, status) => {
    if (status === STATUS.ENTREGUE) return setEntregando(ordem)
    try {
      await ordensRepository.changeStatus(ordem.id, status)
      toast.success(`OS #${ordem.numero}: ${STATUS_INFO[status].label}.`)
    } catch (e) {
      toast.error(e)
    }
  }

  const confirmarCancelamento = async () => {
    try {
      await ordensRepository.changeStatus(cancelando.id, STATUS.CANCELADA, { motivo_cancelamento: motivo.trim() })
      toast.success(`OS #${cancelando.numero} cancelada.`)
      setCancelando(null)
    } catch (e) {
      toast.error(e)
    }
  }

  if (loading || lookups.loading) return <Spinner />

  return (
    <>
      <PageHeader
        title="Lavagens"
        description="Ordens de serviço e fila de atendimento"
        actions={<Button icon={Plus} onClick={() => { setEditando(null); setFormOpen(true) }}>Nova ordem</Button>}
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0 lg:pb-0">
          {FILTROS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFiltro(f.key)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                filtro === f.key ? 'bg-brand-900 text-white' : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
              }`}
            >
              {f.label}
              <span className={`rounded-md px-1.5 text-xs ${filtro === f.key ? 'bg-white/15' : 'bg-gray-100 text-gray-500'}`}>{contagem[f.key]}</span>
            </button>
          ))}
        </div>
        <SearchInput value={busca} onChange={setBusca} placeholder="Placa, cliente ou nº da OS" className="lg:ml-auto lg:w-72" />
      </div>

      {lista.length === 0 ? (
        <Card>
          <EmptyState
            icon={ClipboardList}
            title="Nenhuma ordem encontrada"
            description={busca ? 'Tente outro termo de busca.' : 'Registre a entrada de um veículo para começar.'}
            action={!busca && <Button icon={Plus} onClick={() => { setEditando(null); setFormOpen(true) }}>Nova ordem</Button>}
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {lista.map((o) => {
            const v = veiculoById[o.veiculo_id]
            const c = clienteById[o.cliente_id]
            const acao = PROXIMA_ACAO[o.status]
            const podeVoltar = o.status === STATUS.EM_LAVAGEM ? STATUS.AGUARDANDO : o.status === STATUS.CONCLUIDA ? STATUS.EM_LAVAGEM : null
            const podeCancelar = pode(PERMISSOES.ORDENS_CANCELAR) && TRANSICOES[o.status].includes(STATUS.CANCELADA)
            return (
              <Card key={o.id} className={`flex min-w-0 flex-col border-l-4 ${ACCENT[o.status]}`}>
                <div className="flex items-start justify-between gap-3 p-5 pb-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-gray-400">OS #{o.numero}</p>
                    <p className="mt-0.5 truncate font-semibold text-gray-900">{v ? `${v.marca} ${v.modelo}` : 'Veículo removido'}</p>
                    <p className="truncate text-sm text-gray-500">
                      <span className="font-mono text-gray-700">{formatPlate(v?.placa)}</span>
                      {v?.cor && ` · ${v.cor}`} · {c?.nome ?? '—'}
                    </p>
                  </div>
                  <StatusBadge status={o.status} />
                </div>

                <div className="flex-1 space-y-2 px-5">
                  <div className="flex flex-wrap gap-1.5">
                    {o.itens.map((i) => (
                      <span key={i.servico_id} className="rounded-lg bg-gray-50 px-2 py-1 text-xs text-gray-600 ring-1 ring-gray-100">{i.nome}</span>
                    ))}
                  </div>
                  {o.observacoes && (
                    <p className="flex gap-1.5 text-xs text-amber-800">
                      <StickyNote className="mt-0.5 size-3.5 shrink-0" />
                      <span className="line-clamp-2">{o.observacoes}</span>
                    </p>
                  )}
                  <p className="flex items-center gap-1.5 text-xs text-gray-400">
                    <Clock className="size-3.5" />
                    Entrada {isToday(o.entrada_em) ? `às ${formatTime(o.entrada_em)}` : formatDateTime(o.entrada_em)}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-2 border-t border-gray-100 px-5 py-3">
                  <span className="mr-auto text-lg font-semibold text-gray-900">{formatCurrency(o.valor_total)}</span>
                  <Button variant="ghost" size="icon" title="Detalhes" onClick={() => setDetalhe(o)}><Eye className="size-4" /></Button>
                  {!isFinalizada(o.status) && (
                    <Button variant="ghost" size="icon" title="Editar" onClick={() => { setEditando(o); setFormOpen(true) }}><Pencil className="size-4" /></Button>
                  )}
                  {podeVoltar && (
                    <Button variant="ghost" size="icon" title={`Voltar para "${STATUS_INFO[podeVoltar].label}"`} onClick={() => mudarStatus(o, podeVoltar)}><Undo2 className="size-4" /></Button>
                  )}
                  {podeCancelar && (
                    <Button variant="ghost" size="icon" title="Cancelar OS" className="hover:!bg-red-50 hover:!text-red-600" onClick={() => { setMotivo(''); setCancelando(o) }}><Ban className="size-4" /></Button>
                  )}
                  {acao && <Button size="sm" className="ml-1 max-sm:ml-0 max-sm:w-full" onClick={() => mudarStatus(o, acao.status)}>{acao.label}</Button>}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <OrdemFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        ordem={editando}
        lookups={lookups}
      />
      <EntregaModal ordem={entregando} onClose={() => setEntregando(null)} />
      <OrdemDetalheModal
        ordem={detalhe}
        cliente={detalhe && clienteById[detalhe.cliente_id]}
        veiculo={detalhe && veiculoById[detalhe.veiculo_id]}
        onClose={() => setDetalhe(null)}
      />
      <Modal
        open={!!cancelando}
        onClose={() => setCancelando(null)}
        size="sm"
        title={`Cancelar OS #${cancelando?.numero ?? ''}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCancelando(null)}>Voltar</Button>
            <Button variant="danger" onClick={confirmarCancelamento}>Cancelar ordem</Button>
          </>
        }
      >
        <p className="mb-4 text-sm text-gray-600">Esta ação não pode ser desfeita.</p>
        <Field label="Motivo" optional>
          <Textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ex.: cliente desistiu" />
        </Field>
      </Modal>

    </>
  )
}
