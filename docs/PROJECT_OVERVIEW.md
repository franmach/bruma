# Bruma: visión general

_Actualizado: 23 de diciembre de 2026_

## Qué es

Bruma responde una pregunta concreta: **¿qué puedo hacer tal día, en tal lugar?** Reúne experiencias, eventos, bodegas, gastronomía y excursiones del este uruguayo, con fecha, precio, ubicación y una forma directa de reservar.

No es un blog ni un directorio. Un directorio dice qué lugares existen. Bruma tiene que decir qué está disponible en la fecha elegida.

## Dónde está el espacio

Reunir la oferta no alcanza para diferenciarse. Agenda del Este, Punta Vibe y Punta Insider ya ofrecen gratis buena parte de la búsqueda por fecha, zona, categoría o mapa.

Lo menos cubierto son las **experiencias reservables que no son eventos**: bodegas, cabalgatas, náutica, clases y excursiones, con precio, fecha y contacto directo. La propuesta es empezar por ahí y distribuirlas **a través de hoteles**. Las fiestas y los restaurantes quedan como una selección corta. El detalle está en `COMPETITIVE_ANALYSIS.md`.

## Para quién

| Usuario | Qué necesita | Qué le da Bruma |
|---|---|---|
| Turista | Decidir rápido, desde el teléfono, qué hacer hoy o mañana | Búsqueda por fecha y lugar, y un enlace para reservar |
| Establecimiento | Que lo encuentren turistas que ya están en la zona | Publicación gratuita durante la primera etapa |
| Hotel | Responder mejor cuando un huésped pide recomendaciones | Un QR propio, con la ubicación del hotel precargada |

## Dónde

Se empieza por Maldonado: José Ignacio, La Barra, Manantiales, Punta del Este, Punta Ballena, Maldonado, Piriápolis y Garzón. Montevideo, Rocha y Colonia vienen después. Agregar una región consiste en cargar datos, no en cambiar código (ver [DATABASE_SCHEMA](DATABASE_SCHEMA.md)).

## Qué tiene que demostrar la primera versión

Son hipótesis. Ninguna está validada.

| Hipótesis | Cómo se mide |
|---|---|
| Los huéspedes escanean un QR en el hotel | Escaneos por código y por semana |
| Encuentran algo que les interesa | Visitas que abren al menos una ficha |
| Bruma lleva clientes a los establecimientos | Visitas que tocan "Reservar" |
| La oferta se puede mantener al día | Minutos semanales de carga y porcentaje de fichas verificadas en los últimos 14 días |

La última es la que más puede hundir el proyecto. **Un catálogo desactualizado es peor que no tener catálogo**: el huésped que llega a un evento cancelado no vuelve, y el hotel deja de recomendar la plataforma.

## Estado actual

Existe un prototipo navegable hecho en Lovable, con buen diseño y datos ficticios. No tiene base de datos, cuentas ni reservas reales. No está publicado. La auditoría completa está en [TECHNICAL_ARCHITECTURE](TECHNICAL_ARCHITECTURE.md#1-auditoría-del-prototipo).

## Documentos

| Documento | Para qué abrirlo |
|---|---|
| [PRODUCT_REQUIREMENTS](PRODUCT_REQUIREMENTS.md) | Qué entra en el MVP, qué no, y cómo se comprueba |
| [TECHNICAL_ARCHITECTURE](TECHNICAL_ARCHITECTURE.md) | Auditoría, arquitectura y costos técnicos |
| [DATABASE_SCHEMA](DATABASE_SCHEMA.md) | Tablas, relaciones y permisos |
| [DEVELOPMENT_ROADMAP](DEVELOPMENT_ROADMAP.md) | Etapas y plan de la primera sesión |
| [DECISIONS_LOG](DECISIONS_LOG.md) | Qué se decidió y por qué |
| [TASKS](TASKS.md) | Qué sigue, qué está hecho y qué está bloqueado |

`COMPETITIVE_ANALYSIS.md`, `BUSINESS_PLAN.md` y `GO_TO_MARKET.md` se escriben por separado.
