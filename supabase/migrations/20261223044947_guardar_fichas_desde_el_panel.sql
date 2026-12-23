-- Guarda una ficha completa (establecimiento, experiencia y horarios) en una sola transacción:
-- o se guarda todo, o no se guarda nada. Corre con los permisos de quien llama, así que RLS
-- sigue decidiendo: sin ser administrador, falla.
create function save_listing(p jsonb) returns uuid
language plpgsql security invoker set search_path = public as $$
declare
  v_id     uuid := (p->>'id')::uuid;
  v_status publication_status := (p->>'status')::publication_status;
  v_kind   experience_kind := (p->>'kind')::experience_kind;
  v_local  uuid;
  v_cat    uuid;
  v_venue  uuid := (p->'venue'->>'id')::uuid;
  v_slug   text;
begin
  select id into strict v_local from localities where slug = p->>'locality';
  select id into strict v_cat   from categories where slug = p->>'category';

  if v_venue is null then
    insert into venues (locality_id, slug, name)
    values (v_local, free_slug('venues', p->'venue'->>'slug'), p->'venue'->>'name')
    returning id into v_venue;
  end if;
  update venues set
    name        = p->'venue'->>'name',
    address     = p->'venue'->>'address',
    website_url = p->'venue'->>'website_url',
    instagram   = p->'venue'->>'instagram',
    lat         = (p->'venue'->>'lat')::double precision,
    lng         = (p->'venue'->>'lng')::double precision,
    -- Una ficha publicada solo se ve si su establecimiento también está publicado.
    status      = case when v_status = 'published' then 'published' else status end
  where id = v_venue;
  if not found then raise exception 'No existe el establecimiento' using errcode = 'P0002'; end if;

  if v_id is null then
    v_slug := free_slug('experiences', p->>'slug');
    insert into experiences (venue_id, category_id, locality_id, kind, slug, title, booking_method)
    values (v_venue, v_cat, v_local, v_kind, v_slug, p->>'title', 'walk_in')
    returning id into v_id;
  end if;
  -- El slug no cambia al editar, para no romper enlaces ya compartidos.
  update experiences set
    venue_id       = v_venue,
    category_id    = v_cat,
    locality_id    = v_local,
    kind           = v_kind,
    title          = p->>'title',
    description    = coalesce(p->>'description', ''),
    duration_min   = (p->>'duration_min')::int,
    price_type     = (p->>'price_type')::price_type,
    price_amount   = (p->>'price_amount')::numeric,
    currency       = p->>'currency',
    price_band     = (p->>'price_band')::smallint,
    booking_method = (p->>'booking_method')::booking_method,
    booking_target = p->>'booking_target',
    source_url     = p->>'source',
    verified_at    = case when (p->>'verified_now')::boolean then now() else verified_at end,
    status         = v_status,
    updated_at     = now()
  where id = v_id;
  if not found then raise exception 'No existe la ficha' using errcode = 'P0002'; end if;

  -- Las reglas que no cambiaron se conservan, y con ellas sus fechas canceladas.
  delete from schedule_rules r where r.experience_id = v_id and not exists (
    select 1 from jsonb_to_recordset(p->'schedule')
      as s(weekdays smallint[], start_time time, valid_from date, valid_until date)
    where (s.weekdays, s.start_time, s.valid_from, s.valid_until)
        = (r.weekdays, r.start_time, r.valid_from, r.valid_until));
  insert into schedule_rules (experience_id, weekdays, start_time, valid_from, valid_until)
  select distinct v_id, s.weekdays, s.start_time, s.valid_from, s.valid_until
  from jsonb_to_recordset(p->'schedule')
    as s(weekdays smallint[], start_time time, valid_from date, valid_until date)
  where not exists (select 1 from schedule_rules r where r.experience_id = v_id
    and (s.weekdays, s.start_time, s.valid_from, s.valid_until)
      = (r.weekdays, r.start_time, r.valid_from, r.valid_until));
  perform expand_rule(id) from schedule_rules where experience_id = v_id;

  if v_status = 'published' and v_kind = 'event' and not exists (
    select 1 from occurrences where experience_id = v_id and not cancelled and starts_at > now()
  ) then
    raise exception 'Un evento publicado necesita al menos una fecha futura' using errcode = 'P0001';
  end if;
  return v_id;
end $$;

-- Primer slug libre: "cabalgata", "cabalgata-2", "cabalgata-3"…
create function free_slug(p_table text, p_base text) returns text
language plpgsql stable security invoker set search_path = public as $$
declare v_slug text := p_base; n int := 1; taken boolean;
begin
  loop
    if p_table = 'venues' then select exists (select 1 from venues where slug = v_slug) into taken;
    else select exists (select 1 from experiences where slug = v_slug) into taken; end if;
    exit when not taken;
    n := n + 1;
    v_slug := p_base || '-' || n;
  end loop;
  return v_slug;
end $$;

-- Sin fuente no se publica, igual que ya pasaba con la fecha de verificación.
alter table experiences add constraint published_needs_source
  check (status <> 'published' or char_length(trim(coalesce(source_url, ''))) > 0);

revoke execute on function save_listing(jsonb), free_slug(text, text) from public, anon;
grant execute on function save_listing(jsonb), free_slug(text, text) to authenticated, service_role;
