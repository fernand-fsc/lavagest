import { useEffect, useMemo, useState } from 'react'
import { Check, Plus } from 'lucide-react'
import { Modal, Button, Field, Select, Textarea, Input } from '../ui'
import { ordensRepository } from '../../services'
import { calcularTotal, servicosParaItens } from '../../services/domain/ordemServico'
import { formatCurrency, formatPlate } from '../../utils/format'
import { useToast } from '../../context/ToastContext'
import { ClienteFormModal } from '../clientes/ClienteFormModal'
import { VeiculoFormModal } from '../clientes/VeiculoFormModal'

const toLocalInput = (iso) => {
  const d = iso ? new Date(iso) : new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

/**
 * Criação/edição de Ordem de Serviço.
 * Props: ordem (para edição), lookups (clientes, veiculos, servicos)
 */
export function OrdemFormModal({ open, onClose, ordem, lookups }) {
  const toast = useToast()
  const { clientes, veiculos, servicos } = lookups
  const [form, setForm] = useState({})
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [quickAdd, setQuickAdd] = useState(null) // 'cliente' | 'veiculo'

  useEffect(() => {
    if (!open) return
    setErrors({})
    setForm(
      ordem
        ? {
            cliente_id: ordem.cliente_id,
            veiculo_id: ordem.veiculo_id,
            servicoIds: ordem.itens.map((i) => i.servico_id),
            itensOriginais: ordem.itens,
            observacoes: ordem.observacoes ?? '',
            entrada_em: toLocalInput(ordem.entrada_em),
          }
        : { cliente_id: '', veiculo_id: '', servicoIds: [], observacoes: '', entrada_em: toLocalInput() },
    )
  }, [open, ordem])

  const veiculosCliente = useMemo(() => veiculos.filter((v) => v.cliente_id === form.cliente_id), [veiculos, form.cliente_id])

  // Se o cliente tem um só veículo, seleciona automaticamente
  useEffect(() => {
    if (form.cliente_id && !form.veiculo_id && veiculosCliente.length === 1) {
      setForm((f) => ({ ...f, veiculo_id: veiculosCliente[0].id }))
    }
  }, [form.cliente_id, form.veiculo_id, veiculosCliente])

  // Serviços ativos + os inativos que já estejam na OS em edição
  const servicosDisponiveis = servicos.filter((s) => s.ativo || form.servicoIds?.includes(s.id))

  const itens = useMemo(() => {
    const originais = Object.fromEntries((form.itensOriginais ?? []).map((i) => [i.servico_id, i]))
    return (form.servicoIds ?? []).map((id) => {
      // Mantém o preço original do item ao editar
      if (originais[id]) return originais[id]
      return servicosParaItens(servicos.filter((s) => s.id === id))[0]
    }).filter(Boolean)
  }, [form.servicoIds, form.itensOriginais, servicos])

  const total = calcularTotal(itens)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const toggleServico = (id) =>
    setForm((f) => ({
      ...f,
      servicoIds: f.servicoIds.includes(id) ? f.servicoIds.filter((x) => x !== id) : [...f.servicoIds, id],
    }))

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        cliente_id: form.cliente_id,
        veiculo_id: form.veiculo_id,
        itens,
        observacoes: form.observacoes,
        entrada_em: new Date(form.entrada_em).toISOString(),
      }
      if (ordem) {
        await ordensRepository.update(ordem.id, payload)
        toast.success(`OS #${ordem.numero} atualizada.`)
      } else {
        const nova = await ordensRepository.create(payload)
        toast.success(`OS #${nova.numero} criada. Veículo registrado na fila.`)
      }
      onClose()
    } catch (err) {
      setErrors(err.errors ?? {})
      if (!err.errors) toast.error(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={ordem ? `Editar OS #${ordem.numero}` : 'Nova ordem de serviço'}
      subtitle={ordem ? null : 'Registre a entrada do veículo'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form="ordem-form" loading={saving}>
            {ordem ? 'Salvar alterações' : `Registrar entrada · ${formatCurrency(total)}`}
          </Button>
        </>
      }
    >
      <form id="ordem-form" onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Cliente" error={errors.cliente_id}>
            <div className="flex gap-2">
              <Select
                value={form.cliente_id ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, cliente_id: e.target.value, veiculo_id: '' }))}
                error={errors.cliente_id}
                className="flex-1"
              >
                <option value="">Selecione...</option>
                {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </Select>
              <Button type="button" variant="secondary" size="icon" onClick={() => setQuickAdd('cliente')} title="Novo cliente">
                <Plus className="size-4" />
              </Button>
            </div>
          </Field>
          <Field label="Veículo" error={errors.veiculo_id}>
            <div className="flex gap-2">
              <Select value={form.veiculo_id ?? ''} onChange={set('veiculo_id')} error={errors.veiculo_id} disabled={!form.cliente_id}>
                <option value="">{form.cliente_id ? (veiculosCliente.length ? 'Selecione...' : 'Nenhum veículo cadastrado') : 'Selecione o cliente'}</option>
                {veiculosCliente.map((v) => (
                  <option key={v.id} value={v.id}>{formatPlate(v.placa)} — {v.marca} {v.modelo} ({v.cor})</option>
                ))}
              </Select>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                disabled={!form.cliente_id}
                onClick={() => setQuickAdd('veiculo')}
                title="Novo veículo"
              >
                <Plus className="size-4" />
              </Button>
            </div>
          </Field>
        </div>

        <Field label="Serviços" error={errors.itens}>
          <div className="grid gap-2 sm:grid-cols-2">
            {servicosDisponiveis.map((s) => {
              const checked = form.servicoIds?.includes(s.id)
              return (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => toggleServico(s.id)}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                    checked ? 'border-brand-500 bg-brand-50/60 ring-1 ring-brand-500' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className={`flex size-5 shrink-0 items-center justify-center rounded-md border ${checked ? 'border-brand-600 bg-brand-600 text-white' : 'border-gray-300'}`}>
                    {checked && <Check className="size-3.5" strokeWidth={3} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-gray-800">{s.nome}</span>
                    {s.descricao && <span className="block truncate text-xs text-gray-500">{s.descricao}</span>}
                  </span>
                  <span className="text-sm font-semibold text-gray-700">{formatCurrency(s.preco)}</span>
                </button>
              )
            })}
          </div>
        </Field>

        <Field label="Entrada do veículo" className="sm:max-w-xs">
          <Input type="datetime-local" value={form.entrada_em ?? ''} onChange={set('entrada_em')} />
        </Field>

        <Field label="Observações" optional>
          <Textarea value={form.observacoes ?? ''} onChange={set('observacoes')} placeholder="Ex.: avarias, objetos no veículo, preferências do cliente..." />
        </Field>

        <div className="flex items-center justify-between rounded-xl bg-gray-50 p-4">
          <span className="text-sm text-gray-600">
            Total ({itens.length} {itens.length === 1 ? 'serviço' : 'serviços'})
          </span>
          <span className="text-lg font-semibold text-brand-700">{formatCurrency(total)}</span>
        </div>
      </form>

      {/* Cadastro rápido sem sair da OS: o item criado já fica selecionado */}
      <ClienteFormModal
        open={quickAdd === 'cliente'}
        onClose={() => setQuickAdd(null)}
        onSaved={(c) => setForm((f) => ({ ...f, cliente_id: c.id, veiculo_id: '' }))}
      />
      <VeiculoFormModal
        open={quickAdd === 'veiculo'}
        onClose={() => setQuickAdd(null)}
        clienteId={form.cliente_id}
        clientes={clientes}
        onSaved={(v) => setForm((f) => ({ ...f, cliente_id: v.cliente_id, veiculo_id: v.id }))}
      />
    </Modal>
  )
}
