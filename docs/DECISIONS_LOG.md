# Registro de decisiones

Una entrada por decisión. Si una cambia, se agrega otra nueva que la reemplaza y se marca la anterior.

**Estados:** _Propuesta_ (la recomienda el rol técnico y se puede objetar), _Aceptada_ (la confirmó Francisco), _Reemplazada_.

| Id | Fecha | Decisión | Motivo | Qué se descartó | Revertirla cuesta | Estado |
|---|---|---|---|---|---|---|
| D1 | 23/12/2026 | Conservar el prototipo y evolucionarlo | El diseño y la base técnica sirven. Tipos, pruebas y build están sanos | Empezar de cero. Migrar a Next.js | Alto | Aceptada |
| D2 | 23/12/2026 | MVP con catálogo cargado por nosotros, sin cuentas de establecimientos | Primero hay que demostrar demanda. Ver [requisitos](PRODUCT_REQUIREMENTS.md) | Construir el panel de establecimientos ahora | Bajo | Aceptada |
| D3 | 23/12/2026 | Reservas mediante enlace, WhatsApp o teléfono del establecimiento | Nadie cambia su sistema, y no se piden datos personales | Reservas propias. Integrar Meitre, cuya API requiere aprobación | Bajo | Aceptada |
| D4 | 23/12/2026 | Supabase propio, con migraciones en el repositorio | Control del esquema y salida simple | Lovable Cloud, sin migración automática hacia afuera. FastAPI con un PostgreSQL aparte | Alto después de tener datos | Aceptada: Francisco creó el proyecto `bruma-dev` |
| D5 | 23/12/2026 | Supabase no se conecta a Lovable. Lovable se usa solo para diseño | Que una sola parte cambie las tablas | Que Lovable escriba migraciones | Bajo | Propuesta |
| D6 | 23/12/2026 | Producción en Cloudflare Workers | El build ya apunta ahí. USD 5 por mes | Lovable Pro, desde USD 25 por mes. Un servidor propio con Node | Medio | Propuesta |
| D7 | 23/12/2026 | MapLibre con OpenFreeMap, y MapTiler como respaldo | Sin costo por uso, y cambiar de proveedor es una variable | Google Maps, Mapbox y el servidor público de OSM | Bajo | Propuesta |
| D8 | 23/12/2026 | Guardar cada fecha en `occurrences` | Búsqueda simple, y permite cancelar un día | Calcular las repeticiones en cada consulta | Medio | Propuesta |
| D9 | 23/12/2026 | Filtrar por nivel de precio y mostrar la moneda original | Conviven UYU y USD | Convertir con una cotización | Bajo | Propuesta |
| D10 | 23/12/2026 | Sin datos ficticios, puntajes ni reseñas en producción | Hay nombres de establecimientos reales junto a datos inventados | Publicar con un aviso de "demostración" | No corresponde | Propuesta |
| D11 | 23/12/2026 | Medición propia, sin datos personales | Tres eventos alcanzan y se cruzan por hotel | Google Analytics | Bajo | Propuesta |
| D12 | 23/12/2026 | La documentación va en este repositorio público | Elección de Francisco, avisado de que cualquiera puede leerla | Pasar el repositorio a privado | Lo ya publicado puede haberse copiado | Aceptada |
| D13 | 23/12/2026 | Empezar por experiencias reservables que no son eventos, distribuidas por hoteles | Los competidores locales ya cubren eventos y listados. Ver `COMPETITIVE_ANALYSIS.md` | Una agenda completa de eventos y restaurantes | Bajo | Aceptada |
| D14 | 23/12/2026 | WhatsApp con mensaje y código en el piloto. Solicitudes propias después | Misma acción para el turista, sin guardar datos personales ni construir gestión | Solicitudes propias desde el primer día, como sugiere el análisis de competidores | Bajo | Aceptada |
| D15 | 29/12/2026 | El botón de reserva va directo al establecimiento y el toque se avisa aparte | Si la medición falla, reservar sigue funcionando | Pasar por una redirección `/ir/:id` | Bajo | Propuesta |
