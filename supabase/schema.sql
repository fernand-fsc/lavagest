-- LavaGest — esquema inicial para o Supabase (PostgreSQL)
-- Os nomes de tabelas/colunas são os mesmos usados no frontend (src/services/db.js).

create extension if not exists "pgcrypto";

create table if not exists clientes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  telefone text not null,
  cpf text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists veiculos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references clientes(id) on delete cascade,
  placa text not null unique,
  marca text not null,
  modelo text not null,
  cor text not null,
  ano int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists servicos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  descricao text,
  preco numeric(10,2) not null check (preco > 0),
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create type status_os as enum ('aguardando', 'em_lavagem', 'concluida', 'entregue', 'cancelada');

create table if not exists ordens_servico (
  id uuid primary key default gen_random_uuid(),
  numero serial unique,
  cliente_id uuid not null references clientes(id),
  veiculo_id uuid not null references veiculos(id),
  -- itens: [{ servico_id, nome, preco }] — preço "congelado" no momento da OS
  itens jsonb not null default '[]',
  valor_total numeric(10,2) not null default 0,
  observacoes text,
  status status_os not null default 'aguardando',
  entrada_em timestamptz not null default now(),
  inicio_lavagem_em timestamptz,
  concluida_em timestamptz,
  entregue_em timestamptz,
  cancelada_em timestamptz,
  motivo_cancelamento text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create type status_pagamento as enum ('pendente', 'confirmado');
create type forma_pagamento as enum ('dinheiro', 'pix', 'debito', 'credito');

-- Faturamento = soma dos pagamentos com status 'confirmado'
create table if not exists pagamentos (
  id uuid primary key default gen_random_uuid(),
  ordem_id uuid not null unique references ordens_servico(id),
  valor numeric(10,2) not null check (valor >= 0),
  forma_pagamento forma_pagamento not null,
  status status_pagamento not null default 'pendente',
  confirmado_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Perfis de acesso (vinculados ao Supabase Auth)
create type perfil_usuario as enum ('admin', 'funcionario');

create table if not exists perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  perfil perfil_usuario not null default 'funcionario',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pagamentos_confirmado on pagamentos(status, confirmado_em);
create index if not exists idx_veiculos_cliente on veiculos(cliente_id);
create index if not exists idx_os_status on ordens_servico(status);
create index if not exists idx_os_entrada on ordens_servico(entrada_em desc);

-- Atualiza updated_at automaticamente
create or replace function set_updated_at() returns trigger as $$
begin new.updated_at = now(); return new; end $$ language plpgsql;

do $$ declare t text; begin
  foreach t in array array['clientes','veiculos','servicos','ordens_servico','pagamentos','perfis'] loop
    execute format('drop trigger if exists trg_%1$s_updated on %1$s; create trigger trg_%1$s_updated before update on %1$s for each row execute function set_updated_at();', t);
  end loop;
end $$;

-- Observação: no Supabase o campo "numero" é gerado pelo banco (serial);
-- ao ativar o adaptador, remova o cálculo de número em ordensRepository.create.
-- Lembre-se também de habilitar RLS e criar as políticas após configurar a autenticação.
