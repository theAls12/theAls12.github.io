-- ============================================================
--  Widgets de alexlorente.com · Barras de progreso v3
--  Permite cambiar el título y el icono desde la barra incrustada.
--  Requiere haber ejecutado antes barras-v2.sql. Se puede repetir.
-- ============================================================

create or replace function public.bar_rename(p_id text, p_title text, p_emoji text)
returns integer
language plpgsql security definer set search_path = public
as $$
declare
  v_title    text := left(btrim(coalesce(p_title, '')), 80);
  v_revision integer;
begin
  update widget_bars
     set title        = coalesce(nullif(v_title, ''), 'Nueva barra'),
         style        = style
                        || jsonb_build_object('emoji', left(btrim(coalesce(p_emoji, '')), 32))
                        || jsonb_build_object('showTitle', v_title <> ''),
         revision     = revision + 1,
         updated_at   = now(),
         last_seen_at = now()
   where id = p_id
  returning revision into v_revision;

  if v_revision is null then
    raise exception 'Esta barra ya no existe.';
  end if;
  return v_revision;
end $$;

revoke all on function public.bar_rename(text, text, text) from public;
grant execute on function public.bar_rename(text, text, text) to anon, authenticated;

notify pgrst, 'reload schema';
select 'bar_rename lista' as resultado;
