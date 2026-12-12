export const formatCurrency = (value) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value) || 0)

export const formatDateTime = (iso) =>
  iso
    ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso))
    : '—'

export const formatTime = (iso) =>
  iso ? new Intl.DateTimeFormat('pt-BR', { timeStyle: 'short' }).format(new Date(iso)) : '—'

export const formatDateLong = (date = new Date()) =>
  new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(date)

export const isToday = (iso) => {
  if (!iso) return false
  const d = new Date(iso)
  const n = new Date()
  return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate()
}

export const onlyDigits = (v = '') => v.replace(/\D/g, '')

export const maskPhone = (v = '') => {
  const d = onlyDigits(v).slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export const maskCPF = (v = '') => {
  const d = onlyDigits(v).slice(0, 11)
  return d
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

/** Placa nos padrões antigo (ABC-1234) e Mercosul (ABC1D23). */
export const maskPlate = (v = '') => {
  const s = v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7)
  return s
}

export const formatPlate = (v = '') => {
  const s = maskPlate(v)
  return /^[A-Z]{3}\d{4}$/.test(s) ? `${s.slice(0, 3)}-${s.slice(3)}` : s
}
