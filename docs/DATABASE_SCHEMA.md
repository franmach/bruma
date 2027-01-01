# Esquema de la base de datos

_Actualizado: 23 de diciembre de 2026. Estado: aplicado en `bruma-dev`_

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
| Cualquiera, por `scan_qr` y `track_event` | Registrar un escaneo, una ficha vista o un toque. No puede leer nada de eso |

Hay dos controles, y se necesitan los dos. Los **privilegios** (`grant`) dicen qué operaciones puede intentar cada rol sobre una tabla. **RLS** dice sobre qué filas. En `bruma-dev`, las tablas nuevas nacen sin permiso de lectura para la API, así que sin los `grant` la app recibiría "permission denied" aunque las políticas fueran correctas.

Los visitantes no leen ni escriben en `analytics_events`. Solo pueden llamar a dos funciones que registran un evento válido. Alguien podría repetir llamadas para inflar un número, igual que abriendo muchas veces el mismo QR. Se aceptó porque evita guardar una clave secreta en el servidor, y las visitas distintas dejan ver el abuso.

## Qué se probó

El esquema se probó primero en un PostgreSQL embebido (PGlite) y después en `bruma-dev`, con datos de prueba que se deshicieron al terminar:

| Prueba | Resultado |
|---|---|
| Generar enero para una regla de martes y jueves | 8 fechas. Repetirlo agrega 0 |
| Las 17:00 de Uruguay | Se guardan como 20:00 UTC |
| Publicar sin fecha de verificación (solo en PGlite) | Rechazado |
| Enlace de reserva `javascript:` (solo en PGlite) | Rechazado |
| Visitante y usuario común buscan | Ven solo lo publicado, de establecimientos publicados |
| Visitante y usuario común escriben | Rechazado, o sin filas modificadas |
| Administrador lee borradores y escribe | Permitido |
| Visitante consulta códigos QR, métricas o administradores | Rechazado |
| Servidor registra un escaneo | Permitido |
| Cualquier rol de la API vacía una tabla con `truncate` (solo en PGlite) | Rechazado |

El revisor de seguridad de Supabase deja un aviso: un usuario con sesión puede llamar a `is_admin()`. Es intencional, porque las políticas la necesitan, y solo responde si quien pregunta es administrador.

El revisor de rendimiento sugiere índices para claves foráneas y unificar políticas. Con cientos de filas no cambia nada, así que se revisa cuando haya datos reales.

También se probó la API pública con la clave publicable, como lo haría un visitante: lee localidades, categorías y la búsqueda por fecha. Recibe un rechazo al leer códigos QR, métricas o administradores, y al intentar crear, modificar o borrar. La app ya lee de ahí localidades y categorías. Las experiencias siguen siendo las de demostración.

## SQL

El SQL vive en un solo lugar, [`supabase/migrations/`](../supabase/migrations/):

| Archivo | Qué hace |
|---|---|
| `20261223043440_esquema_inicial.sql` | Tablas, índices, funciones, políticas y privilegios |
| `20261223043458_localidades_y_categorias.sql` | 1 región, 8 localidades y 6 categorías |

El número es la versión con que Supabase registró cada migración. Si coincide, no la vuelve a aplicar. **Una migración aplicada no se edita**: para cambiar algo se agrega otra.

## Lo que se agrega después

| Etapa | Tablas |
|---|---|
| Cuentas de establecimientos | `venue_members` (usuario, establecimiento, rol) y sus políticas |
| Solicitudes de reserva | `booking_requests`, y `capacity` en `occurrences` |
| Contenido traducido | `experience_translations` (experiencia, idioma, título, descripción) |

No se usa PostGIS. Para cientos de puntos alcanza con latitud y longitud. Se incorpora si aparecen búsquedas geográficas sobre miles de fichas.

## Guardar una ficha: `save_listing`

El panel guarda el establecimiento, la experiencia y sus horarios con una sola llamada a la función `save_listing(jsonb)`. Es una transacción: si un dato falla, no queda nada a medias.

- Corre con los permisos de quien la llama (`security invoker`), así que RLS sigue decidiendo. No es una puerta trasera.
- Conserva los horarios que no cambiaron, con sus fechas canceladas, y vuelve a generar las demás.
- Una fecha suelta se guarda como una regla que empieza y termina el mismo día.
- El `slug` no cambia al editar, para no romper enlaces compartidos.
- Para publicar, la base exige verificación y fuente. Un evento necesita además una fecha futura.
