-- Datos de referencia que la app necesita para funcionar. No son fichas de prueba.
insert into regions (slug, name) values ('maldonado', 'Maldonado');

-- Coordenadas aproximadas del centro de cada localidad.
insert into localities (region_id, slug, name, lat, lng, sort_order)
select r.id, v.slug, v.name, v.lat, v.lng, v.sort_order
from regions r
cross join (values
  ('jose-ignacio',    'José Ignacio',    -34.834, -54.638, 1),
  ('la-barra',        'La Barra',        -34.913, -54.856, 2),
  ('manantiales',     'Manantiales',     -34.902, -54.824, 3),
  ('punta-del-este',  'Punta del Este',  -34.961, -54.945, 4),
  ('punta-ballena',   'Punta Ballena',   -34.909, -55.043, 5),
  ('maldonado',       'Maldonado',       -34.902, -54.959, 6),
  ('piriapolis',      'Piriápolis',      -34.867, -55.274, 7),
  ('garzon',          'Garzón',          -34.594, -54.548, 8)
) as v (slug, name, lat, lng, sort_order)
where r.slug = 'maldonado';

insert into categories (slug, name, sort_order) values
  ('bodegas',     'Bodegas',     1),
  ('naturaleza',  'Naturaleza',  2),
  ('nautica',     'Náutica',     3),
  ('bienestar',   'Bienestar',   4),
  ('gastronomia', 'Gastronomía', 5),
  ('eventos',     'Eventos',     6);
