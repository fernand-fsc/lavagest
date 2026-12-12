/**
 * Perfis e permissões.
 * Quando o Supabase Auth for integrado, o perfil virá da tabela `perfis`
 * (ou de app_metadata); esta matriz continua sendo a fonte das permissões no frontend.
 */

export const PERFIS = {
  ADMIN: 'admin',
  FUNCIONARIO: 'funcionario',
}

export const PERFIL_LABEL = {
  admin: 'Administrador',
  funcionario: 'Funcionário',
}

export const PERMISSOES = {
  DASHBOARD_VER: 'dashboard:ver',
  FATURAMENTO_VER: 'faturamento:ver', // valores recebidos no dashboard
  ORDENS_GERENCIAR: 'ordens:gerenciar',
  ORDENS_CANCELAR: 'ordens:cancelar',
  CLIENTES_GERENCIAR: 'clientes:gerenciar',
  CLIENTES_EXCLUIR: 'clientes:excluir',
  SERVICOS_GERENCIAR: 'servicos:gerenciar',
  FINANCEIRO_VER: 'financeiro:ver',
}

const P = PERMISSOES

export const PERMISSOES_POR_PERFIL = {
  [PERFIS.ADMIN]: Object.values(P),
  [PERFIS.FUNCIONARIO]: [
    P.DASHBOARD_VER,
    P.ORDENS_GERENCIAR,
    P.CLIENTES_GERENCIAR,
  ],
}

export const temPermissao = (perfil, permissao) => PERMISSOES_POR_PERFIL[perfil]?.includes(permissao) ?? false
