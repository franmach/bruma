# Esquema de la base de datos

_Actualizado: 23 de diciembre de 2026. Estado: diseño probado, todavía no aplicado en Supabase_

## Relaciones

```
regions 1─* localities 1─* venues 1─* experiences *─1 categories
                 │                        ├─* experience_photos
                 │                        ├─* schedule_rules 1─* occurrences
                 │                        └─* analytics_events
                 └─* partners 1─* qr_codes 1─* analytics_events
```

- **`venues`**: el establecimiento. **`experiences`**: lo que ofrece, sea un evento con fecha o una actividad que se repite.
- **`partners`**: los hoteles. Cada uno tiene varios `qr_codes`, uno por ubicación física.
- **`admins`**: quiénes del equipo pueden editar.

## La idea central: fechas concretas

La búsqueda pregunta "¿qué hay el 5 de enero?". Una actividad que se hace martes y jueves no tiene una fila para el 5 de enero, solo una regla.

Se guardan las dos cosas:

1. `schedule_rules` conserva la regla: "martes y jueves a las 17:00, del 2 de enero al 28 de febrero".
2. `occurrences` guarda cada fecha que resulta de la regla.

La alternativa es calcular las fechas en cada búsqueda. Ocupa menos, pero complica todas las consultas y no permite cancelar un solo día. Con cientos de fichas, el espacio no es un problema. Al cambiar una regla hay que borrar sus fechas futuras y volver a generarlas.

`local_date` se guarda aparte de `starts_at` por la noche: una fiesta que empieza a la 01:00 del domingo pertenece, para el turista, al plan del sábado.

## Consulta principal

```sql
select distinct e.*
from experiences e
join occurrences o on o.experience_id = e.id
join localities  l on l.id = e.locality_id
where l.slug = 'jose-ignacio'
  and o.local_date = '2027-01-05'
  and not o.cancelled
  and e.status = 'published';
```

El filtro por `status` tiene que estar escrito aunque existan permisos por fila. En la prueba, un administrador que hizo esta búsqueda sin él vio también los borradores, porque su permiso se lo permite.

## Permisos

RLS (_Row Level Security_) son reglas de autorización que aplica la propia base, fila por fila. Valen aunque alguien llame a la API sin pasar por nuestra app.

| Quién | Puede |
|---|---|
| Visitante | Leer localidades, categorías y lo publicado |
| Usuario con sesión, no administrador | Lo mismo que un visitante |
| Administrador | Todo |
| Servidor, con clave secreta | Registrar escaneos y toques, y leer los códigos QR |

Hay dos controles, y se necesitan los dos. Los **privilegios** (`grant`) dicen qué operaciones puede intentar cada rol sobre una tabla. **RLS** dice sobre qué filas. En `bruma-dev`, las tablas nuevas nacen sin permiso de lectura para la API, así que sin los `grant` la app recibiría "permission denied" aunque las políticas fueran correctas.

Los visitantes no escriben en `analytics_events`. Lo hace el servidor, para que nadie infle las métricas de un hotel llamando a la API.

## Qué se probó

El esquema se ejecutó en un PostgreSQL embebido (PGlite), con datos de prueba:

| Prueba | Resultado |
|---|---|
| Generar enero para una regla de martes y jueves | 8 fechas. Repetirlo agrega 0 |
| Las 17:00 de Uruguay | Se guardan como 20:00 UTC |
| Publicar sin fecha de verificación | Rechazado |
| Enlace de reserva `javascript:` | Rechazado |
| Visitante y usuario común buscan | Ven solo lo publicado, de establecimientos publicados |
| Visitante y usuario común escriben | Rechazado, o sin filas modificadas |
| Administrador lee borradores y escribe | Permitido |
| Visitante consulta códigos QR, métricas o administradores | Rechazado |
| Servidor registra un escaneo | Permitido |
| Cualquier rol de la API vacía una tabla con `truncate` | Rechazado |

Falta repetirlo en Supabase. El proyecto `bruma-dev` está activo en São Paulo, con PostgreSQL 17 y sin tablas.

## SQL

Va a ser la primera migración. `auth.users` y `auth.uid()` los provee Supabase.

```sql
create type experience_kind    as enum ('event', 'activity');
create type publication_status as enum ('draft', 'pending', 'published', 'archived');
create type price_type         as enum ('free', 'per_person', 'per_group', 'from', 'on_request');
create type booking_method     as enum ('external_link', 'whatsapp', 'phone', 'walk_in');
create type analytics_type     as enum ('qr_scan', 'experience_view', 'booking_click');

create table regions (
  id        uuid primary key default gen_random_uuid(),
  slug      text not null unique,
  name      text not null,
  timezone  text not null default 'America/Montevideo'
);

create table localities (
  id         uuid primary key default gen_random_uuid(),
  region_id  uuid not null references regions(id),
  slug       text not null unique,
  name       text not null,
  lat        double precision not null check (lat between -90 and 90),
  lng        double precision not null check (lng between -180 and 180),
  sort_order int not null default 0
);

create table categories (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  name       text not null,
  sort_order int not null default 0
);

create table venues (
  id           uuid primary key default gen_random_uuid(),
  locality_id  uuid not null references localities(id),
  slug         text not null unique,
  name         text not null,
  description  text,
  address      text,
  lat          double precision,
  lng          double precision,
  website_url  text check (website_url ~ '^https?://'),
  instagram    text,
  whatsapp     text,
  status       publication_status not null default 'draft',
  consent_at   timestamptz,
  created_at   timestamptz not null default now()
);

create table experiences (
  id             uuid primary key default gen_random_uuid(),
  venue_id       uuid not null references venues(id),
  category_id    uuid not null references categories(id),
  locality_id    uuid not null references localities(id),
  kind           experience_kind not null,
  slug           text not null unique,
  title          text not null check (char_length(title) between 3 and 100),
  description    text not null default '',
  duration_min   int check (duration_min > 0),
  price_type     price_type not null default 'on_request',
  price_amount   numeric(12,2) check (price_amount >= 0),
  currency       char(3) check (currency in ('UYU', 'USD')),
  price_band     smallint check (price_band between 0 and 4),
  booking_method booking_method not null,
  booking_target text,
  lat            double precision,
  lng            double precision,
  status         publication_status not null default 'draft',
  source_url     text,
  verified_at    timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (price_type in ('free', 'on_request') or (price_amount is not null and currency is not null)),
  check (booking_method = 'walk_in' or booking_target is not null),
  check (booking_method <> 'external_link' or booking_target ~ '^https?://'),
  check (status <> 'published' or verified_at is not null)
);

create table experience_photos (
  id            uuid primary key default gen_random_uuid(),
  experience_id uuid not null references experiences(id) on delete cascade,
  storage_path  text not null,
  alt           text not null,
  credit        text,
  sort_order    int not null default 0
);

-- Regla semanal: "martes y jueves a las 17:00, del 2 de enero al 28 de febrero"
create table schedule_rules (
  id            uuid primary key default gen_random_uuid(),
  experience_id uuid not null references experiences(id) on delete cascade,
  weekdays      smallint[] not null check (weekdays <@ array[1,2,3,4,5,6,7]::smallint[] and cardinality(weekdays) > 0),
  start_time    time not null,
  valid_from    date not null,
  valid_until   date not null,
  check (valid_until >= valid_from)
);

-- Fechas concretas. Es la tabla que consulta la búsqueda.
create table occurrences (
  id            uuid primary key default gen_random_uuid(),
  experience_id uuid not null references experiences(id) on delete cascade,
  rule_id       uuid references schedule_rules(id) on delete cascade,
  local_date    date not null,
  starts_at     timestamptz not null,
  cancelled     boolean not null default false,
  unique (experience_id, starts_at)
);

create table partners (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  locality_id uuid not null references localities(id),
  lat         double precision,
  lng         double precision,
  active      boolean not null default true
);

create table qr_codes (
  code       text primary key check (code ~ '^[a-z0-9]{4,12}$'),
  partner_id uuid not null references partners(id),
  placement  text not null,
  active     boolean not null default true
);

create table analytics_events (
  id            bigint generated always as identity primary key,
  occurred_at   timestamptz not null default now(),
  type          analytics_type not null,
  session_id    uuid not null,
  experience_id uuid references experiences(id) on delete set null,
  qr_code       text references qr_codes(code)
);

create table admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create index on occurrences (local_date) where not cancelled;
create index on experiences (locality_id, category_id) where status = 'published';
create index on experience_photos (experience_id, sort_order);
create index on analytics_events (type, occurred_at);

-- Genera las fechas concretas de una regla. Se puede repetir sin duplicar.
create function expand_rule(p_rule uuid) returns int
language sql set search_path = public as $$
  with nuevas as (
    insert into occurrences (experience_id, rule_id, local_date, starts_at)
    select r.experience_id, r.id, d::date, (d::date + r.start_time) at time zone g.timezone
    from schedule_rules r
    join experiences e on e.id = r.experience_id
    join localities  l on l.id = e.locality_id
    join regions     g on g.id = l.region_id
    cross join generate_series(r.valid_from::timestamp, r.valid_until::timestamp, interval '1 day') d
    where r.id = p_rule and extract(isodow from d)::smallint = any (r.weekdays)
    on conflict (experience_id, starts_at) do nothing
    returning 1
  ) select count(*)::int from nuevas;
$$;

create function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

-- RLS: sin política, nadie lee ni escribe.
alter table regions           enable row level security;
alter table localities        enable row level security;
alter table categories        enable row level security;
alter table venues            enable row level security;
alter table experiences       enable row level security;
alter table experience_photos enable row level security;
alter table schedule_rules    enable row level security;
alter table occurrences       enable row level security;
alter table partners          enable row level security;
alter table qr_codes          enable row level security;
alter table analytics_events  enable row level security;
alter table admins            enable row level security;

create policy lectura on regions    for select using (true);
create policy lectura on localities for select using (true);
create policy lectura on categories for select using (true);
create policy lectura on venues      for select using (status = 'published');
create policy lectura on experiences for select using (status = 'published' and exists
  (select 1 from venues v where v.id = venue_id and v.status = 'published'));
create policy lectura on experience_photos for select using (exists
  (select 1 from experiences e where e.id = experience_id));
create policy lectura on occurrences for select using (exists
  (select 1 from experiences e where e.id = experience_id));

do $$ declare t text; begin
  foreach t in array array['regions','localities','categories','venues','experiences','experience_photos',
                           'schedule_rules','occurrences','partners','qr_codes','analytics_events','admins'] loop
    execute format('create policy admin_todo on %I for all to authenticated using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

-- Privilegios. En este proyecto las tablas nuevas no se exponen solas a la API: hay que
-- permitir cada operación. RLS decide después qué filas alcanza.
revoke all on all tables in schema public from anon, authenticated, service_role;
grant select on regions, localities, categories, venues, experiences,
                experience_photos, occurrences to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
grant usage on all sequences in schema public to authenticated, service_role;

revoke execute on function expand_rule(uuid), is_admin() from public;
grant execute on function expand_rule(uuid) to authenticated, service_role;
grant execute on function is_admin() to authenticated, service_role;
```

## Lo que se agrega después

| Etapa | Tablas |
|---|---|
| Cuentas de establecimientos | `venue_members` (usuario, establecimiento, rol) y sus políticas |
| Solicitudes de reserva | `booking_requests`, y `capacity` en `occurrences` |
| Contenido traducido | `experience_translations` (experiencia, idioma, título, descripción) |

No se usa PostGIS. Para cientos de puntos alcanza con latitud y longitud. Se incorpora si aparecen búsquedas geográficas sobre miles de fichas.
