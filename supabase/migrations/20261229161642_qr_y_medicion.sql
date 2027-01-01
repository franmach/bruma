-- Medición sin datos personales: un número al azar por visita, qué se vio y desde qué QR se llegó.

-- Código que viaja en el mensaje de WhatsApp. Permite preguntarle después al establecimiento
-- si esa consulta terminó en reserva.
alter table analytics_events
  add column booking_code text check (booking_code ~ '^BR-[A-Z0-9]{4}$');

-- Los visitantes no pueden leer ni escribir analytics_events ni qr_codes. Estas dos funciones son
-- la única puerta: corren con los permisos de su dueño ("security definer") y solo hacen esto.
create function scan_qr(p_code text, p_session uuid) returns text
language plpgsql security definer set search_path = public as $$
declare v_locality text;
begin
  select l.name into v_locality
  from qr_codes q join partners p on p.id = q.partner_id join localities l on l.id = p.locality_id
  where q.code = p_code and q.active and p.active;
  if found then
    insert into analytics_events (type, session_id, qr_code) values ('qr_scan', p_session, p_code);
  end if;
  return v_locality;
end $$;

create function track_event(
  p_type analytics_type, p_session uuid, p_slug text, p_qr text default null, p_code text default null
) returns void
language sql security definer set search_path = public as $$
  insert into analytics_events (type, session_id, experience_id, qr_code, booking_code)
  select p_type, p_session, e.id,
         (select q.code from qr_codes q where q.code = p_qr),
         case when p_type = 'booking_click' then p_code end
  from experiences e join venues v on v.id = e.venue_id
  where e.slug = p_slug and e.status = 'published' and v.status = 'published'
    and p_type in ('experience_view', 'booking_click');
$$;

-- Resumen para el panel. Corre con los permisos de quien llama: sin ser administrador, RLS no
-- le deja ver ningún evento.
create function metrics(p_from date, p_until date) returns jsonb
language sql stable security invoker set search_path = public as $$
  with ev as (
    select * from analytics_events
    where occurred_at >= p_from::timestamp at time zone 'America/Montevideo'
      and occurred_at < (p_until + 1)::timestamp at time zone 'America/Montevideo'
  )
  select jsonb_build_object(
    'sources', (select coalesce(jsonb_agg(x order by x.visits desc), '[]') from (
      select ev.qr_code as code, p.name as partner, q.placement,
             count(*) filter (where ev.type = 'qr_scan') as scans,
             count(distinct ev.session_id) as visits,
             count(*) filter (where ev.type = 'experience_view') as views,
             count(*) filter (where ev.type = 'booking_click') as clicks,
             count(distinct ev.session_id) filter (where ev.type = 'booking_click') as booking_visits
      from ev left join qr_codes q on q.code = ev.qr_code left join partners p on p.id = q.partner_id
      group by ev.qr_code, p.name, q.placement) x),
    'experiences', (select coalesce(jsonb_agg(x order by x.clicks desc, x.views desc), '[]') from (
      select e.title, v.name as venue,
             count(*) filter (where ev.type = 'experience_view') as views,
             count(*) filter (where ev.type = 'booking_click') as clicks
      from ev join experiences e on e.id = ev.experience_id join venues v on v.id = e.venue_id
      group by e.id, e.title, v.name) x),
    'inquiries', (select coalesce(jsonb_agg(x order by x.occurred_at desc), '[]') from (
      select min(ev.occurred_at) as occurred_at, ev.booking_code as code, e.title, v.name as venue
      from ev join experiences e on e.id = ev.experience_id join venues v on v.id = e.venue_id
      where ev.booking_code is not null
      group by ev.booking_code, ev.session_id, e.id, e.title, v.name
      order by 1 desc limit 100) x));
$$;

revoke execute on function scan_qr(text, uuid), metrics(date, date),
  track_event(analytics_type, uuid, text, text, text) from public;
grant execute on function scan_qr(text, uuid),
  track_event(analytics_type, uuid, text, text, text) to anon, authenticated, service_role;
revoke execute on function metrics(date, date) from anon;
grant execute on function metrics(date, date) to authenticated, service_role;
