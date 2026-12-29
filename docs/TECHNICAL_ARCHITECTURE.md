# Arquitectura técnica

_Actualizado: 23 de diciembre de 2026. Commit auditado: `4ed1b41`_

## 1. Auditoría del prototipo

Se leyó el código propio completo, se corrieron pruebas, tipos, lint y build, y se recorrió la app en Chromium a 1280 y 390 px. Lovable y GitHub están sincronizados: ambos apuntan al mismo commit.

### Qué tecnologías usa

| Área | Tecnología |
|---|---|
| Lenguaje | TypeScript en modo estricto |
| Interfaz | React 19, Tailwind CSS 4, componentes shadcn/ui sobre Radix |
| Framework | TanStack Start, con renderizado en servidor y rutas por archivo |
| Build | Vite 8 y Nitro. Genera un Worker de Cloudflare |
| Mapa | Leaflet con agrupación de marcadores y teselas de OpenStreetMap |
| Validación | Zod |
| Pruebas | Vitest, 15 pruebas |
| Backend | Ninguno. La base de datos de Lovable no está activada |

### Qué funciona, qué es solo visual y qué falta

| Funciona | Es una simulación | No existe |
|---|---|---|
| Filtros por localidad, fecha, categoría y texto | Las 18 experiencias, escritas en `src/lib/catalog.ts` | Base de datos y cuentas |
| Filtros guardados en la URL, que se pueden compartir | Reserva: muestra una confirmación y no envía nada | Panel interno |
| Mapa con marcadores y vista previa | Publicación: desaparece al recargar | QR por hotel |
| Fichas, galería y copiar enlace | Favoritos: desaparecen al recargar | Medición |
| Validación del formulario de publicación | Puntajes, reseñas y disponibilidad | Sitemap e imágenes al compartir |

Resultado de las comprobaciones: las 15 pruebas pasan, los tipos no tienen errores y el build termina bien. El lint informa 219 errores, todos de formato y corregibles automáticamente.

### Problemas encontrados

Cada uno se reprodujo ejecutando la app o el código, salvo los marcados como "lectura". La tabla describe la auditoría inicial. Ya están resueltos P1, P2, P3, P4, P5, P7, P11 y P13.

| Id | Problema | Impacto | Dónde |
|---|---|---|---|
| P1 | Establecimientos reales con precios y puntajes inventados | Bloquea cualquier publicación | `src/lib/catalog.ts` |
| P2 | En el teléfono, el panel de filtros ocupa toda la primera pantalla y los resultados quedan debajo | Alto: el QR lleva justo a esa pantalla | `src/routes/explorar.tsx` |
| P3 | "Próximos eventos" muestra los del 19, 20 y 21 de diciembre, que ya pasaron | Alto | `src/routes/index.tsx` |
| P4 | `/explorar?max=abc` responde error 500 | Medio: un enlace mal copiado rompe la página | `searchSchema` en `catalog.ts` |
| P5 | Con el precio al máximo dice "Todos los precios", pero oculta lo que cuesta más de $ 5.000 | Medio | `explorar.tsx`, `catalog.ts` |
| P6 | Buscar "piriapolis" sin tilde no encuentra nada | Medio | `filterExperiences` |
| P7 | Una ficha inexistente responde 200 en lugar de 404 | Medio: Google puede indexarla | `experiencia.$id.tsx` |
| P8 | Las 7 fotos viven en el almacenamiento de Lovable y dan 404 fuera de él | Medio: impide alojar la app en otro lado | `src/assets/*.asset.json` |
| P9 | El mapa usa el servidor público de OpenStreetMap | Medio: ver sección 4 | `experience-map.tsx` |
| P10 | La distancia siempre se mide desde José Ignacio | Bajo hoy, alto con QR | `distanceKm` |
| P11 | El total de la reserva se corta en 8 personas | Bajo: desaparece con la simulación | `bookingTotal` |
| P12 | El número de los grupos del mapa aparece descentrado | Bajo | `styles.css` |
| P13 | Archivos con líneas de miles de caracteres (lectura) | Medio: dificulta aprender y revisar cambios | `src/routes`, `src/components/bruma` |
| P14 | El README describe otro proyecto: "Pixel-Perfect Replica" (lectura) | Bajo | `README.md` |

No se pudieron ver las fotos ni las teselas del mapa durante la auditoría: las primeras dependen de Lovable (P8) y el entorno de prueba no tiene acceso a OpenStreetMap.

### Qué se conserva y qué cambia

**Se conserva** la identidad visual, las pantallas, el framework, los filtros en la URL y las reglas de validación. Es una base mejor que empezar de cero.

**Cambia** el origen de los datos, el proveedor del mapa, el alojamiento de fotos y el panel de filtros en el teléfono. Se quitan la reserva simulada, los puntajes y la publicación abierta.

## 2. Arquitectura propuesta

```
Teléfono del turista ── QR ──► /q/abc1
                                  │ registra el escaneo y redirige
                                  ▼
             TanStack Start en Cloudflare Workers
             ├── páginas públicas (renderizadas en servidor)
             ├── /api/evento  registra fichas vistas y toques en reservar
             └── /admin   panel interno
                                  │
                                  ▼
                          Supabase propio
             PostgreSQL + RLS · Auth · Storage (fotos)

Mapa: MapLibre GL JS ◄── estilo y teselas de OpenFreeMap
```

Una sola aplicación y una sola base de datos. Sin microservicios y sin un backend aparte.

| Área | Elección | Por qué |
|---|---|---|
| Frontend | TanStack Start, el actual | Ya renderiza en servidor, que es lo que necesita el SEO. Migrar a Next.js costaría trabajo sin beneficio |
| Backend | Funciones de servidor de TanStack Start | Cumplen el papel de un controlador en .NET. FastAPI agregaría otro lenguaje y otro despliegue |
| Base de datos | PostgreSQL en un proyecto propio de Supabase | SQL estándar, exportable y con permisos por fila |
| Cuentas | Supabase Auth, solo para el equipo en el MVP | Los turistas no se registran |
| Fotos | Supabase Storage | Un servicio menos que administrar. Se suben ya redimensionadas |
| Mapa | MapLibre GL JS con OpenFreeMap | Sin costo por uso. Cambiar de proveedor es cambiar una URL |
| Geolocalización | La del navegador, solo si el usuario toca "Cerca de mí" | Pedir permiso al entrar genera rechazo. El QR ya da la ubicación |
| Correo | Ninguno en el MVP. Resend al agregar solicitudes | El MVP no envía correos |
| Hosting | Cloudflare Workers | El build actual ya apunta ahí |
| Analítica | Tabla propia `analytics_events` | Tres eventos alcanzan, y se cruzan con hotel y ficha por SQL |

## 3. Supabase propio o Lovable Cloud

Es la decisión más difícil de revertir.

| | Supabase propio | Lovable Cloud |
|---|---|---|
| Puesta en marcha | Crear cuenta y configurar | Un clic |
| Quién aplica cambios al esquema | Nosotros, con archivos SQL revisables | Lovable |
| Costo | USD 0 para probar, USD 25/mes en producción | Créditos de Lovable según uso |
| Salida | Es nuestro | Exportar, restaurar y reconfigurar a mano |

[Lovable no ofrece migración automática](https://docs.lovable.dev/integrations/supabase.md) entre las dos opciones, en ningún sentido. Se elige **Supabase propio**. Además, trabajar con SQL directo aprovecha conocimientos que Francisco ya tiene.

**Regla de trabajo:** el esquema lo modifica una sola vía, las migraciones del repositorio, aplicadas con la CLI de Supabase. Supabase no se conecta a Lovable, para que no haya dos partes cambiando las mismas tablas. Lovable queda para iterar el diseño. El bloque que Lovable administra en `AGENTS.md` dice que las migraciones se le piden a él, y eso supone su propia base. Hay que dejar aclarada la excepción cuando se cree el proyecto.

## 4. Mapas

Precios oficiales consultados el 23 de diciembre de 2026, en USD.

| Opción | Gratis por mes | Después | Observación |
|---|---|---|---|
| [Google Maps](https://developers.google.com/maps/billing-and-pricing/pricing?hl=en_US) | 10.000 cargas | 7,00 cada 1.000 | El más conocido, y el más caro al crecer |
| [Mapbox](https://www.mapbox.com/pricing/) | 50.000 cargas | 5,00 cada 1.000 | Buen margen gratuito |
| [MapTiler](https://www.maptiler.com/cloud/plans) | 5.000 sesiones, solo uso no comercial | Plan de 30/mes con 25.000 sesiones | Compatible con MapLibre |
| [OpenFreeMap](https://openfreemap.org/tos/) | Sin tarifa | Sin tarifa | Sin garantía de servicio. Puede discontinuarse sin aviso |
| [Servidor público de OSM](https://operations.osmfoundation.org/policies/tiles/) | Sin tarifa | No aplica | Advierte a servicios comerciales que puede cortar el acceso en cualquier momento |

Se elige **MapLibre con OpenFreeMap**, con la URL del estilo en una variable de entorno. Si falla o se queda corto, se pasa a MapTiler sin tocar el resto del código. El sitio debe seguir siendo útil si el mapa no carga: la lista es la vista principal. Hay que mostrar la atribución a OpenStreetMap.

Para "Cómo llegar" se usa un enlace común a Google Maps, que no tiene costo ni requiere API.

## 5. Costos técnicos mensuales

En USD, sin dominio, impuestos ni horas de trabajo.

| | Desarrollo | Piloto y lanzamiento | Crecimiento |
|---|---|---|---|
| [Supabase](https://supabase.com/pricing.md) | 0 | 25 | 25 más excedentes |
| [Cloudflare Workers](https://developers.cloudflare.com/workers/platform/pricing/index.md) | 0 | 5 | 5 más excedentes |
| Mapa | 0 | 0 | 30 si se pasa a MapTiler |
| [Resend](https://resend.com/pricing.md) | 0 | 0 | 0 hasta 3.000 correos/mes, con tope de 100 por día. Después, 20 |
| **Total** | **0** | **30** | **60 a 80 más excedentes** |

- El plan gratis de Supabase se pausa tras una semana sin uso y no hace copias de seguridad. Sirve para desarrollar, no para un QR impreso.
- El plan gratis de Cloudflare permite 10 ms de CPU por visita. Renderizar en servidor puede superarlo.
- Lovable no es necesario para operar. Su plan gratis no permite dominio propio, y el [plan Pro cuesta desde USD 25/mes](https://docs.lovable.dev/introduction/subscription-plans.md).

## 6. Seguridad

- Permisos por fila (RLS) activos en todas las tablas. Las reglas propuestas ya se probaron, ver [DATABASE_SCHEMA](DATABASE_SCHEMA.md#permisos).
- La clave secreta de Supabase vive solo en el servidor. **Este repositorio es público**: ninguna contraseña, clave secreta ni dato personal puede entrar.
- Los enlaces de reserva aceptan solo `http` y `https`. El destino del botón de reserva sale de la base, nunca de la URL.
- Los códigos QR apuntan a `/q/:codigo`, no a una página fija. Así un QR ya impreso puede cambiar de destino.

## 7. Riesgos técnicos

| Riesgo | Respuesta |
|---|---|
| TanStack Start tiene una comunidad más chica que Next.js, y `nitro` está en versión beta | Versiones fijas y actualizaciones de a una. La lógica de negocio va en `src/lib`, sin depender del framework |
| El proveedor del mapa corta el servicio | Cambiar una variable de entorno |
| Lovable y nosotros editamos lo mismo a la vez | Una sola parte por vez. Lovable trabaja sobre `main` y nosotros con pull requests |
| Los datos envejecen | `verified_at` obligatorio y una lista de fichas vencidas en el panel |

## Panel interno

`/admin` permite cargar, editar, publicar y archivar fichas. Entran solo los usuarios de la tabla `admins`.

| Archivo | Qué hace |
|---|---|
| `src/routes/admin*.tsx` | Pantallas: ingreso, lista y ficha |
| `src/components/bruma/listing-editor.tsx` | Formulario |
| `src/lib/listing.ts` | Reglas de validación, compartidas por el navegador y el servidor |
| `src/lib/admin.ts` | Funciones de servidor. Cada una comprueba el permiso |
| `src/lib/admin-session.server.ts` | Sesión en cookies `httpOnly`, que el JavaScript de la página no puede leer |

El permiso se controla en tres lugares: la ruta (comodidad), la función de servidor y RLS en la base. El último es el que protege aunque alguien llame a la API directamente.

## Catálogo público

`src/lib/public-listings.ts` lee en el servidor todas las fichas publicadas con sus fechas de los próximos 180 días. La búsqueda filtra esa lista en el navegador, así que la lista y el mapa comparten el mismo resultado.

- **Alcanza para el MVP.** Con cientos de fichas conviene pasar el filtro por fecha a la base.
- Una ficha que tuvo fechas y ya no tiene próximas deja de mostrarse. Una actividad sin ningún horario se muestra como "Fecha a coordinar", pero no aparece al buscar por fecha.
- Si la base no responde, la portada sigue visible, la búsqueda avisa y la ficha responde 500. Un 404 haría que los buscadores borren la página.
- El precio se filtra por nivel, porque hay precios en pesos y en dólares.
- Mientras una ficha no tenga foto con permiso, se muestra el ícono de su categoría. Una imagen ilustrativa parecería una foto del lugar.

## Fotos

Se guardan en Supabase Storage, en el espacio `fotos`. Cualquiera puede ver una foto con su dirección, pero solo un administrador puede subirla o borrarla.

1. El navegador la achica a 1600 px como máximo y la convierte a JPEG (`src/lib/photos.ts`). Así pesa menos y pierde los datos ocultos, como el lugar donde se sacó.
2. La función `uploadPhoto` (`src/lib/admin-photos.ts`) comprueba permiso, tamaño y que el contenido sea un JPEG.
3. `experience_photos` guarda la dirección, la descripción y quién la autorizó. Ese crédito es obligatorio y se muestra en la ficha.

Cada ficha admite 8 fotos. La primera es la portada.

## QR y medición

1. El QR abre `/q/codigo`. El servidor registra el escaneo, recuerda el código durante un día y lleva a la búsqueda en la localidad del hotel.
2. Al abrir una ficha o tocar en reservar, el navegador avisa a `/api/evento` con `sendBeacon`, que termina de enviarse aunque el teléfono salte a WhatsApp.
3. `/admin/numeros` muestra escaneos, visitas, fichas vistas y toques por QR, y los códigos de las consultas por WhatsApp.

- **Sin datos personales.** Una visita es un número al azar que vence en un día.
- **No cuentan** las vistas previas de WhatsApp ni los buscadores.
- **El botón de reserva va directo al establecimiento.** Se descartó pasar por `/ir/:id`: si la medición o la base fallan, reservar sigue funcionando.
- Los QR se descargan desde `/admin/hoteles`. Antes de imprimirlos hay que tener dominio y configurar `VITE_SITE_URL`.
