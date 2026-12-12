import { useEffect, useState } from 'react'
import { Modal, Button, Field, Input } from '../ui'
import { clientesRepository } from '../../services'
import { maskCPF, maskPhone } from '../../utils/format'
import { useToast } from '../../context/ToastContext'

export function ClienteFormModal({ open, onClose, cliente, onSaved }) {
  const toast = useToast()
  const [form, setForm] = useState({ nome: '', telefone: '', cpf: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setErrors({})
    setForm(
      cliente
        ? { nome: cliente.nome, telefone: maskPhone(cliente.telefone), cpf: cliente.cpf ? maskCPF(cliente.cpf) : '' }
        : { nome: '', telefone: '', cpf: '' },
    )
  }, [open, cliente])

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const saved = cliente ? await clientesRepository.update(cliente.id, form) : await clientesRepository.create(form)
      toast.success(cliente ? 'Cliente atualizado.' : 'Cliente cadastrado.')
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
      size="sm"
      title={cliente ? 'Editar cliente' : 'Novo cliente'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form="cliente-form" loading={saving}>Salvar</Button>
        </>
      }
    >
      <form id="cliente-form" onSubmit={submit} className="space-y-4">
        <Field label="Nome" error={errors.nome}>
          <Input autoFocus value={form.nome} error={errors.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Nome completo" />
        </Field>
        <Field label="Telefone" error={errors.telefone}>
          <Input inputMode="tel" value={form.telefone} error={errors.telefone} onChange={(e) => setForm({ ...form, telefone: maskPhone(e.target.value) })} placeholder="(00) 00000-0000" />
        </Field>
        <Field label="CPF" optional error={errors.cpf}>
          <Input inputMode="numeric" value={form.cpf} error={errors.cpf} onChange={(e) => setForm({ ...form, cpf: maskCPF(e.target.value) })} placeholder="000.000.000-00" />
        </Field>
      </form>
    </Modal>
  )
}
