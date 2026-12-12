import { LayoutDashboard, ClipboardList, Users, Sparkles, Wallet } from 'lucide-react'
import { PERMISSOES } from '../services/domain/permissions'

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true, permissao: PERMISSOES.DASHBOARD_VER },
  { to: '/ordens', label: 'Lavagens', icon: ClipboardList, permissao: PERMISSOES.ORDENS_GERENCIAR },
  { to: '/clientes', label: 'Clientes e Veículos', icon: Users, permissao: PERMISSOES.CLIENTES_GERENCIAR },
  { to: '/servicos', label: 'Serviços e Preços', icon: Sparkles, permissao: PERMISSOES.SERVICOS_GERENCIAR },
  { to: '/financeiro', label: 'Financeiro', icon: Wallet, permissao: PERMISSOES.FINANCEIRO_VER },
]
