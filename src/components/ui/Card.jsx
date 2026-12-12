export function Card({ className = '', children, ...props }) {
  return (
    <div className={`rounded-2xl bg-white shadow-sm ring-1 ring-black/[0.04] ${className}`} {...props}>
      {children}
    </div>
  )
}

export function CardHeader({ title, subtitle, action, icon: Icon }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-gray-100 px-5 py-4">
      <div className="flex items-center gap-3 min-w-0">
        {Icon && <Icon className="size-5 text-brand-600 shrink-0" />}
        <div className="min-w-0">
          <h2 className="font-semibold text-gray-900 truncate">{title}</h2>
          {subtitle && <p className="text-sm text-gray-500 truncate">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}
