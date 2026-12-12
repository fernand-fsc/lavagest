import { useEffect, useState } from 'react'
import { Modal, Button, Field, Input, Select } from '../ui'
import { veiculosRepository } from '../../services'
import { maskPlate } from '../../utils/format'
import { useToast } from '../../context/ToastContext'

const EMPTY = { cliente_id: '', placa: '', marca: '', modelo: '', cor: '', ano: '' }

export function VeiculoFormModal({ open, onClose, veiculo, clienteId, clientes, onSaved }) {
  const toast = useToast()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setErrors({})
    setForm(veiculo ? { ...EMPTY, ...veiculo, ano: veiculo.ano ?? '' } : { ...EMPTY, cliente_id: clienteId ?? '' })
  }, [open, veiculo, clienteId])

  const set = (key, fn = (v) => v) => (e) => setForm((f) => ({ ...f, [key]: fn(e.target.value) }))

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const saved = veiculo ? await veiculosRepository.update(veiculo.id, form) : await veiculosRepository.create(form)
      toast.success(veiculo ? 'Veículo atualizado.' : 'Veículo cadastrado.')
      onSaved?.(saved)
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
      title={veiculo ? 'Editar veículo' : 'Novo veículo'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form="veiculo-form" loading={saving}>Salvar</Button>
        </>
      }
    >
      <form id="veiculo-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Proprietário" error={errors.cliente_id} className="sm:col-span-2">
          <Select value={form.cliente_id} onChange={set('cliente_id')} error={errors.cliente_id}>
            <option value="">Selecione o cliente...</option>
            {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </Select>
        </Field>
        <Field label="Placa" error={errors.placa}>
          <Input value={form.placa} error={errors.placa} onChange={set('placa', maskPlate)} placeholder="ABC1D23" className="font-mono uppercase tracking-wider" />
        </Field>
        <Field label="Cor" error={errors.cor}>
          <Input value={form.cor} error={errors.cor} onChange={set('cor')} placeholder="Ex.: Prata" />
        </Field>
        <Field label="Marca" error={errors.marca}>
          <Input value={form.marca} error={errors.marca} onChange={set('marca')} placeholder="Ex.: Volkswagen" />
        </Field>
        <Field label="Modelo" error={errors.modelo}>
          <Input value={form.modelo} error={errors.modelo} onChange={set('modelo')} placeholder="Ex.: Gol" />
        </Field>
        <Field label="Ano" optional error={errors.ano}>
          <Input type="number" inputMode="numeric" value={form.ano} error={errors.ano} onChange={set('ano')} placeholder="Ex.: 2022" />
        </Field>
      </form>
    </Modal>
  )
}
