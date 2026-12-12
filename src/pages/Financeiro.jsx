import { useMemo, useState } from 'react'
import { Wallet, CalendarDays, Hourglass, Receipt, CheckCircle2 } from 'lucide-react'
import { PageHeader, Card, CardHeader, Badge, Button, Spinner, EmptyState, Select, ConfirmDialog } from '../components/ui'
import { OrdemDetalheModal } from '../components/ordens/OrdemDetalheModal'
import { useQuery } from '../hooks/useQuery'
import { useLookups } from '../hooks/useLookups'
import { useToast } from '../context/ToastContext'
import { ordensRepository, pagamentosRepository } from '../services'
import {
  calcularResumoFinanceiro,
  formaPagamentoLabel,
  FORMAS_PAGAMENTO,
  STATUS_PAGAMENTO,
  STATUS_PAGAMENTO_INFO,
} from '../services/domain/pagamentos'
import { formatCurrency, formatDateTime, formatPlate, isToday } from '../utils/format'

const PERIODOS = [
  { value: 'hoje', label: 'Hoje' },
  { value: 'mes', label: 'Este mês' },
  { value: 'todos', label: 'Todo o período' },
]

const noMesAtual = (iso) => {
  const d = new Date(iso)
  const n = new Date()
  return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth()
}

function Resumo({ label, value, hint, icon: Icon, dark }) {
  return (
    <Card className={`p-5 ${dark ? '!bg-brand-900 text-white !ring-0' : ''}`}>
      <div className="flex items-start justify-between">
        <p className={`text-sm font-medium ${dark ? 'text-brand-200' : 'text-gray-500'}`}>{label}</p>
        <div className={`rounded-xl p-2 ${dark ? 'bg-white/10 text-brand-200' : 'bg-brand-50 text-brand-700'}`}>
          <Icon className="size-[18px]" />
        </div>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
      <p className={`mt-1 text-xs ${dark ? 'text-brand-200/70' : 'text-gray-400'}`}>{hint}</p>
    </Card>
  )
}

export default function Financeiro() {
  const toast = useToast()
  const { clienteById, veiculoById, loading: loadingLookups } = useLookups()
  const { data, loading } = useQuery(async () => {
    const [pagamentos, ordens] = await Promise.all([pagamentosRepository.list(), ordensRepository.list()])
    return { pagamentos, ordemById: Object.fromEntries(ordens.map((o) => [o.id, o])) }
  })
  const [periodo, setPeriodo] = useState('mes')
  const [status, setStatus] = useState('todos')
  const [forma, setForma] = useState('todas')
  const [confirmando, setConfirmando] = useState(null)
  const [detalhe, setDetalhe] = useState(null)

  const pagamentos = data?.pagamentos ?? []
  const resumo = useMemo(() => calcularResumoFinanceiro(pagamentos, isToday), [pagamentos])
  const maxForma = Math.max(1, ...resumo.porForma.map((f) => f.total))

  const historico = useMemo(
    () =>
      pagamentos.filter((p) => {
        // Confirmados são datados pela confirmação; pendentes, pelo registro.
        const data = p.confirmado_em ?? p.created_at
        if (periodo === 'hoje' && !isToday(data)) return false
        if (periodo === 'mes' && !noMesAtual(data)) return false
        if (status !== 'todos' && p.status !== status) return false
        if (forma !== 'todas' && p.forma_pagamento !== forma) return false
        return true
      }),
    [pagamentos, periodo, status, forma],
  )
  const totalFiltrado = historico.filter((p) => p.status === STATUS_PAGAMENTO.CONFIRMADO).reduce((a, p) => a + Number(p.valor), 0)

  if (loading || loadingLookups) return <Spinner />

  const descricaoOrdem = (p) => {
    const o = data.ordemById[p.ordem_id]
    const v = o && veiculoById[o.veiculo_id]
    const c = o && clienteById[o.cliente_id]
    return { o, v, c }
  }

  return (
    <>
      <PageHeader title="Financeiro" description="Faturamento considera somente pagamentos confirmados" />

      <div className="grid gap-4 sm:grid-cols-3">
        <Resumo dark label="Recebido hoje" value={formatCurrency(resumo.recebidoDia)} hint={`${resumo.qtdDia} pagamento(s) confirmado(s)`} icon={Wallet} />
        <Resumo label="Recebido no mês" value={formatCurrency(resumo.recebidoMes)} hint={`${resumo.qtdMes} pagamento(s) confirmado(s)`} icon={CalendarDays} />
        <Resumo label="Aguardando confirmação" value={formatCurrency(resumo.pendente)} hint={`${resumo.qtdPendentes} pagamento(s) pendente(s) · não entra no faturamento`} icon={Hourglass} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader title="Histórico de pagamentos" subtitle={`${historico.length} registro(s) · ${formatCurrency(totalFiltrado)} confirmados`} icon={Receipt} />
          <div className="grid gap-2 border-b border-gray-100 px-5 py-3 sm:grid-cols-3">
            <Select value={periodo} onChange={(e) => setPeriodo(e.target.value)} aria-label="Período">
              {PERIODOS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </Select>
            <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
              <option value="todos">Todos os status</option>
              {Object.values(STATUS_PAGAMENTO).map((s) => <option key={s} value={s}>{STATUS_PAGAMENTO_INFO[s].label}</option>)}
            </Select>
            <Select value={forma} onChange={(e) => setForma(e.target.value)} aria-label="Forma de pagamento">
              <option value="todas">Todas as formas</option>
              {FORMAS_PAGAMENTO.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
            </Select>
          </div>

          {historico.length === 0 ? (
            <EmptyState icon={Receipt} title="Nenhum pagamento encontrado" description="Altere os filtros para ver outros registros." />
          ) : (
            <ul className="divide-y divide-gray-100">
              {historico.map((p) => {
                const { o, v, c } = descricaoOrdem(p)
                const info = STATUS_PAGAMENTO_INFO[p.status]
                return (
                  <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                    <button onClick={() => o && setDetalhe(o)} className="min-w-0 basis-full text-left sm:basis-0 sm:flex-1" title="Ver ordem de serviço">
                      <p className="truncate text-sm font-medium text-gray-900">
                        <span className="text-brand-700 hover:underline">OS #{o?.numero ?? '—'}</span>
                        <span className="text-gray-500"> · {c?.nome ?? '—'}</span>
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {v ? `${v.modelo} ${formatPlate(v.placa)} · ` : ''}
                        {formaPagamentoLabel(p.forma_pagamento)} · {formatDateTime(p.confirmado_em ?? p.created_at)}
                      </p>
                    </button>
                    <div className="flex w-full items-center gap-3 sm:w-auto">
                      <Badge tone={info.tone} dot>{info.label}</Badge>
                      <span className="ml-auto text-right text-sm font-semibold text-gray-900 sm:ml-0 sm:w-24">{formatCurrency(p.valor)}</span>
                      {p.status === STATUS_PAGAMENTO.PENDENTE && (
                        <Button size="sm" variant="soft" icon={CheckCircle2} onClick={() => setConfirmando(p)}>Confirmar</Button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card className="self-start">
          <CardHeader title="Recebido no mês por forma" icon={Wallet} />
          <div className="space-y-4 p-5">
            {resumo.porForma.map((f) => (
              <div key={f.value}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-gray-600">{f.label}</span>
                  <span className="font-medium text-gray-900">{formatCurrency(f.total)}</span>
                </div>
                <div className="h-2 rounded-full bg-gray-100">
                  <div className="h-2 rounded-full bg-brand-500" style={{ width: `${(f.total / maxForma) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={!!confirmando}
        onClose={() => setConfirmando(null)}
        title="Confirmar pagamento"
        confirmLabel="Confirmar recebimento"
        message={
          confirmando &&
          `Confirmar o recebimento de ${formatCurrency(confirmando.valor)} (${formaPagamentoLabel(confirmando.forma_pagamento)}) da OS #${descricaoOrdem(confirmando).o?.numero}? O valor passa a contar no faturamento de hoje.`
        }
        onConfirm={async () => {
          try {
            await pagamentosRepository.confirmar(confirmando.id)
            toast.success('Pagamento confirmado.')
          } catch (e) {
            toast.error(e)
          }
        }}
      />
      <OrdemDetalheModal
        ordem={detalhe}
        cliente={detalhe && clienteById[detalhe.cliente_id]}
        veiculo={detalhe && veiculoById[detalhe.veiculo_id]}
        onClose={() => setDetalhe(null)}
      />
    </>
  )
}
