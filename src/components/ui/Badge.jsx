import { STATUS_INFO } from '../../services/domain/ordemServico'

const TONES = {
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  blue: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  green: 'bg-brand-50 text-brand-700 ring-brand-600/20',
  slate: 'bg-gray-100 text-gray-600 ring-gray-500/20',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
}

const DOTS = { amber: 'bg-amber-500', blue: 'bg-sky-500', green: 'bg-brand-500', slate: 'bg-gray-400', red: 'bg-red-500' }

export function Badge({ tone = 'slate', dot, children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[tone]}`}>
      {dot && <span className={`size-1.5 rounded-full ${DOTS[tone]}`} />}
      {children}
    </span>
  )
}

export function StatusBadge({ status }) {
  const info = STATUS_INFO[status] ?? { label: status, tone: 'slate' }
  return <Badge tone={info.tone} dot>{info.label}</Badge>
}
