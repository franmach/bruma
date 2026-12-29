# Tareas

_Actualizado: 23 de diciembre de 2026_

Una tarea pasa a "Hecho" solo cuando se comprobó. Los códigos P remiten a los [problemas de la auditoría](TECHNICAL_ARCHITECTURE.md#problemas-encontrados), y los R a los [requisitos](PRODUCT_REQUIREMENTS.md#alcance).

## Bloqueado: depende de Francisco

| Id | Tarea | Destraba |
|---|---|---|
| T2 | Conseguir autorización escrita del primer hotel para colocar los QR. Alcanza con recepción para empezar | Piloto |
| T3 | Confirmar con el hotel cantidad de habitaciones e idiomas de los huéspedes | R11 y metas del piloto |
| T4 | Elegir y registrar el dominio | Imprimir los QR |

## Siguiente: primera sesión

| Id | Tarea | Resuelve |
|---|---|---|
| T12 | Corregir la búsqueda sin tildes. La hace Francisco, con apoyo | P6 |

## Después

| Id | Tarea | Resuelve |
|---|---|---|
| T24 | Guardar favoritos en el teléfono | R7 |
| T25 | Pasar el mapa a MapLibre y corregir los grupos | P9, P12, R5 |
| T26b | Llevar a Supabase Storage las 7 imágenes de portada que siguen en Lovable | P8 |
| T28 | Calcular distancias desde el hotel o la localidad elegida | P10 |
| T29 | Interfaz en inglés | R11 |
| T30 | Sitemap, imágenes al compartir y datos estructurados de eventos | SEO |
| T31 | Desplegar en Cloudflare con el dominio | Piloto |
| T32 | Corregir el README y las reglas del proyecto en `AGENTS.md` | P14, D5 |

## En paralelo, sin código

| Id | Tarea |
|---|---|
| T40 | Armar la planilla de 30 fichas reales, sobre todo bodegas, cabalgatas, náutica y clases, con fuente, fecha de verificación y permiso de fotos |
| T41 | Averiguar la inscripción ante la URCDP antes de guardar datos personales |

## Hecho

| Id | Tarea | Cómo se comprobó |
|---|---|---|
| T0 | Auditoría del prototipo | Código leído, 15 pruebas, tipos, lint, build y recorrido en navegador |
| T0b | Diseño del esquema | Ejecutado con pruebas de fechas y permisos en PostgreSQL embebido |
| T1 | Crear el proyecto en Supabase | `bruma-dev`, activo en São Paulo y sin tablas, visto por el conector |
| T10 | Formatear el código en un commit aparte (P13) | Lint sin errores, mismas pruebas y build |
| T11 | Excluir eventos pasados (P3, R2) | Prueba que fallaba y ahora pasa, y recorrido en navegador |
| T13 | Tolerar parámetros inválidos y responder 404 (P4, P7) | Ídem. `?max=abc` responde 200 y una ficha falsa, 404 |
| T20 | Plegar los filtros en el teléfono (P2, R10) | A 390 y 375 px, el primer resultado empieza antes de los 440 px. Antes quedaba fuera de la pantalla |
| T14 | Crear y aplicar las primeras migraciones | Pruebas de permisos repetidas en `bruma-dev` con cuatro roles. No quedaron datos de prueba |
| T15 | Leer localidades y categorías desde la base | Una localidad agregada en `bruma-dev` apareció en la portada sin tocar código, y se borró. Con la base caída, la app usa la copia fija |
| T23 | Inicio de sesión y panel interno en `/admin` (R8) | Recorrido en navegador a 390 px contra `bruma-dev`: crear, editar, publicar y archivar. Un usuario sin permiso no entra, y la API le rechaza crear y editar. Falta probarlo desplegado |
| T21 | Leer experiencias y fechas desde la base (R1, R2). Las fotos quedan en T26 | Recorrido a 390 y 1280 px con una copia local de la base y seis fichas de prueba: borradores, fichas terminadas y fechas canceladas no aparecen, y el mapa muestra las mismas que la lista |
| T22 | Quitar el catálogo ficticio, los puntajes, la reserva y la publicación simuladas (P1, P5, P11) | Ídem. El mensaje de WhatsApp lleva experiencia, fecha, personas y código. Falta registrar el toque (T27) |
| T26 | Subir fotos desde el panel y mostrarlas en el sitio (R3) | Subir, elegir portada y quitar, en navegador, con PostgreSQL local y un reemplazo simple de Storage. En `bruma-dev` se comprobó que solo un administrador puede subir. Falta la primera subida real |
| T27 | QR por hotel en `/q/:codigo` y medición (R4, R6, R9) | Recorrido con tres teléfonos simulados contra una base local: los números del panel coinciden con el conteo a mano, y el QR descargado se leyó con un lector. Falta escanear uno impreso |
