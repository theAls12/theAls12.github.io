-- Estas funciones viven ahora en el proyecto común de Supabase (DondeCaigo), junto a los juegos.
-- ============================================================
--  Widgets de alexlorente.com · Barras de progreso v2
--  Pega todo este archivo en Supabase → SQL Editor → Run.
--  Se puede ejecutar varias veces sin romper nada.
-- ============================================================

-- 1. Tabla nueva. Nadie puede leerla ni escribirla directamente:
--    solo a través de las funciones de abajo.
create table if not exists public.widget_bars (
  id            text primary key,
  title         text        not null default 'Nueva barra' check (char_length(title) <= 80),
  current_value numeric     not null default 0   check (current_value between 0 and 1e12),
  goal_value    numeric     not null default 100 check (goal_value between 0 and 1e12),
  style         jsonb       not null default '{}'::jsonb check (octet_length(style::text) <= 2000),
  revision      integer     not null default 1,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  last_seen_at  timestamptz          -- última vez que se cargó incrustada
);
create index if not exists widget_bars_created_at_idx on public.widget_bars (created_at);

alter table public.widget_bars enable row level security;
revoke all on public.widget_bars from public, anon, authenticated;


-- 2. Crear una barra (botón "Copiar para Notion" del editor).
--    Devuelve el id aleatorio de la barra nueva.
create or replace function public.bar_create(p_title text, p_current numeric, p_goal numeric, p_style jsonb)
returns text
language plpgsql security definer set search_path = public
as $$
declare
  v_id text;
begin
  -- Freno anti-spam: como mucho 30 barras nuevas por minuto en total.
  if (select count(*) from widget_bars where created_at > now() - interval '1 minute') >= 30 then
    raise exception 'Se están creando demasiadas barras. Prueba de nuevo en un minuto.';
  end if;
  if jsonb_typeof(coalesce(p_style, '{}'::jsonb)) <> 'object' then
    raise exception 'Estilo no válido.';
  end if;

  v_id := substr(replace(gen_random_uuid()::text, '-', ''), 1, 16);
  insert into widget_bars (id, title, current_value, goal_value, style)
  values (
    v_id,
    left(coalesce(nullif(btrim(p_title), ''), 'Nueva barra'), 80),
    greatest(0, least(coalesce(p_current, 0), 1e12)),
    greatest(0, least(coalesce(p_goal, 100), 1e12)),
    coalesce(p_style, '{}'::jsonb)
  );
  return v_id;
end $$;


-- 3. Leer una barra (la usa el incrustado). Marca que se ha visto,
--    como mucho una vez por hora, para que la limpieza no la borre.
create or replace function public.bar_get(p_id text)
returns table (id text, title text, current_value numeric, goal_value numeric, style jsonb, revision integer)
language plpgsql security definer set search_path = public
as $$
#variable_conflict use_column
begin
  update widget_bars b
     set last_seen_at = now()
   where b.id = p_id
     and (b.last_seen_at is null or b.last_seen_at < now() - interval '1 hour');

  return query
    select b.id, b.title, b.current_value, b.goal_value, b.style, b.revision
      from widget_bars b
     where b.id = p_id;
end $$;


-- 4. Guardar desde el incrustado: solo el valor actual y el total.
--    Devuelve la revisión nueva.
create or replace function public.bar_save(p_id text, p_current numeric, p_goal numeric)
returns integer
language plpgsql security definer set search_path = public
as $$
declare
  v_revision integer;
begin
  update widget_bars
     set current_value = greatest(0, least(coalesce(p_current, 0), 1e12)),
         goal_value    = greatest(0, least(coalesce(p_goal, 0), 1e12)),
         revision      = revision + 1,
         updated_at    = now(),
         last_seen_at  = now()
   where id = p_id
  returning revision into v_revision;

  if v_revision is null then
    raise exception 'Esta barra ya no existe.';
  end if;
  return v_revision;
end $$;

revoke all on function public.bar_create(text, numeric, numeric, jsonb) from public;
revoke all on function public.bar_get(text)                            from public;
revoke all on function public.bar_save(text, numeric, numeric)         from public;
grant execute on function public.bar_create(text, numeric, numeric, jsonb) to anon, authenticated;
grant execute on function public.bar_get(text)                            to anon, authenticated;
grant execute on function public.bar_save(text, numeric, numeric)         to anon, authenticated;


-- 5. Pasar las barras antiguas a la tabla nueva con el mismo id,
--    para que los enlaces que ya tienes en Notion sigan funcionando.
do $$
begin
  insert into public.widget_bars (id, title, current_value, goal_value, last_seen_at)
  select l.id::text, l.title, l.current_value, l.goal_value, now()
    from public.progress_list(null) l
  on conflict (id) do nothing;
exception when others then
  raise notice 'No se han migrado barras antiguas: %', sqlerrm;
end $$;


-- 6. Cerrar las funciones antiguas (progress_*), que dejaban a cualquiera
--    listar, editar o borrar todas las barras.
do $$
declare
  r record;
begin
  for r in
    select p.oid::regprocedure as sig
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname like 'progress\_%'
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', r.sig);
  end loop;
end $$;


-- 7. Limpieza automática cada noche (04:17 UTC):
--    · barras que nunca se han incrustado y tienen más de 7 días
--    · barras que nadie ha abierto en 6 meses
create extension if not exists pg_cron;

select cron.unschedule(jobid) from cron.job where jobname = 'widget-bars-cleanup';
select cron.schedule(
  'widget-bars-cleanup',
  '17 4 * * *',
  $job$
    delete from public.widget_bars
     where (last_seen_at is null and created_at < now() - interval '7 days')
        or last_seen_at < now() - interval '180 days'
  $job$
);

notify pgrst, 'reload schema';
