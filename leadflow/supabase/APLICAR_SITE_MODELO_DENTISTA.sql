-- LeadFlow: site modelo para leads de dentista sem site.
-- Rode este arquivo inteiro no SQL Editor do Supabase.
-- Se o site público não for jvstech.com.br, altere a função
-- prospecta_url_base_site_modelo antes de executar.

begin;

alter table public.prospecta_bot_configs
  add column if not exists gerar_site_modelo boolean not null default false;

alter table public.leads
  add column if not exists model_site_slug text,
  add column if not exists model_site_url text,
  add column if not exists model_site_status text,
  add column if not exists model_site_message text,
  add column if not exists model_site_generated_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_catalog.pg_constraint
    where conname = 'leads_model_site_status_valid'
      and conrelid = 'public.leads'::regclass
  ) then
    alter table public.leads
      add constraint leads_model_site_status_valid
      check (
        model_site_status is null
        or model_site_status in ('revisar', 'gerado', 'enviado', 'respondeu')
      );
  end if;
end;
$$;

create unique index if not exists leads_model_site_slug_key
  on public.leads (model_site_slug)
  where model_site_slug is not null;

create or replace function public.prospecta_url_base_site_modelo()
returns text
language sql
immutable
as $$
  select 'https://jvstech.com.br'::text;
$$;

create or replace function public.prospecta_slug_site(p_texto text)
returns text
language sql
immutable
as $$
  select nullif(trim(both '-' from regexp_replace(
    lower(translate(
      btrim(coalesce(p_texto, '')),
      'áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ',
      'aaaaaeeeeiiiiooooouuuucnAAAAAEEEEIIIIOOOOOUUUUCN'
    )),
    '[^a-z0-9]+',
    '-',
    'g'
  )), '');
$$;

create or replace function public.prospecta_mensagem_site_modelo(
  p_nome text,
  p_url text,
  p_variacao integer
)
returns text
language sql
immutable
as $$
  select case abs(coalesce(p_variacao, 0)) % 3
    when 1 then format(
      'Olá, tudo bem? Aqui é o Jean. Vi a %s no Google e montei um modelo de site só para vocês darem uma olhada: %s. O que acharam?',
      p_nome, p_url
    )
    when 2 then format(
      'Oi, tudo bem? Me chamo Jean. Encontrei a %s no Google e preparei um modelo de site pensado para vocês. O link é este: %s. Me contem o que acharam.',
      p_nome, p_url
    )
    else format(
      'Olá, tudo bem? Me chamo Jean, encontrei a %s no Google e gostei bastante do trabalho de vocês. Notei que ainda não têm um site, então desenvolvi um modelo pensado só para vocês. Segue o link para darem uma olhada: %s. Me diz o que acharam?',
      p_nome, p_url
    )
  end;
$$;

create or replace function public.prospecta_preencher_site_modelo(p_lead public.leads)
returns public.leads
language plpgsql
as $$
declare
  nome text;
  telefone text;
  slug text;
  url text;
begin
  if nullif(btrim(coalesce(p_lead.website, '')), '') is not null then
    return p_lead;
  end if;
  if p_lead.model_site_status in ('gerado', 'enviado', 'respondeu')
     and nullif(btrim(coalesce(p_lead.model_site_url, '')), '') is not null then
    return p_lead;
  end if;

  nome := btrim(coalesce(nullif(p_lead.company, ''), p_lead.name, ''));
  telefone := regexp_replace(
    coalesce(nullif(btrim(p_lead.whatsapp), ''), btrim(p_lead.phone), ''),
    '[^0-9]',
    '',
    'g'
  );

  if nome = '' or telefone = '' then
    p_lead.model_site_status := 'revisar';
    p_lead.model_site_url := null;
    p_lead.model_site_slug := null;
    p_lead.model_site_message := null;
    p_lead.model_site_generated_at := null;
    return p_lead;
  end if;

  if p_lead.id is null then
    p_lead.id := gen_random_uuid();
  end if;

  slug := left(coalesce(public.prospecta_slug_site(nome), 'clinica'), 48)
    || '-' || substr(replace(p_lead.id::text, '-', ''), 1, 6);

  while exists (
    select 1 from public.leads existente
    where existente.model_site_slug = slug
      and existente.id is distinct from p_lead.id
  ) loop
    slug := slug || '-' || substr(md5(random()::text), 1, 4);
  end loop;

  url := rtrim(public.prospecta_url_base_site_modelo(), '/')
    || '/LeadFlow/modelo/' || slug;

  p_lead.model_site_slug := slug;
  p_lead.model_site_url := url;
  p_lead.model_site_status := 'gerado';
  p_lead.model_site_generated_at := clock_timestamp();
  if nullif(btrim(coalesce(p_lead.model_site_message, '')), '') is null then
    p_lead.model_site_message := public.prospecta_mensagem_site_modelo(
      nome,
      url,
      abs(hashtext(nome || slug))
    );
  end if;
  return p_lead;
end;
$$;

create or replace function public.prospecta_aplicar_site_modelo()
returns trigger
language plpgsql
as $$
declare
  pedido boolean;
begin
  select exists (
    select 1
    from public.prospecta_bot_configs config
    where config.tenant_id = new.tenant_id
      and config.deleted_at is null
      and config.gerar_site_modelo
      and config.lead_owner_id is not distinct from new.owner_id
      and (
        lower(btrim(config.niche)) = lower(btrim(coalesce(new.niche, '')))
        or lower(btrim(config.niche)) = lower(btrim(coalesce(new.source, '')))
      )
  ) into pedido;

  if not pedido then
    return new;
  end if;

  return public.prospecta_preencher_site_modelo(new);
end;
$$;

drop trigger if exists leads_aplicar_site_modelo on public.leads;
create trigger leads_aplicar_site_modelo
before insert on public.leads
for each row execute function public.prospecta_aplicar_site_modelo();

create or replace function public.prospecta_gerar_site_modelo(p_lead_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  lead_row public.leads;
  atualizado public.leads;
begin
  select * into lead_row
  from public.leads
  where id = p_lead_id
  for update;

  if not found then
    raise exception 'Lead não encontrado';
  end if;
  if auth.role() <> 'service_role'
     and not public.is_tenant_member(lead_row.tenant_id) then
    raise exception 'Acesso negado ao lead';
  end if;
  if nullif(btrim(coalesce(lead_row.website, '')), '') is not null then
    raise exception 'Este lead já tem site e não recebe modelo';
  end if;

  atualizado := public.prospecta_preencher_site_modelo(lead_row);

  update public.leads
  set model_site_slug = atualizado.model_site_slug,
      model_site_url = atualizado.model_site_url,
      model_site_status = atualizado.model_site_status,
      model_site_message = coalesce(leads.model_site_message, atualizado.model_site_message),
      model_site_generated_at = atualizado.model_site_generated_at,
      updated_at = clock_timestamp()
  where id = p_lead_id
  returning * into atualizado;

  return jsonb_build_object(
    'id', atualizado.id,
    'model_site_slug', atualizado.model_site_slug,
    'model_site_url', atualizado.model_site_url,
    'model_site_status', atualizado.model_site_status,
    'model_site_message', atualizado.model_site_message
  );
end;
$$;

create or replace function public.prospecta_ler_site_modelo(p_slug text)
returns table (
  nome text,
  cidade text,
  telefone text,
  whatsapp text,
  nicho text,
  mapa text,
  status text
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select
    coalesce(nullif(btrim(lead.company), ''), lead.name),
    lead.city,
    lead.phone,
    coalesce(nullif(btrim(lead.whatsapp), ''), lead.phone),
    coalesce(nullif(btrim(lead.niche), ''), lead.source),
    lead.google_maps_url,
    lead.model_site_status
  from public.leads lead
  where lead.model_site_slug = p_slug
    and lead.model_site_status in ('gerado', 'enviado', 'respondeu');
$$;

create or replace function public.prospecta_recusar_site_modelo(p_slug text)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  update public.leads
  set whatsapp_do_not_contact = true,
      updated_at = clock_timestamp()
  where model_site_slug = p_slug
    and model_site_status in ('gerado', 'enviado', 'respondeu');
  return found;
end;
$$;

-- O agente de WhatsApp recebe o link de cada lead na hora do envio.
create or replace function public.prospecta_claim_message_lead(
  p_bot_id uuid,
  p_runner_id text,
  p_lease_seconds integer default 300
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  config_row public.prospecta_message_bot_configs%rowtype;
  delivery_row public.prospecta_message_deliveries%rowtype;
  lead_row public.leads%rowtype;
  phone_value text;
begin
  if btrim(coalesce(p_runner_id, '')) = '' then
    raise exception 'Executor é obrigatório';
  end if;
  if p_lease_seconds < 60 or p_lease_seconds > 3600 then
    raise exception 'Lease inválido';
  end if;

  select * into config_row
  from public.prospecta_message_bot_configs
  where id = p_bot_id and deleted_at is null;

  if not found then
    return null;
  end if;
  if auth.role() <> 'service_role'
     and not public.is_tenant_member(config_row.tenant_id) then
    raise exception 'Acesso negado ao bot de mensagens';
  end if;
  if auth.role() <> 'service_role'
     and not exists (
       select 1
       from public.prospecta_bot_runners runner
       where runner.id = p_runner_id
         and runner.tenant_id = config_row.tenant_id
     ) then
    raise exception 'Executor não pertence à empresa';
  end if;
  if not exists (
    select 1
    from public.prospecta_message_bot_controls control
    where control.bot_id = p_bot_id
      and control.tenant_id = config_row.tenant_id
      and control.command = 'rodando'
      and control.target_runner_id = p_runner_id
  ) then
    return null;
  end if;

  select delivery.* into delivery_row
  from public.prospecta_message_deliveries delivery
  where delivery.bot_id = p_bot_id
    and delivery.tenant_id = config_row.tenant_id
    and delivery.status = 'claimed'
    and delivery.lease_expires_at < clock_timestamp()
  order by delivery.created_at
  for update skip locked
  limit 1;

  if found then
    update public.prospecta_message_deliveries
    set claim_token = gen_random_uuid(),
        claimed_by = p_runner_id,
        lease_expires_at = clock_timestamp()
          + make_interval(secs => p_lease_seconds),
        attempt_count = attempt_count + 1
    where id = delivery_row.id
    returning * into delivery_row;

    select * into lead_row
    from public.leads
    where id = delivery_row.lead_id
      and tenant_id = config_row.tenant_id;

    if not found
       or lead_row.owner_id is distinct from config_row.lead_owner_id
       or not (
         coalesce(lead_row.niche, '') = config_row.niche
         or coalesce(lead_row.source, '') = config_row.niche
       )
       or lead_row.stage_id is distinct from config_row.source_stage_id
       or coalesce(lead_row.whatsapp_do_not_contact, false)
    then
      update public.prospecta_message_deliveries
      set status = 'failed',
          error_code = 'lead_no_longer_eligible',
          lease_expires_at = clock_timestamp()
      where id = delivery_row.id;
      return null;
    end if;
  else
    select lead.* into lead_row
    from public.leads lead
    where lead.tenant_id = config_row.tenant_id
      and lead.owner_id = config_row.lead_owner_id
      and (
        coalesce(lead.niche, '') = config_row.niche
        or coalesce(lead.source, '') = config_row.niche
      )
      and lead.stage_id = config_row.source_stage_id
      and not coalesce(lead.whatsapp_do_not_contact, false)
      and regexp_replace(
        coalesce(nullif(lead.whatsapp, ''), lead.phone, ''),
        '[^0-9]',
        '',
        'g'
      ) <> ''
      and not exists (
        select 1
        from public.prospecta_message_deliveries delivery
        where delivery.bot_id = p_bot_id
          and delivery.lead_id = lead.id
      )
    order by lead.created_at, lead.id
    for update skip locked
    limit 1;

    if not found then
      return null;
    end if;

    phone_value := coalesce(nullif(lead_row.whatsapp, ''), lead_row.phone);
    insert into public.prospecta_message_deliveries (
      bot_id,
      tenant_id,
      lead_id,
      whatsapp_session_id,
      phone_normalized,
      claimed_by,
      lease_expires_at
    )
    values (
      p_bot_id,
      config_row.tenant_id,
      lead_row.id,
      config_row.whatsapp_session_id,
      regexp_replace(phone_value, '[^0-9]', '', 'g'),
      p_runner_id,
      clock_timestamp() + make_interval(secs => p_lease_seconds)
    )
    returning * into delivery_row;
  end if;

  return jsonb_build_object(
    'delivery_id', delivery_row.id,
    'claim_token', delivery_row.claim_token,
    'lead_id', lead_row.id,
    'name', lead_row.name,
    'company', lead_row.company,
    'niche', config_row.niche,
    'phone', coalesce(nullif(lead_row.whatsapp, ''), lead_row.phone),
    'model_site_url', lead_row.model_site_url
  );
end;
$$;

create or replace function public.prospecta_finalize_message_delivery(
  p_delivery_id bigint,
  p_claim_token uuid,
  p_status text,
  p_error_code text default null
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  delivery_row public.prospecta_message_deliveries%rowtype;
  target_stage_id_value uuid;
begin
  if p_status not in ('sent', 'invalid', 'failed') then
    raise exception 'Status final inválido';
  end if;

  select * into delivery_row
  from public.prospecta_message_deliveries
  where id = p_delivery_id
    and claim_token = p_claim_token
    and status = 'claimed'
  for update;

  if not found then
    return false;
  end if;
  if auth.role() <> 'service_role'
     and not public.is_tenant_member(delivery_row.tenant_id) then
    raise exception 'Acesso negado à entrega';
  end if;

  update public.prospecta_message_deliveries
  set status = p_status,
      error_code = left(nullif(p_error_code, ''), 200),
      sent_at = case
        when p_status = 'sent' then clock_timestamp()
        else null
      end,
      lease_expires_at = clock_timestamp()
  where id = p_delivery_id;

  if p_status = 'sent' then
    select target_stage_id into target_stage_id_value
    from public.prospecta_message_bot_configs
    where id = delivery_row.bot_id
      and tenant_id = delivery_row.tenant_id;

    update public.leads
    set stage_id = target_stage_id_value,
        model_site_status = case
          when model_site_status = 'gerado' then 'enviado'
          else model_site_status
        end,
        updated_at = clock_timestamp()
    where id = delivery_row.lead_id
      and tenant_id = delivery_row.tenant_id;
  end if;

  insert into public.prospecta_message_bot_runtime (
    bot_id,
    tenant_id,
    sent_count,
    invalid_count,
    failed_count
  )
  values (
    delivery_row.bot_id,
    delivery_row.tenant_id,
    case when p_status = 'sent' then 1 else 0 end,
    case when p_status = 'invalid' then 1 else 0 end,
    case when p_status = 'failed' then 1 else 0 end
  )
  on conflict (bot_id) do update
  set tenant_id = excluded.tenant_id,
      sent_count = prospecta_message_bot_runtime.sent_count
        + case when p_status = 'sent' then 1 else 0 end,
      invalid_count = prospecta_message_bot_runtime.invalid_count
        + case when p_status = 'invalid' then 1 else 0 end,
      failed_count = prospecta_message_bot_runtime.failed_count
        + case when p_status = 'failed' then 1 else 0 end;

  return true;
end;
$$;

revoke all on function public.prospecta_gerar_site_modelo(uuid)
  from public, anon;
revoke all on function public.prospecta_ler_site_modelo(text)
  from public;
revoke all on function public.prospecta_recusar_site_modelo(text)
  from public;
revoke all on function public.prospecta_preencher_site_modelo(public.leads)
  from public, anon, authenticated;
revoke all on function public.prospecta_aplicar_site_modelo()
  from public, anon, authenticated;

grant execute on function public.prospecta_gerar_site_modelo(uuid)
  to authenticated, service_role;
grant execute on function public.prospecta_ler_site_modelo(text)
  to anon, authenticated, service_role;
grant execute on function public.prospecta_recusar_site_modelo(text)
  to anon, authenticated, service_role;

notify pgrst, 'reload schema';

commit;
