import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { X, RotateCcw, Download, Repeat } from 'lucide-react'
import { NAV_ITEMS } from './navigation'
import { Logo } from './Logo'
import { ConfirmDialog } from '../components/ui'
import { isDemoMode, seedDemoData } from '../services'
import { useAuth } from '../context/AuthContext'
import { useInstallPrompt } from '../hooks/useInstallPrompt'
import { PERFIS, PERFIL_LABEL } from '../services/domain/permissions'

const initials = (nome) => nome.split(' ').slice(0, 2).map((p) => p[0]).join('')

export function Sidebar({ open, onClose }) {
  const { usuario, perfilLabel, pode, trocarPerfil } = useAuth()
  const { podeInstalar, instalar } = useInstallPrompt()
  const [confirmReset, setConfirmReset] = useState(false)

  const outroPerfil = usuario.perfil === PERFIS.ADMIN ? PERFIS.FUNCIONARIO : PERFIS.ADMIN

  return (
    <>
      {/* Overlay (mobile/tablet) */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-gray-950/40 transition-opacity lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-68 flex-col bg-brand-950 transition-transform duration-200 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <Logo light />
          <button onClick={onClose} className="rounded-lg p-1.5 text-brand-200 hover:bg-white/10 lg:hidden" aria-label="Fechar menu">
            <X className="size-5" />
          </button>
        </div>

        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3">
          {NAV_ITEMS.filter((i) => pode(i.permissao)).map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-100/80 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="size-[18px]" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-2 p-3">
          {podeInstalar && (
            <button
              onClick={instalar}
              className="flex w-full items-center gap-2 rounded-xl bg-brand-500/15 px-3 py-2.5 text-sm font-medium text-brand-200 ring-1 ring-brand-400/30 hover:bg-brand-500/25"
            >
              <Download className="size-4" /> Instalar aplicativo
            </button>
          )}

          <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-semibold text-white">
                {initials(usuario.nome)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">{usuario.nome}</p>
                <p className="text-xs text-brand-200/70">{perfilLabel}</p>
              </div>
            </div>
            {isDemoMode && (
              <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-brand-200/50">Modo demonstração</p>
                <button onClick={() => trocarPerfil(outroPerfil)} className="flex items-center gap-1.5 text-xs font-medium text-brand-300 hover:text-white">
                  <Repeat className="size-3.5" /> Entrar como {PERFIL_LABEL[outroPerfil]}
                </button>
                <button onClick={() => setConfirmReset(true)} className="flex items-center gap-1.5 text-xs font-medium text-brand-300 hover:text-white">
                  <RotateCcw className="size-3.5" /> Restaurar dados de exemplo
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          seedDemoData({ force: true })
          location.reload()
        }}
        danger
        title="Restaurar dados de exemplo"
        message="Todos os dados salvos neste navegador serão apagados e substituídos pelos dados de demonstração."
        confirmLabel="Restaurar"
      />
    </>
  )
}
