import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Car, Clock, Droplets, CheckCircle2, Wallet, ArrowRight, ClipboardList, Activity } from 'lucide-react'
import { Card, CardHeader, PageHeader, StatusBadge, Spinner, EmptyState, Button } from '../components/ui'
import { useQuery } from '../hooks/useQuery'
import { useLookups } from '../hooks/useLookups'
import { ordensRepository, pagamentosRepository } from '../services'
import { calcularResumoFinanceiro } from '../services/domain/pagamentos'
import { useAuth } from '../context/AuthContext'
import { PERMISSOES } from '../services/domain/permissions'
import { calcularIndicadoresDia, STATUS, STATUS_INFO } from '../services/domain/ordemServico'
import { formatCurrency, formatDateLong, formatTime, formatPlate, isToday } from '../utils/format'

function StatCard({ label, value, icon: Icon, accent }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <div className={`rounded-xl p-2 ${accent}`}>
          <Icon className="size-[18px]" />
        </div>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-gray-900">{value}</p>
    </Card>
  )
}

/** Gera a linha do tempo de eventos do dia a partir das datas das OS. */
function buildActivity(ordens, veiculoById) {
  const events = []
  const add = (o, at, text) => at && isToday(at) && events.push({ id: o.id + text, at, o, text })
  ordens.forEach((o) => {
    add(o, o.entrada_em, 'deu entrada')
    add(o, o.inicio_lavagem_em, 'entrou em lavagem')
    add(o, o.concluida_em, 'teve a lavagem concluída')
    add(o, o.entregue_em, 'foi entregue')
    add(o, o.cancelada_em, 'foi cancelado')
  })
  return events
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .slice(0, 8)
    .map((e) => ({ ...e, veiculo: veiculoById[e.o.veiculo_id] }))
}

export default function Dashboard() {
  const { pode } = useAuth()
  const verFaturamento = pode(PERMISSOES.FATURAMENTO_VER)
  const { data, loading } = useQuery(async () => {
    const [ordens, pagamentos] = await Promise.all([ordensRepository.list(), pagamentosRepository.list()])
    return { ordens, pagamentos }
  })
  const ordens = data?.ordens
  const { clienteById, veiculoById, loading: loadingLookups } = useLookups()

  const stats = useMemo(() => calcularIndicadoresDia(ordens ?? [], isToday), [ordens])
  const financeiro = useMemo(() => calcularResumoFinanceiro(data?.pagamentos ?? [], isToday), [data])
  const activity = useMemo(() => buildActivity(ordens ?? [], veiculoById), [ordens, veiculoById])

  if (loading || loadingLookups) return <Spinner />

  const ultimas = [...ordens].sort((a, b) => (a.entrada_em < b.entrada_em ? 1 : -1)).slice(0, 6)
  const andamento = [STATUS.AGUARDANDO, STATUS.EM_LAVAGEM, STATUS.CONCLUIDA].map((s) => ({
    status: s,
    total: ordens.filter((o) => o.status === s).length,
  }))
  const maxAndamento = Math.max(1, ...andamento.map((a) => a.total))
  const barColor = { aguardando: 'bg-amber-400', em_lavagem: 'bg-sky-500', concluida: 'bg-brand-500' }

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={formatDateLong().replace(/^./, (c) => c.toUpperCase())}
        actions={
          <Link to="/ordens?nova=1">
            <Button icon={ClipboardList}>Nova lavagem</Button>
          </Link>
        }
      />

      <div className={`grid grid-cols-2 gap-4 ${verFaturamento ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
        <StatCard label="Lavagens hoje" value={stats.totalDia} icon={Car} accent="bg-brand-50 text-brand-700" />
        <StatCard label="Aguardando" value={stats.aguardando} icon={Clock} accent="bg-amber-50 text-amber-600" />
        <StatCard label="Em lavagem" value={stats.emLavagem} icon={Droplets} accent="bg-sky-50 text-sky-600" />
        <StatCard label="Concluídas hoje" value={stats.concluidasDia} icon={CheckCircle2} accent="bg-brand-50 text-brand-700" />
        {verFaturamento && (
          <Link to="/financeiro" className="col-span-2 rounded-2xl bg-brand-900 p-5 text-white shadow-sm transition hover:bg-brand-800 lg:col-span-1">
            <div className="flex items-start justify-between">
              <p className="text-sm font-medium text-brand-200">Recebido hoje</p>
              <div className="rounded-xl bg-white/10 p-2"><Wallet className="size-[18px] text-brand-200" /></div>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight">{formatCurrency(financeiro.recebidoDia)}</p>
            <p className="mt-1 text-xs text-brand-200/70">Somente pagamentos confirmados</p>
          </Link>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 overflow-hidden">
          <CardHeader
            title="Últimas ordens de serviço"
            icon={ClipboardList}
            action={
              <Link to="/ordens" className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700">
                Ver todas <ArrowRight className="size-4" />
              </Link>
            }
          />
          {ultimas.length === 0 ? (
            <EmptyState icon={ClipboardList} title="Nenhuma ordem registrada" description="As novas lavagens aparecerão aqui." />
          ) : (
            <ul className="divide-y divide-gray-100">
              {ultimas.map((o) => {
                const v = veiculoById[o.veiculo_id]
                return (
                  <li key={o.id} className="flex items-center gap-4 px-5 py-3.5">
                    <div className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-xs font-semibold text-gray-500 sm:flex">
                      #{o.numero}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">
                        {v ? `${v.marca} ${v.modelo}` : 'Veículo removido'}
                        <span className="ml-2 font-mono text-xs text-gray-500">{formatPlate(v?.placa)}</span>
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {clienteById[o.cliente_id]?.nome ?? '—'} · {o.itens.map((i) => i.nome).join(', ')}
                      </p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={o.status} />
                      <p className="mt-1 text-xs font-medium text-gray-700">{formatCurrency(o.valor_total)}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Resumo das atividades" icon={Activity} />
          <div className="space-y-3 px-5 pt-4">
            {andamento.map(({ status, total }) => (
              <div key={status}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-gray-600">{STATUS_INFO[status].label}</span>
                  <span className="font-medium text-gray-900">{total}</span>
                </div>
                <div className="h-2 rounded-full bg-gray-100">
                  <div className={`h-2 rounded-full ${barColor[status]}`} style={{ width: `${(total / maxAndamento) * 100}%` }} />
                </div>
              </div>
            ))}
            <div className="flex justify-between border-t border-gray-100 pt-3 text-xs text-gray-500">
              <span>Entregues hoje: <b className="text-gray-800">{stats.entreguesDia}</b></span>
              <span>Canceladas hoje: <b className="text-gray-800">{stats.canceladasDia}</b></span>
            </div>
          </div>
          <div className="px-5 pb-5 pt-5">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-gray-400">Hoje</p>
            {activity.length === 0 ? (
              <p className="text-sm text-gray-500">Nenhuma atividade registrada hoje.</p>
            ) : (
              <ol className="relative space-y-4 border-l border-gray-200 pl-4">
                {activity.map((e) => (
                  <li key={e.id} className="relative">
                    <span className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-brand-500 ring-4 ring-white" />
                    <p className="text-sm text-gray-700">
                      <span className="font-medium text-gray-900">{e.veiculo ? `${e.veiculo.modelo} ${formatPlate(e.veiculo.placa)}` : `OS #${e.o.numero}`}</span>{' '}
                      {e.text}
                    </p>
                    <p className="text-xs text-gray-400">{formatTime(e.at)}</p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </Card>
      </div>
    </>
  )
}
