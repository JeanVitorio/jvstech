-- LeadFlow: resumo do funil calculado no banco.
-- Antes, a sala de vendas baixava TODOS os leads da equipe só para contar
-- quantos estão em negociação, ganhos no mês e follow-ups atrasados. Com a
-- base grande isso vira uma varredura inteira a cada abertura da tela.
-- Agora o banco devolve uma linha por responsável, já somada.
--
-- Rode este arquivo inteiro no SQL Editor do Supabase.

begin;

create or replace function public.prospecta_resumo_funil()
returns table (
  owner_id uuid,
  em_negociacao integer,
  valor_em_negociacao numeric,
  ganhos_no_mes integer,
  valor_ganho_no_mes numeric,
  atrasados integer,
  para_hoje integer,
  ganhou_agora boolean
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  with permitido as (
    select
      lead.owner_id,
      lead.stage_id,
      lead.estimated_value,
      lead.next_followup_at,
      lead.updated_at,
      coalesce(stage.is_won, false) as ganha,
      coalesce(stage.is_lost, false) as perdida
    from public.leads lead
    left join public.lead_stages stage
      on stage.id = lead.stage_id
     and stage.tenant_id = lead.tenant_id
    where lead.owner_id is not null
      and (
        auth.role() = 'service_role'
        or (
          lead.tenant_id = public.current_tenant_id()
          and public.is_tenant_member(lead.tenant_id)
        )
      )
  )
  select
    permitido.owner_id,
    count(*) filter (where not ganha and not perdida)::integer,
    coalesce(
      sum(estimated_value) filter (where not ganha and not perdida), 0
    )::numeric,
    count(*) filter (
      where ganha
        and date_trunc('month', updated_at) = date_trunc('month', now())
    )::integer,
    coalesce(
      sum(estimated_value) filter (
        where ganha
          and date_trunc('month', updated_at) = date_trunc('month', now())
      ),
      0
    )::numeric,
    count(*) filter (
      where not ganha and not perdida
        and next_followup_at is not null
        and next_followup_at < now()
    )::integer,
    count(*) filter (
      where not ganha and not perdida
        and next_followup_at >= now()
        and next_followup_at < date_trunc('day', now()) + interval '1 day'
    )::integer,
    bool_or(ganha and updated_at > now() - interval '1 day')
  from permitido
  group by permitido.owner_id;
$$;

-- Quantos leads existem em cada etapa, para o quadro saber se há mais a carregar.
create or replace function public.prospecta_contagem_por_etapa(
  p_owner_id uuid default null
)
returns table (stage_id uuid, total integer)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select lead.stage_id, count(*)::integer
  from public.leads lead
  where lead.stage_id is not null
    and (p_owner_id is null or lead.owner_id = p_owner_id)
    and (
      auth.role() = 'service_role'
      or (
        lead.tenant_id = public.current_tenant_id()
        and public.is_tenant_member(lead.tenant_id)
      )
    )
  group by lead.stage_id;
$$;

revoke all on function public.prospecta_resumo_funil() from public, anon;
revoke all on function public.prospecta_contagem_por_etapa(uuid) from public, anon;
grant execute on function public.prospecta_resumo_funil()
  to authenticated, service_role;
grant execute on function public.prospecta_contagem_por_etapa(uuid)
  to authenticated, service_role;

-- Índices que sustentam o quadro paginado por etapa e a busca por responsável.
create index if not exists leads_tenant_stage_created_idx
  on public.leads (tenant_id, stage_id, created_at desc);
create index if not exists leads_tenant_owner_created_idx
  on public.leads (tenant_id, owner_id, created_at desc);

notify pgrst, 'reload schema';

commit;
