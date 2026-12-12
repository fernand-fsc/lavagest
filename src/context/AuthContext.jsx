import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { PERFIS, PERFIL_LABEL, temPermissao } from '../services/domain/permissions'

/**
 * Contexto de autenticação.
 *
 * Nesta etapa há um usuário de demonstração cujo perfil pode ser alternado
 * (Administrador / Funcionário) para testar as permissões.
 *
 * Integração futura com Supabase Auth:
 *   - substituir `usuario` pelo retorno de supabase.auth.getSession()/onAuthStateChange
 *   - ler o perfil da tabela `perfis` (ou app_metadata.perfil)
 *   - implementar login/logout com supabase.auth.signInWithPassword / signOut
 * As telas usam apenas `useAuth().pode(permissao)`, então não precisam mudar.
 */

const STORAGE_KEY = 'lavagest-demo:perfil'

const USUARIOS_DEMO = {
  [PERFIS.ADMIN]: { id: 'demo-admin', nome: 'Marcos Oliveira', perfil: PERFIS.ADMIN },
  [PERFIS.FUNCIONARIO]: { id: 'demo-func', nome: 'Lucas Pereira', perfil: PERFIS.FUNCIONARIO },
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [perfil, setPerfil] = useState(() => localStorage.getItem(STORAGE_KEY) || PERFIS.ADMIN)

  const trocarPerfil = useCallback((novo) => {
    localStorage.setItem(STORAGE_KEY, novo)
    setPerfil(novo)
  }, [])

  const value = useMemo(() => {
    const usuario = USUARIOS_DEMO[perfil] ?? USUARIOS_DEMO[PERFIS.ADMIN]
    return {
      usuario,
      perfilLabel: PERFIL_LABEL[usuario.perfil],
      pode: (permissao) => temPermissao(usuario.perfil, permissao),
      trocarPerfil,
    }
  }, [perfil, trocarPerfil])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
