import { useEffect, useState } from 'react'
import { Plus, Sparkles, Pencil } from 'lucide-react'
import { PageHeader, Button, Card, Spinner, EmptyState, Modal, Field, Input, Textarea, Badge } from '../components/ui'
import { useQuery } from '../hooks/useQuery'
import { useToast } from '../context/ToastContext'
import { servicosRepository } from '../services'
import { formatCurrency } from '../utils/format'

function ServicoFormModal({ open, servico, onClose }) {
  const toast = useToast()
  const [form, setForm] = useState({})
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setErrors({})
    setForm(servico ? { ...servico, descricao: servico.descricao ?? '' } : { nome: '', descricao: '', preco: '' })
  }, [open, servico])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (servico) await servicosRepository.update(servico.id, form)
      else await servicosRepository.create(form)
      toast.success(servico ? 'Serviço atualizado.' : 'Serviço cadastrado.')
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
      title={servico ? 'Editar serviço' : 'Novo serviço'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form="servico-form" loading={saving}>Salvar</Button>
        </>
      }
    >
      <form id="servico-form" onSubmit={submit} className="space-y-4">
        <Field label="Nome" error={errors.nome}>
          <Input autoFocus value={form.nome ?? ''} error={errors.nome} onChange={set('nome')} placeholder="Ex.: Lavagem completa" />
        </Field>
        <Field label="Preço (R$)" error={errors.preco}>
          <Input type="number" min="0" step="0.01" inputMode="decimal" value={form.preco ?? ''} error={errors.preco} onChange={set('preco')} placeholder="0,00" />
        </Field>
        <Field label="Descrição" optional>
          <Textarea value={form.descricao ?? ''} onChange={set('descricao')} />
        </Field>
        {servico && (
          <p className="text-xs text-gray-500">Alterar o preço não modifica ordens de serviço já registradas.</p>
        )}
      </form>
    </Modal>
  )
}

export default function Servicos() {
  const toast = useToast()
  const { data: servicos, loading } = useQuery(() => servicosRepository.list())
  const [modal, setModal] = useState({ open: false, servico: null })

  const toggle = async (s) => {
    try {
      await servicosRepository.toggleAtivo(s)
      toast.success(s.ativo ? `"${s.nome}" desativado.` : `"${s.nome}" ativado.`)
    } catch (e) {
      toast.error(e)
    }
  }

  if (loading) return <Spinner />

  return (
    <>
      <PageHeader
        title="Serviços e Preços"
        description="Serviços inativos não aparecem para novas ordens de serviço"
        actions={<Button icon={Plus} onClick={() => setModal({ open: true, servico: null })}>Novo serviço</Button>}
      />
      {servicos.length === 0 ? (
        <Card><EmptyState icon={Sparkles} title="Nenhum serviço cadastrado" /></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {servicos.map((s) => (
            <Card key={s.id} className={`flex flex-col p-5 ${s.ativo ? '' : 'opacity-60'}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="rounded-xl bg-brand-50 p-2.5"><Sparkles className="size-5 text-brand-600" /></div>
                {!s.ativo && <Badge>Inativo</Badge>}
              </div>
              <p className="mt-4 font-semibold text-gray-900">{s.nome}</p>
              <p className="mt-0.5 flex-1 text-sm text-gray-500">{s.descricao || ' '}</p>
              <div className="mt-4 flex items-center justify-between">
                <p className="text-xl font-semibold text-brand-800">{formatCurrency(s.preco)}</p>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" title="Editar" onClick={() => setModal({ open: true, servico: s })}><Pencil className="size-4" /></Button>
                  <button
                    role="switch"
                    aria-checked={s.ativo}
                    title={s.ativo ? 'Desativar' : 'Ativar'}
                    onClick={() => toggle(s)}
                    className={`relative h-6 w-11 rounded-full transition ${s.ativo ? 'bg-brand-500' : 'bg-gray-300'}`}
                  >
                    <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${s.ativo ? 'left-[22px]' : 'left-0.5'}`} />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      <ServicoFormModal open={modal.open} servico={modal.servico} onClose={() => setModal({ open: false, servico: null })} />
    </>
  )
}
