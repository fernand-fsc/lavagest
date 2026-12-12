import { forwardRef } from 'react'
import { ChevronDown } from 'lucide-react'

const base =
  'w-full rounded-xl border bg-white px-3.5 text-sm text-gray-800 placeholder:text-gray-400 transition focus:outline-none focus:ring-4'
const state = (error) =>
  error
    ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
    : 'border-gray-200 focus:border-brand-500 focus:ring-brand-100'

export function Field({ label, error, hint, optional, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      {label && (
        <span className="mb-1.5 block text-sm font-medium text-gray-700">
          {label} {optional && <span className="font-normal text-gray-400">(opcional)</span>}
        </span>
      )}
      {children}
      {error ? (
        <span className="mt-1 block text-xs text-red-600">{error}</span>
      ) : (
        hint && <span className="mt-1 block text-xs text-gray-500">{hint}</span>
      )}
    </label>
  )
}

export const Input = forwardRef(function Input({ error, className = '', ...props }, ref) {
  return <input ref={ref} className={`${base} h-10 ${state(error)} ${className}`} {...props} />
})

export function Textarea({ error, className = '', ...props }) {
  return <textarea rows={3} className={`${base} py-2.5 resize-none ${state(error)} ${className}`} {...props} />
}

export function Select({ error, className = '', children, ...props }) {
  return (
    <div className="relative">
      <select className={`${base} h-10 appearance-none pr-9 ${state(error)} ${className}`} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
    </div>
  )
}
