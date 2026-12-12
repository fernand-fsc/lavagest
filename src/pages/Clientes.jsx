import { useMemo, useState } from 'react'
import { Plus, Users, Car, Pencil, Trash2, Phone, IdCard, History } from 'lucide-react'
import { PageHeader, Button, Card, SearchInput, Spinner, EmptyState, ConfirmDialog } from '../components/ui'
import { ClienteFormModal } from '../components/clientes/ClienteFormModal'
import { VeiculoFormModal } from '../components/clientes/VeiculoFormModal'
import { HistoricoModal } from '../components/clientes/HistoricoModal'
import { useAuth } from '../context/AuthContext'
import { PERMISSOES } from '../services/domain/permissions'
import { useLookups } from '../hooks/useLookups'
import { useToast } from '../context/ToastContext'
import { clientesRepository, veiculosRepository } from '../services'
import { maskPhone, maskCPF, formatPlate } from '../utils/format'

const initials = (nome) => nome.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()

export default function Clientes() {
  const toast = useToast()
  const { pode } = useAuth()
  const podeExcluir = pode(PERMISSOES.CLIENTES_EXCLUIR)
  const { clientes, veiculos, clienteById, veiculoById, loading } = useLookups()
  const [historico, setHistorico] = useState(null) // { tipo, item }
  const [aba, setAba] = useState('clientes')
  const [busca, setBusca] = useState('')
  const [clienteModal, setClienteModal] = useState({ open: false, cliente: null })
  const [veiculoModal, setVeiculoModal] = useState({ open: false, veiculo: null, clienteId: null })
  const [excluir, setExcluir] = useState(null) // { tipo, item }

  const veiculosPorCliente = useMemo(() => {
    const map = {}
    veiculos.forEach((v) => (map[v.cliente_id] ??= []).push(v))
    return map
  }, [veiculos])

  const q = busca.trim().toLowerCase()
  const qDigits = q.replace(/\D/g, '')
  const clientesFiltrados = clientes.filter(
    (c) =>
      !q ||
      c.nome.toLowerCase().includes(q) ||
      (qDigits && (c.telefone.includes(qDigits) || c.cpf?.includes(qDigits))) ||
      veiculosPorCliente[c.id]?.some((v) => v.placa.toLowerCase().includes(q.replace(/[^a-z0-9]/g, ''))),
  )
  const veiculosFiltrados = veiculos.filter(
    (v) =>
      !q ||
      [v.placa, v.marca, v.modelo, v.cor, clienteById[v.cliente_id]?.nome].some((t) =>
        t?.toLowerCase().includes(q.replace(/-/g, '')),
      ),
  )

  const confirmarExclusao = async () => {
    try {
      if (excluir.tipo === 'cliente') await clientesRepository.remove(excluir.item.id)
      else await veiculosRepository.remove(excluir.item.id)
      toast.success(excluir.tipo === 'cliente' ? 'Cliente excluído.' : 'Veículo excluído.')
    } catch (e) {
      toast.error(e)
    }
  }

  const novoVeiculo = (clienteId = null) => setVeiculoModal({ open: true, veiculo: null, clienteId })
  const editarVeiculo = (veiculo) => setVeiculoModal({ open: true, veiculo, clienteId: null })

  if (loading) return <Spinner />

  return (
    <>
      <PageHeader
        title="Clientes e Veículos"
        description={`${clientes.length} clientes · ${veiculos.length} veículos`}
        actions={
          <>
            <Button variant="secondary" icon={Car} onClick={() => novoVeiculo()} disabled={!clientes.length}>Novo veículo</Button>
            <Button icon={Plus} onClick={() => setClienteModal({ open: true, cliente: null })}>Novo cliente</Button>
          </>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex rounded-xl bg-white p-1 ring-1 ring-gray-200">
          {[
            ['clientes', 'Clientes', Users],
            ['veiculos', 'Veículos', Car],
          ].map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => setAba(key)}
              className={`flex items-center gap-2 rounded-lg px-4 py-1.5 text-sm font-medium transition ${aba === key ? 'bg-brand-900 text-white' : 'text-gray-600 hover:text-gray-900'}`}
            >
              <Icon className="size-4" /> {label}
            </button>
          ))}
        </div>
        <SearchInput
          value={busca}
          onChange={setBusca}
          placeholder={aba === 'clientes' ? 'Nome, telefone, CPF ou placa' : 'Placa, modelo ou proprietário'}
          className="sm:ml-auto sm:w-80"
        />
      </div>

      {aba === 'clientes' ? (
        clientesFiltrados.length === 0 ? (
          <Card>
            <EmptyState
              icon={Users}
              title={busca ? 'Nenhum cliente encontrado' : 'Nenhum cliente cadastrado'}
              action={!busca && <Button icon={Plus} onClick={() => setClienteModal({ open: true, cliente: null })}>Novo cliente</Button>}
            />
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {clientesFiltrados.map((c) => (
              <Card key={c.id} className="flex flex-col p-5">
                <div className="flex items-start gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800">
                    {initials(c.nome)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-gray-900">{c.nome}</p>
                    <p className="flex items-center gap-1.5 text-sm text-gray-500"><Phone className="size-3.5" /> {maskPhone(c.telefone)}</p>
                    {c.cpf && <p className="flex items-center gap-1.5 text-sm text-gray-500"><IdCard className="size-3.5" /> {maskCPF(c.cpf)}</p>}
                  </div>
                  <div className="flex">
                    <Button variant="ghost" size="icon" title="Histórico de lavagens" onClick={() => setHistorico({ tipo: 'cliente', item: c })}><History className="size-4" /></Button>
                    <Button variant="ghost" size="icon" title="Editar cliente" onClick={() => setClienteModal({ open: true, cliente: c })}><Pencil className="size-4" /></Button>
                    {podeExcluir && (
                      <Button variant="ghost" size="icon" title="Excluir cliente" className="hover:!bg-red-50 hover:!text-red-600" onClick={() => setExcluir({ tipo: 'cliente', item: c })}><Trash2 className="size-4" /></Button>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex-1 space-y-2">
                  {(veiculosPorCliente[c.id] ?? []).map((v) => (
                    <div key={v.id} className="flex items-center gap-2 rounded-xl bg-gray-50 py-2 pl-3 pr-1.5">
                      <Car className="size-4 shrink-0 text-gray-400" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-800">{v.marca} {v.modelo}</p>
                        <p className="text-xs text-gray-500">{v.cor}{v.ano ? ` · ${v.ano}` : ''}</p>
                      </div>
                      <span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-medium tracking-wide text-gray-700 ring-1 ring-gray-200">{formatPlate(v.placa)}</span>
                      <button onClick={() => setHistorico({ tipo: 'veiculo', item: v })} className="rounded-md p-1.5 text-gray-400 hover:bg-white hover:text-gray-700" title="Histórico do veículo">
                        <History className="size-4" />
                      </button>
                      <button onClick={() => editarVeiculo(v)} className="rounded-md p-1.5 text-gray-400 hover:bg-white hover:text-gray-700" title="Editar veículo">
                        <Pencil className="size-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <Button variant="soft" size="sm" icon={Plus} className="mt-3 self-start" onClick={() => novoVeiculo(c.id)}>Adicionar veículo</Button>
              </Card>
            ))}
          </div>
        )
      ) : veiculosFiltrados.length === 0 ? (
        <Card><EmptyState icon={Car} title={busca ? 'Nenhum veículo encontrado' : 'Nenhum veículo cadastrado'} /></Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50/70 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-3">Placa</th>
                  <th className="px-5 py-3">Veículo</th>
                  <th className="px-5 py-3">Cor</th>
                  <th className="px-5 py-3">Ano</th>
                  <th className="px-5 py-3">Proprietário</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {veiculosFiltrados.map((v) => (
                  <tr key={v.id} className="hover:bg-gray-50/50">
                    <td className="px-5 py-3 font-mono font-medium tracking-wide text-gray-800">{formatPlate(v.placa)}</td>
                    <td className="px-5 py-3 text-gray-800">{v.marca} {v.modelo}</td>
                    <td className="px-5 py-3 text-gray-600">{v.cor}</td>
                    <td className="px-5 py-3 text-gray-600">{v.ano ?? '—'}</td>
                    <td className="px-5 py-3 text-gray-600">{clienteById[v.cliente_id]?.nome ?? '—'}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      <Button variant="ghost" size="icon" title="Histórico de lavagens" onClick={() => setHistorico({ tipo: 'veiculo', item: v })}><History className="size-4" /></Button>
                      <Button variant="ghost" size="icon" title="Editar" onClick={() => editarVeiculo(v)}><Pencil className="size-4" /></Button>
                      {podeExcluir && (
                        <Button variant="ghost" size="icon" title="Excluir" className="hover:!bg-red-50 hover:!text-red-600" onClick={() => setExcluir({ tipo: 'veiculo', item: v })}><Trash2 className="size-4" /></Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ClienteFormModal open={clienteModal.open} cliente={clienteModal.cliente} onClose={() => setClienteModal({ open: false, cliente: null })} />
      <VeiculoFormModal
        open={veiculoModal.open}
        veiculo={veiculoModal.veiculo}
        clienteId={veiculoModal.clienteId}
        clientes={clientes}
        onClose={() => setVeiculoModal({ open: false, veiculo: null, clienteId: null })}
      />
      <HistoricoModal alvo={historico} onClose={() => setHistorico(null)} clienteById={clienteById} veiculoById={veiculoById} />
      <ConfirmDialog
        open={!!excluir}
        onClose={() => setExcluir(null)}
        onConfirm={confirmarExclusao}
        danger
        confirmLabel="Excluir"
        title={excluir?.tipo === 'cliente' ? 'Excluir cliente' : 'Excluir veículo'}
        message={
          excluir?.tipo === 'cliente'
            ? `Excluir "${excluir.item.nome}" e todos os seus veículos? Clientes com ordens de serviço não podem ser excluídos.`
            : `Excluir o veículo ${formatPlate(excluir?.item.placa)}? Veículos com ordens de serviço não podem ser excluídos.`
        }
      />
    </>
  )
}
