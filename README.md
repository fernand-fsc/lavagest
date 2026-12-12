# LavaGest

Sistema web (PWA) para gerenciamento de lava-jato — React + Vite + Tailwind CSS + Lucide React + vite-plugin-pwa.

## Como rodar

```bash
npm install
npm run dev       # desenvolvimento em http://localhost:5173
npm run build     # build de produção (gera service worker e manifest)
npm run preview   # serve o build (teste da instalação PWA)
```

Na primeira execução são criados dados de demonstração no LocalStorage. Para restaurá-los, use **Restaurar dados** no rodapé do menu lateral.

## Módulos

- **Dashboard** — lavagens do dia, aguardando, em lavagem, concluídas, recebido no dia (somente pagamentos confirmados), últimas OS e linha do tempo do dia.
- **Lavagens (Ordens de Serviço)** — nova OS (cliente, veículo, um ou mais serviços, total automático, observações, entrada do veículo), cadastro rápido de cliente/veículo dentro da OS, status Aguardando → Em lavagem → Concluída → Entregue (ou Cancelada), entrega com forma de pagamento, filtros e busca.
- **Clientes e Veículos** — clientes (nome, telefone, CPF opcional) e veículos (placa, marca, modelo, cor, ano opcional, cliente vinculado), com **histórico de lavagens** por cliente e por veículo.
- **Serviços e Preços** — nome, descrição, preço e ativo/inativo (inativos não aparecem em novas OS).
- **Financeiro** — recebido no dia e no mês, pendentes de confirmação, histórico de pagamentos vinculado à OS, filtros por período/status/forma e total por forma de pagamento. Só pagamentos **confirmados** contam como faturamento; pendentes podem ser confirmados depois.

## Perfis e permissões

| Área | Administrador | Funcionário |
|---|---|---|
| Dashboard (sem valores financeiros p/ funcionário) | ✔ | ✔ |
| Lavagens (criar, editar, mudar status, entregar) | ✔ | ✔ |
| Cancelar OS | ✔ | — |
| Clientes e veículos (cadastrar/editar) | ✔ | ✔ |
| Excluir clientes/veículos | ✔ | — |
| Serviços e Preços, Financeiro | ✔ | — |

A matriz fica em `src/services/domain/permissions.js`. No modo demonstração, use **Entrar como Funcionário/Administrador** no rodapé do menu. A autenticação real será feita com Supabase Auth em `src/context/AuthContext.jsx` (as telas usam apenas `useAuth().pode(...)`).

## Estrutura

```
src/
├── assets/              # logo
├── components/          # ui/ (Button, Card, Modal...), ordens/, clientes/, RequirePermission, OfflineBanner
├── context/             # AuthContext (perfil/permissões), ToastContext
├── hooks/               # useQuery, useLookups, useOnlineStatus, useInstallPrompt
├── layouts/             # AppLayout, Sidebar (fixo no desktop, recolhível no mobile)
├── pages/               # Dashboard, Ordens, Clientes, Servicos, Financeiro
├── services/
│   ├── domain/          # regras de negócio puras: ordemServico, pagamentos, permissions, validators
│   ├── adapters/        # localStorageAdapter (atual) e supabaseAdapter (futuro, mesma interface)
│   ├── repositories/    # clientes, veículos, serviços, ordens, pagamentos — usam apenas `db`
│   ├── db.js            # escolhe o adaptador + notificação de mudanças
│   └── seed.js          # dados de demonstração
└── utils/               # formatação e máscaras
```

As telas **nunca** acessam o armazenamento diretamente: chamam os repositórios, que validam com `services/domain/` e gravam via `db`. A API dos adaptadores é assíncrona (Promises), igual à do Supabase.

### Migrando para o Supabase

1. `npm i @supabase/supabase-js`
2. Executar `supabase/schema.sql` no SQL Editor do Supabase (inclui `pagamentos` e `perfis`).
3. Copiar `.env.example` para `.env` e preencher `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` e `VITE_DATA_SOURCE=supabase`.
4. Descomentar a implementação em `src/services/adapters/supabaseAdapter.js`.
5. Deixar o banco gerar o número da OS (ver comentário no fim do `schema.sql`).

## PWA

- Manifest (nome e nome curto "LavaGest", ícones 192/512 + maskable, tema verde escuro, `standalone`) e service worker gerados pelo `vite-plugin-pwa`, com atualização automática.
- Arquivos estáticos em pré-cache (o app abre sem internet) e cache-first para imagens/fontes.
- Botão **Instalar aplicativo** no menu quando o navegador permite; no iPhone use "Adicionar à Tela de Início".
- Sem conexão, um aviso orienta o usuário. Não há sincronização offline de operações.

Teste com `npm run build && npm run preview` (o service worker não roda no `npm run dev`).

## Deploy na Netlify

O arquivo `netlify.toml` já tem tudo configurado (build, rotas e cache do service worker).

1. Em app.netlify.com: **Add new site → Import an existing project → GitHub** e escolha `fernand-fsc/lavagest`.
2. Mantenha as configurações detectadas (build `npm run build`, pasta `dist`) e clique em **Deploy**.
3. Cada novo push na `main` publica automaticamente.

## Deploy no GitHub Pages

O workflow `.github/workflows/deploy-pages.yml` publica automaticamente a cada push na `main`, em
`https://fernand-fsc.github.io/lavagest/`.

Configuração única no GitHub:
1. O repositório precisa ser **público** (plano gratuito): **Settings → General → Danger Zone → Change visibility**.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Em **Actions**, rode novamente o workflow "Deploy GitHub Pages" (ou faça um novo push).
