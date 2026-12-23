# Requisitos del producto

_Actualizado: 23 de diciembre de 2026_

## El MVP en una frase

Un huésped escanea el QR de su hotel, ve qué experiencias puede reservar en la fecha que elige, con **datos reales y verificados**, y se contacta con el establecimiento en un toque.

El catálogo inicial se concentra en bodegas, cabalgatas, náutica, clases y excursiones, en José Ignacio, La Barra, Manantiales y Garzón. Eventos y restaurantes entran como una selección corta: en eso ya hay competidores con más volumen.

El catálogo lo cargamos nosotros desde un panel interno. Los establecimientos todavía no tienen cuenta.

### Por qué los establecimientos no publican solos al principio

El plan original incluye registro, perfil, capacidad y gestión de reservas para establecimientos. Es la parte más cara de construir y la que menos ayuda a validar:

- Un restaurante no va a mantener un panel de una plataforma sin tráfico. Primero hay que mostrarle visitas.
- Cargar las primeras 30 o 40 fichas a mano enseña qué datos existen de verdad, y evita diseñar un formulario a ciegas.
- Si nadie escanea los QR, ese panel habría sido trabajo perdido.

El modelo de datos ya contempla a los establecimientos, así que sumarles cuentas después no obliga a rehacer nada.

### Por qué no hay solicitudes de reserva propias desde el primer día

El análisis de competidores recomienda incluirlas ya, para los establecimientos sin sistema de reservas. Es razonable, porque medir solicitudes dice más que medir toques. Aun así, la propuesta es empezar con **WhatsApp y un mensaje ya escrito**: experiencia, fecha, personas y un código como `BR-7K2M`.

- El turista hace lo mismo que con un formulario, y el establecimiento responde donde ya responde hoy.
- El código permite preguntarle después cuántas consultas concretó.
- Bruma no guarda datos personales, no envía correos y no queda en el medio si nadie contesta.

Las solicitudes propias son lo primero a construir si el piloto muestra intención de reservar.

## Alcance

### Entra en el MVP

| Id | Requisito | Cómo se comprueba |
|---|---|---|
| R1 | Buscar por localidad, fecha, categoría y nivel de precio | Buscar el 5 de enero en José Ignacio devuelve solo lo que ocurre ese día en ese lugar |
| R2 | Los eventos pasados no aparecen | Un evento de ayer no está en la portada ni en los resultados sin fecha |
| R3 | Ficha con fotos, horario, precio, ubicación y fecha de verificación | Abrir el enlace en otro teléfono muestra lo mismo. Una ficha inexistente responde 404 |
| R4 | Botón de reserva hacia web, WhatsApp o teléfono del establecimiento | El toque abre el destino correcto y queda registrado. En WhatsApp, el mensaje llega con experiencia, fecha, personas y código |
| R5 | Mapa con los mismos filtros que la lista | Lista y mapa muestran la misma cantidad de resultados |
| R6 | QR por hotel y por ubicación física (habitación, recepción) | Escanear abre la localidad del hotel, que se puede cambiar, y suma un escaneo a ese código |
| R7 | Favoritos sin registro, guardados en el teléfono | Siguen ahí después de recargar |
| R8 | Panel interno con acceso restringido para cargar, editar, publicar y archivar | Un usuario sin permiso no puede leer borradores ni escribir, tampoco llamando a la API directamente |
| R9 | Métricas básicas: escaneos, fichas vistas y toques en reservar | Los números del panel coinciden con una prueba manual contada |
| R10 | Usable con una mano en un teléfono | A 390 px de ancho, el primer resultado se ve sin desplazarse |
| R11 | Interfaz en español e inglés | Cambiar el idioma traduce toda la interfaz. Las descripciones pueden quedar en español |

R11 parte de una hipótesis: que una parte importante de los huéspedes no lee español cómodamente. Conviene confirmarla con el primer hotel, junto con la necesidad de portugués.

### Queda para después

| Funcionalidad | Cuándo tiene sentido |
|---|---|
| Solicitudes de reserva dentro de Bruma | Cuando haya toques en "Reservar" y establecimientos dispuestos a responder |
| Cuentas y panel para establecimientos | Cuando al menos 5 pidan editar sus fichas, o cuando la carga manual pase de unas 4 horas semanales |
| Gestión de capacidad | Junto con las solicitudes. Antes, el número sería inventado |
| Integración con Meitre | Tiene una API para socios que [requiere aprobación](https://apis.io/providers/meitre/). Hoy alcanza con enlazar la página de reservas |
| Pagos y comisiones | Después de demostrar que se concretan reservas |
| Reseñas | Con reservas verificables. Nunca inventadas |
| Aplicación móvil | No hay motivo actual. La web se abre desde el QR sin instalar nada |

Los umbrales de 5 establecimientos y 4 horas son puntos de partida nuestros, no datos del mercado.

## Reglas del contenido

1. **Nada ficticio en producción.** El prototipo muestra nombres reales, como Bodega Garzón o La Huella, junto a precios y puntajes inventados. Aunque haya una aclaración al pie, eso no se puede publicar.
2. Una ficha solo se publica con fecha de verificación y fuente. La base de datos lo impide si falta la verificación.
3. Se usan fotos con permiso del establecimiento o propias. Bajar fotos de Instagram no es una opción.
4. Los precios se muestran en la moneda en que cobra el establecimiento, UYU o USD. El filtro usa niveles de 0 (gratis) a 4, porque comparar dos monedas exigiría mantener una cotización.
5. Sin puntajes ni reseñas hasta que sean reales.

## Datos personales

El MVP no pide nombre, correo ni teléfono a los turistas. La medición usa un identificador aleatorio de sesión, sin perfil del usuario.

Al agregar solicitudes de reserva eso cambia. En Uruguay, quien trata datos personales debe [inscribir sus bases ante la URCDP](https://www.dlapiperdataprotection.com/index.html?c=UY&t=law) antes de operar con ellas. Antes de esa etapa hay que confirmar el trámite con un profesional, también para los datos de contacto de establecimientos.
