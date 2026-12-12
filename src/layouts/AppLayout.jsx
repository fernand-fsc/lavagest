import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { Logo } from './Logo'
import { NAV_ITEMS } from './navigation'
import { OfflineBanner } from '../components/OfflineBanner'

export function AppLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const current = NAV_ITEMS.find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to)))

  return (
    <div className="min-h-dvh">
      <Sidebar open={open} onClose={() => setOpen(false)} />

      <div className="lg:pl-68">
        {/* Barra superior (mobile/tablet) */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-gray-200/70 bg-white/85 px-4 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} className="-ml-1 rounded-lg p-2 text-gray-600 hover:bg-gray-100" aria-label="Abrir menu">
            <Menu className="size-5" />
          </button>
          <Logo />
          {current && <span className="ml-auto truncate text-sm text-gray-500">{current.label}</span>}
        </header>

        <OfflineBanner />

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
