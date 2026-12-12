import { ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Card, EmptyState, Button } from './ui'

/** Protege uma rota: mostra aviso de acesso restrito se o perfil não tiver a permissão. */
export function RequirePermission({ permissao, children }) {
  const { pode, perfilLabel } = useAuth()
  if (pode(permissao)) return children
  return (
    <Card>
      <EmptyState
        icon={ShieldAlert}
        title="Acesso restrito"
        description={`O perfil ${perfilLabel} não tem acesso a esta área. Fale com o administrador.`}
        action={<Link to="/ordens"><Button variant="secondary">Ir para Lavagens</Button></Link>}
      />
    </Card>
  )
}
