import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from './layouts/AppLayout'
import { ToastProvider } from './context/ToastContext'
import { AuthProvider } from './context/AuthContext'
import { RequirePermission } from './components/RequirePermission'
import { PERMISSOES } from './services/domain/permissions'
import Dashboard from './pages/Dashboard'
import Ordens from './pages/Ordens'
import Clientes from './pages/Clientes'
import Servicos from './pages/Servicos'
import Financeiro from './pages/Financeiro'

const guard = (permissao, element) => <RequirePermission permissao={permissao}>{element}</RequirePermission>

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={guard(PERMISSOES.DASHBOARD_VER, <Dashboard />)} />
              <Route path="ordens" element={guard(PERMISSOES.ORDENS_GERENCIAR, <Ordens />)} />
              <Route path="clientes" element={guard(PERMISSOES.CLIENTES_GERENCIAR, <Clientes />)} />
              <Route path="servicos" element={guard(PERMISSOES.SERVICOS_GERENCIAR, <Servicos />)} />
              <Route path="financeiro" element={guard(PERMISSOES.FINANCEIRO_VER, <Financeiro />)} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  )
}
