import { useEffect, useState } from 'react'
import { Modal, Button } from '../ui'
import { FORMAS_PAGAMENTO } from '../../services/domain/pagamentos'
import { formatCurrency } from '../../utils/format'
import { ordensRepository } from '../../services'
import { useToast } from '../../context/ToastContext'

/** Registra a entrega do veículo e o pagamento da OS. */
export function EntregaModal({ ordem, onClose }) {
  const toast = useToast()
  const [forma, setForma] = useState('pix')
  const [confirmado, setConfirmado] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (ordem) {
      setForma('pix')
      setConfirmado(true)
    }
  }, [ordem])

  const confirmar = async () => {
    setSaving(true)
    try {
      await ordensRepository.entregar(ordem.id, { forma_pagamento: forma, confirmado })
      toast.success(
        confirmado
          ? `OS #${ordem.numero} entregue. Pagamento confirmado.`
          : `OS #${ordem.numero} entregue. Pagamento pendente de confirmação no Financeiro.`,
      )
      onClose()
    } catch (e) {
      toast.error(e)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={!!ordem}
      onClose={onClose}
      size="sm"
      title="Registrar entrega"
      subtitle={ordem && `OS #${ordem.numero}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button loading={saving} onClick={confirmar}>Confirmar entrega</Button>
        </>
      }
    >
      {ordem && (
        <div className="space-y-5">
          <div className="rounded-xl bg-brand-50 p-4 text-center">
            <p className="text-sm text-brand-700">Valor a receber</p>
            <p className="text-3xl font-semibold text-brand-900">{formatCurrency(ordem.valor_total)}</p>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-gray-700">Forma de pagamento</p>
            <div className="grid grid-cols-2 gap-2">
              {FORMAS_PAGAMENTO.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setForma(f.value)}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                    forma === f.value ? 'border-brand-500 bg-brand-50 text-brand-800 ring-1 ring-brand-500' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-3">
            <input
              type="checkbox"
              checked={confirmado}
              onChange={(e) => setConfirmado(e.target.checked)}
              className="mt-0.5 size-4 accent-brand-600"
            />
            <span>
              <span className="block text-sm font-medium text-gray-800">Pagamento recebido e confirmado</span>
              <span className="block text-xs text-gray-500">
                Desmarque se o valor ainda não foi confirmado (ex.: Pix não compensado). Ele ficará pendente no Financeiro e não entra no faturamento.
              </span>
            </span>
          </label>
        </div>
      )}
    </Modal>
  )
}
