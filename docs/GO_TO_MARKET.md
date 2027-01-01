# Estrategia de lanzamiento en Maldonado

Versión 1, 23 de diciembre de 2026. Complementa a [BUSINESS_PLAN.md](BUSINESS_PLAN.md). Los mensajes de este documento son modelos: no se envió ninguno.

## 1. La decisión principal

**No lanzar Bruma al público esta temporada.** El prototipo tiene experiencias, precios, puntajes y disponibilidad ficticios, y la temporada ya empezó. Un huésped que escanee un QR y encuentre una cabalgata inventada perjudica a Bruma y al hotel.

Lo que sí conviene hacer en febrero es un piloto pequeño con oferta real. Si se pierde esta ventana, los próximos datos de temporada alta llegan un año después.

| Etapa            | Fechas                               | Objetivo                                                      | Condición para avanzar                         |
| ---------------- | ------------------------------------ | ------------------------------------------------------------- | ---------------------------------------------- |
| 0. Escuchar      | 24/12/2026 al 31/01/2027             | Registrar qué preguntan los huéspedes                         | 100 preguntas anotadas                         |
| 1. Piloto        | 1 al 28/02/2027                      | 30 experiencias reales, 1 hotel, antes de Carnaval (8 y 9/02) | 10 % de escaneo y 10 % de toques en "Reservar" |
| 2. Beta          | 20 al 28/03/2027 (Semana de Turismo) | Probar el producto con carga de establecimientos              | 10 establecimientos publican                   |
| 3. Incorporación | Abril a octubre de 2027              | Llegar a 60 establecimientos y 4 hoteles                      | 80 % de las fichas revisadas en 30 días        |
| 4. Lanzamiento   | 1/11/2027                            | Temporada 2027-28 completa, gratuita                          | Informe de resultados en abril de 2028         |
| 5. Primer cobro  | Desde junio de 2028                  | Preventa del plan de temporada                                | 15 de cada 100 aceptan                         |

Las fechas de la etapa 2 dependen de que el MVP esté listo. Si no llega, la beta pasa a las vacaciones de julio y la etapa 4 se mantiene.

## 2. Zona y catálogo inicial

**Foco:** experiencias que se pueden reservar y no son fiestas. Los sitios de agenda locales ya cubren bien los eventos ([análisis de competidores](COMPETITIVE_ANALYSIS.md)). Bruma incluye una selección corta con enlaces oficiales, para que una fecha no se vea vacía.

**Recomendación:** empezar por José Ignacio, La Barra, Manantiales y Punta del Este. Garzón entra por sus bodegas. Piriápolis, Punta Ballena y Maldonado se suman en la etapa 3.

Un catálogo chico y completo sirve más que uno grande con huecos. Para cualquier fecha del piloto, la búsqueda debe mostrar al menos cinco opciones reales.

| Categoría                                    | Meta del piloto | Meta al lanzamiento |
| -------------------------------------------- | --------------- | ------------------- |
| Bodegas y olivares                           | 7               | 12                  |
| Actividades al aire libre, náuticas y clases | 12              | 22                  |
| Restaurantes con una propuesta especial      | 4               | 12                  |
| Cultura                                      | 4               | 9                   |
| Eventos seleccionados                        | 3               | 5 organizadores     |

De los restaurantes interesa la propuesta especial (una noche de fuegos, una degustación, música en vivo). Las mesas comunes ya las resuelve Meitre.

## 3. Hoteles

### Qué se ofrece

- Un QR por hotel que abre Bruma con la ubicación cargada.
- Sin costo, sin instalación y sin exclusividad.
- Un resumen mensual: escaneos, categorías más vistas y toques en "Reservar". Sin datos personales de huéspedes.

### Qué se pide

- Autorización por escrito para colocar el material.
- Una persona de contacto.
- La cantidad de estadías por mes, para calcular el porcentaje de escaneo.
- Que recepción mencione Bruma cuando un huésped pregunte qué hacer.

El acuerdo debe decir que Bruma es un producto independiente, que el hotel no adquiere derechos sobre él y que cualquiera de las partes puede terminarlo con 30 días de aviso.

### Cómo conseguir que el QR se use

Los datos disponibles son limitados. Un estudio de 7,4 millones de escaneos en 52 marcas hoteleras encontró que los códigos en habitaciones y menús se usan más que los de wifi, fidelidad u opiniones [1]. Muy pocos códigos concentran casi todo el uso. El 10 % de escaneo del plan es un supuesto.

1. **Prometer algo concreto.** "¿Qué hacer hoy en José Ignacio?" funciona mejor que "Descubrí Bruma".
2. **Ubicarlo donde surge la pregunta:** mesa de luz, recepción, desayuno y tarjeta de la llave.
3. **Usar un código distinto por ubicación** (uno por lugar, desde `/admin/hoteles`), para saber cuál sirve.
4. **Dar a recepción un enlace para enviar por WhatsApp.** Puede rendir más que el papel.
5. **Mostrar resultados sin pedir registro** ni aviso previo a pantalla completa.

**Si solo se permite en recepción.** El piloto sirve igual, pero mide otra cosa: qué pasa cuando alguien pregunta y el personal ofrece el código. Hacen falta tres cambios:

- Anotar cuántos huéspedes preguntan qué hacer y calcular escaneos ÷ preguntas. El escaneo sobre estadías se registra, pero no se compara con la meta del 10 %, que supone QR en habitaciones.
- Colocar el código donde se vea sin preguntar (mostrador y zona de espera) y con su propio código.
- No proyectar el resultado a otros hoteles. Depende de quién atiende y de cuánto lo recomienda.

La recepción también es un espacio del hotel, así que hace falta la misma autorización por escrito.

Texto para la tarjeta:

> **ES** ¿Qué hacer hoy en José Ignacio? Bodegas, cabalgatas, música y más, por fecha.
> **PT** O que fazer hoje em José Ignacio? Vinícolas, cavalgadas, música e mais, por data.
> **EN** What's on in José Ignacio today? Wineries, horse riding, live music and more, by date.

### Después del primer grupo

Sumar al menos dos hoteles ajenos al grupo antes del lanzamiento. Demuestra que Bruma es independiente. También conviene probar con dos inmobiliarias o administradores de alquileres: el 73 % de los visitantes al país no se aloja en hotel ([plan de negocio, sección 2](BUSINESS_PLAN.md#2-mercado)).

## 4. Establecimientos

### Orden de contacto

1. **Bodegas.** Reciben visitas con reserva y funcionan fuera del verano.
2. **Cabalgatas, náutica y surf.** Muchos venden por WhatsApp, y ahí una ficha por fecha agrega más valor.
3. **Restaurantes con propuestas especiales.** Son más visibles, pero algunos ya completan sus mesas en temporada.
4. **Organizadores de eventos.** Van últimos. Ya tienen ticketeras y sitios de agenda que los difunden, así que alcanza con enlazar una selección.

### Cómo trabajar cada contacto

1. Preparar la ficha con información pública y mostrarla como borrador. **No publicar sin aprobación.**
2. Enviar el primer mensaje por el canal que el negocio usa para reservas.
3. A los cinco días hábiles, un solo recordatorio.
4. Visitar en persona a los diez prioritarios, fuera del horario de servicio y lejos de fin de año.
5. Pedir aprobación escrita de textos, precios y fotos.
6. Confirmar la información una vez por mes.

Meta: de 60 contactos, 25 responden y 15 publican. Es un supuesto; con los primeros 20 se corrige.

### Contactos públicos

Antes de escribir hay que confirmar el dato. La columna "Origen" indica qué tan confiable es:

- **Propio:** figura en el sitio del establecimiento.
- **INAVI:** listado oficial del Instituto Nacional de Vitivinicultura [2].
- **Tercero:** figura en otra guía y puede estar mal o desactualizado.

**Bodegas**

| Establecimiento              | Zona             | Contacto                                                        | Origen                     |
| ---------------------------- | ---------------- | --------------------------------------------------------------- | -------------------------- |
| Alto de la Ballena           | Ruta 12 km 16,4  | visitas@altodelaballena.com · +598 94 410 328                   | Propio [3]                 |
| Viña Edén                    | Pueblo Edén      | WhatsApp +598 92 552 300 · info@vinaeden.com                    | Propio [4] e INAVI (email) |
| Bodega Oceánica José Ignacio | Ruta 9 km 157    | +598 97 380 611 · visitas@ojoseignacio.com · reserva por Meitre | Propio [5] e INAVI (email) |
| Bodega Garzón                | Garzón           | +598 4224 1759 · info@bodegagarzon.com                          | Propio [6] e INAVI (email) |
| Cerro del Toro               | Piriápolis       | info@cerrodeltoro.uy · +598 92 703 314                          | INAVI                      |
| Cava de las Ánimas           | Nueva Carrara    | cavadelasanimas@gmail.com · +598 98 846 603                     | INAVI                      |
| Cofradía de la Sierra        | Sierra de Carapé | cofradiadelasierra@gmail.com · +598 95 638 910                  | INAVI                      |

**Actividades**

| Establecimiento                                                          | Qué ofrece                          | Contacto                                                     | Origen                        |
| ------------------------------------------------------------------------ | ----------------------------------- | ------------------------------------------------------------ | ----------------------------- |
| Haras Godiva                                                             | Cabalgatas, José Ignacio            | info@harasgodiva.com · +598 99 100 057                       | Propio [7]                    |
| Estancia Vik                                                             | Cabalgatas y polo, José Ignacio     | info@estanciavik.com · +598 9460 5212                        | Tercero [8]                   |
| Crucero Samoa                                                            | Isla Gorriti, Isla de Lobos y pesca | Formulario en crucerosamoa.com · @crucerosamoapde            | Propio [9]                    |
| Consorcio Isla Gorriti                                                   | Traslado a Isla Gorriti             | +598 98 244 977                                              | Intendencia de Maldonado [10] |
| Calypso Charters                                                         | Paseos en barco                     | calypso.com.uy                                               | Intendencia de Maldonado [10] |
| Oceanía Catamarán                                                        | Paseos en catamarán                 | @oceania.uy                                                  | Intendencia de Maldonado [10] |
| Barcos del Este                                                          | Náutica y pesca, Piriápolis         | barcosdeleste.com.uy                                         | Intendencia de Maldonado [10] |
| Escuela de Kite y Windsurf Laura                                         | Laguna Garzón, ruta 10 km 190       | Sin contacto publicado; ir en persona                        | Directorio IKO [11]           |
| La Barra Surf, Bagus, Escuelita de Surf Manantiales, Los Dedos, La Brava | Clases de surf                      | Sin contacto en la guía; buscar en Instagram o ir a la playa | Tercero [12]                  |

**Restaurantes**

| Establecimiento          | Zona         | Contacto                                                       | Origen       |
| ------------------------ | ------------ | -------------------------------------------------------------- | ------------ |
| Parador La Huella        | José Ignacio | info@paradorlahuella.com · +598 4486 2279 · reserva por Meitre | Propio [13]  |
| La Susana                | José Ignacio | info@lasusana.com · +598 95 192 555 · reserva por Meitre       | Propio [14]  |
| Mostrador Santa Teresita | José Ignacio | +598 4486 2861 · @santa.teresita                               | Tercero [15] |
| Solera                   | José Ignacio | +598 4486 2167 · @soleravinosytapas                            | Tercero [15] |
| Marismo                  | José Ignacio | +598 4486 2273                                                 | Tercero [15] |
| Juana Cocina             | José Ignacio | +598 4486 2639 · @juanacocinabar                               | Tercero [15] |

**Eventos y cultura**

| Organizador o sede                                              | Qué sumar                                                   | Cómo                                                                          |
| --------------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------- |
| MACA, Fundación Pablo Atchugarry (Manantiales)                  | Museo y espectáculos                                        | Sitio macamuseo.org                                                           |
| Música en el Faro (José Ignacio)                                | Conciertos gratuitos del 4, 11 y 18 de febrero de 2027 [16] | Contactar a las sedes: La Huella, Pavilion Vik y Fundación Cervieri Monsuárez |
| José Ignacio International Film Festival                        | Del 23 al 31 de enero de 2027 [16]                          | Buscar contacto en su sitio                                                   |
| Festival Internacional de Jazz de Punta del Este                | Del 4 al 11 de enero de 2027 [16]                           | Buscar contacto en su sitio                                                   |
| Fiestas en Open Park, Cipriani, Narbona, Manantiales 104 y MACA | Ficha con enlace a la ticketera oficial [17]                | Sin acuerdo previo solo se publican datos básicos y el enlace                 |

Las fechas de enero llegan antes del piloto. Sirven para ver cómo cambia la demanda, no para publicarlas.

**Medios y aliados**

| Quién                                                        | Contacto                                                 | Para qué                                                   |
| ------------------------------------------------------------ | -------------------------------------------------------- | ---------------------------------------------------------- |
| Agenda del Este                                              | info@agendadeleste.com · WhatsApp +598 95 500 346 [18]   | Es competidor y posible aliado: acepta eventos de terceros |
| Estilo Punta                                                 | contacto@estilopunta.com · WhatsApp +598 95 691 780 [16] | Nota de lanzamiento en noviembre de 2027                   |
| Liga de Punta del Este y Centro de Hoteles de Punta del Este | No encontramos un email público vigente                  | Presentación institucional con los datos del piloto        |
| Dirección de Turismo de Maldonado                            | Por los canales de maldonado.gub.uy                      | Listados de operadores habilitados y difusión              |

## 5. Modelos de mensajes

Reglas para todos:

- Personalizar la primera línea con algo real del negocio.
- No prometer clientes, ventas ni posiciones.
- No nombrar hoteles sin su permiso escrito.
- Decir que Bruma está en etapa inicial.
- Si alguien pide no recibir más mensajes, borrarlo de la lista. La Ley 18.331 le da derecho a pedir el retiro de sus datos [19].

### Email a un establecimiento

> **Asunto:** Invitación a sumar [NOMBRE] a Bruma, sin costo
>
> Hola, [NOMBRE DE LA PERSONA O "equipo de X"]:
>
> Soy Francisco y estoy creando Bruma, una plataforma para que quienes visitan Maldonado encuentren qué hacer según la fecha y el lugar donde están. Les escribo porque [DETALLE REAL, por ejemplo: "las visitas con degustación entre semana"] es lo que muchos visitantes buscan y no siempre encuentran.
>
> Queremos darles visibilidad y acercarles clientes. En esta primera etapa los invitamos a participar gratis:
>
> - Armamos la ficha con ustedes y no se publica nada sin su aprobación.
> - Las reservas siguen llegando por el canal que ya usan.
> - No hay comisión, contrato de permanencia ni exclusividad.
>
> Estamos empezando, así que todavía no puedo prometerles un volumen de reservas. Sí les voy a compartir cuántas personas vieron la ficha y cuántas tocaron "Reservar".
>
> ¿Les puedo enviar un borrador de la ficha para que lo vean?
>
> Gracias,
> Francisco
> Bruma · [TELÉFONO] · [ENLACE]
>
> Si prefieren no recibir más mensajes, me avisan y los borro de la lista.

### Recordatorio, cinco días hábiles después

> **Asunto:** Re: Invitación a sumar [NOMBRE] a Bruma, sin costo
>
> Hola, [NOMBRE]:
>
> Les dejo el borrador de la ficha de [NOMBRE]: [ENLACE PRIVADO]. No está publicada.
>
> Si les interesa, alcanza con que me respondan "sí" y qué cambiarían. Si no es el momento, no les vuelvo a escribir.
>
> Francisco

### Mensaje de Instagram

> Hola, ¿cómo están? Soy Francisco, de Bruma. Estamos armando una plataforma para que los turistas encuentren qué hacer en Maldonado por fecha y zona, y me gustaría sumar [EXPERIENCIA CONCRETA]. En esta primera etapa es gratis y las reservas les siguen llegando a ustedes. ¿A qué mail o WhatsApp les puedo mandar un borrador de la ficha?

### WhatsApp a un operador

> Hola, soy Francisco, de Bruma. Estamos armando una guía con reservas para visitantes de Maldonado y quisiera incluir sus [CABALGATAS / CLASES / PASEOS]. Es gratis en esta etapa y el cliente les escribe directo a ustedes. ¿Me confirman días, horarios y precio actual? Les paso la ficha para aprobar antes de publicarla.

### Email a un organizador de eventos

> **Asunto:** [EVENTO] en la agenda de Bruma
>
> Hola, [NOMBRE]:
>
> Soy Francisco, de Bruma, una plataforma nueva para encontrar qué hacer en Maldonado por fecha. Quisiera incluir [EVENTO] del [FECHA] con un enlace a su venta oficial de entradas.
>
> Publicarlo no tiene costo y no vendemos entradas. Necesito que me confirmen horario, lugar, edad mínima, enlace de compra y una foto que podamos usar.
>
> ¿Me lo pueden enviar antes del [FECHA]?
>
> Gracias,
> Francisco

### Propuesta a un hotel

> **Asunto:** Piloto sin costo para ayudar a sus huéspedes a elegir qué hacer
>
> Hola, [NOMBRE]:
>
> En recepción se repite una pregunta: "¿qué podemos hacer hoy?". Estoy creando Bruma para responderla con oferta real, ordenada por fecha y cercanía.
>
> Les propongo un piloto de cuatro semanas:
>
> - Un QR propio que abre Bruma con la ubicación del hotel, en recepción y, si les parece bien, en las habitaciones.
> - El material impreso, sin costo.
> - Un informe al terminar: escaneos, qué buscaron y qué experiencias les interesaron, sin datos personales.
>
> Necesito su autorización para colocarlo, una persona de contacto y la cantidad de estadías del período. No hay costo ni exclusividad, y pueden terminarlo cuando quieran.
>
> Bruma es un proyecto independiente en etapa inicial. El objetivo del piloto es medir si les sirve a sus huéspedes.
>
> ¿Podemos reunirnos 20 minutos la semana del [FECHA]?
>
> Francisco · [TELÉFONO]

### Propuesta a un creador de contenido

> Hola, [NOMBRE]. Soy Francisco, de Bruma, una plataforma para encontrar qué hacer en Maldonado. Me gustó [PUBLICACIÓN CONCRETA]. Quisiera proponerte un recorrido de un día por [2 O 3 EXPERIENCIAS], coordinado con los lugares, para que muestres tu opinión sincera. La publicación tendría que indicar que es una colaboración. ¿Me pasás tus tarifas y estadísticas de público de Uruguay, Argentina y Brasil?

### Respuestas a dudas frecuentes

| Duda                                      | Respuesta                                                                                                           |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| "¿Cuánto cuesta después?"                 | "Publicar la ficha va a seguir siendo gratis. Más adelante habrá opciones pagas, y nadie pasa a una sin aceptarla." |
| "Ya estoy en Agenda del Este o Instagram" | "Está bien, no hay que dejar nada. Bruma suma la llegada desde hoteles y un camino directo a su reserva."           |
| "Ya uso Meitre"                           | "Perfecto, el botón lleva a su Meitre."                                                                             |
| "¿Cuántos clientes me van a mandar?"      | "Todavía no lo sé. Le comparto los números reales todos los meses."                                                 |
| "No tengo tiempo"                         | "Con días, precio y cinco fotos lo armo yo. Usted solo aprueba."                                                    |

## 6. Captación de turistas

### Búsquedas (canal principal a mediano plazo)

1. **Una página por localidad y categoría**, con datos propios: "Bodegas en José Ignacio", "Cabalgatas en Maldonado".
2. **Páginas por momento:** "Qué hacer en José Ignacio con lluvia", "con niños", "este fin de semana". Van después de las de actividades, porque los sitios de agenda ya compiten por esas búsquedas. Solo si tienen al menos cinco opciones vigentes.
3. **Fichas con datos estructurados** de evento y negocio local, para que los buscadores entiendan fecha, precio y lugar.
4. **Versión en portugués** de las diez páginas con más visitas, traducida por una persona.
5. **Enlaces desde los establecimientos y hoteles** que participan.

Las páginas deben estar publicadas en agosto de 2027 para que los buscadores tengan tiempo de incorporarlas antes de noviembre. No publicar cientos de páginas vacías por combinación de filtros.

### Instagram

| Día             | Contenido                                      |
| --------------- | ---------------------------------------------- |
| Lunes           | Una experiencia, con precio y cómo llegar      |
| Jueves          | "Qué hacer este fin de semana", cinco opciones |
| Sábado          | Historias con lo que pasa hoy                  |
| Una vez por mes | Quién está detrás de un establecimiento        |

El jueves es la publicación que más representa a Bruma. Si solo hay tiempo para una, es esa. Cada una enlaza a su página en Bruma, no al inicio.

### Creadores

Empezar con tres a cinco creadores chicos con público en Uruguay, Buenos Aires o Porto Alegre. Pagar o canjear por contenido que Bruma pueda reutilizar. Medir con un enlace propio y no repetir con quien no traiga visitas.

### Publicidad paga

No invertir antes del lanzamiento. Entre noviembre y enero de la primera temporada, hacer una prueba de US$ 300 en Instagram con tres anuncios, dirigida a personas que ya están en Maldonado. Continuar solo si el costo por toque en "Reservar" es menor a US$ 1,50. Ese umbral es un supuesto: no encontramos costos de referencia para turismo en Uruguay.

### Presupuesto de marketing, año 1, escenario intermedio

| Concepto                                 | US$       |
| ---------------------------------------- | --------- |
| Fotografía propia de 15 experiencias     | 700       |
| Creadores                                | 500       |
| Prueba de anuncios                       | 300       |
| Traducción al portugués                  | 250       |
| Impresos para establecimientos y reserva | 250       |
| **Total**                                | **2.000** |

El material de los hoteles se cuenta aparte, a US$ 60 por hotel.

## 7. Alianzas

| Aliado                                        | Qué recibe                               | Qué aporta                              | Cuándo             |
| --------------------------------------------- | ---------------------------------------- | --------------------------------------- | ------------------ |
| Inmobiliarias y administradores de alquileres | Un enlace para la bienvenida del huésped | Acceso a quienes no van a hotel         | Octubre de 2027    |
| Rutas de vino e INAVI                         | Fichas de enoturismo por fecha           | Contactos y credibilidad                | Abril de 2027      |
| Medios locales                                | Datos sobre qué buscan los turistas      | Difusión y enlaces                      | Noviembre de 2027  |
| Intendencia y Liga de Punta del Este          | Información ordenada de la oferta        | Listados y respaldo institucional       | Después del piloto |
| Transporte y traslados                        | Ficha propia                             | Resuelve cómo llegar a bodegas sin auto | Temporada 2028-29  |

## 8. Métricas

| Métrica                 | Cálculo                                      | Meta del piloto |
| ----------------------- | -------------------------------------------- | --------------- |
| Escaneo                 | Escaneos únicos ÷ estadías del hotel         | 10 %            |
| Intención               | Usuarios que tocan "Reservar" ÷ usuarios     | 10 %            |
| Consultas               | Consultas por WhatsApp con código ÷ usuarios | 3 %             |
| Búsquedas sin resultado | Búsquedas con cero opciones ÷ total          | Menos de 10 %   |
| Catálogo vigente        | Fichas revisadas en 30 días ÷ fichas         | 90 %            |
| Respuesta comercial     | Establecimientos que responden ÷ contactados | 40 %            |

La métrica principal del piloto es la cantidad de **toques en "Reservar" y consultas por WhatsApp por semana**. No se presentan como reservas, porque Bruma no ve lo que pasa después del enlace. Cuando existan solicitudes propias, la métrica pasa a ser solicitudes confirmadas. Los seguidores de Instagram no son una métrica de avance.

Con pocas estadías los porcentajes varían mucho. Para leer el escaneo hacen falta al menos 200 estadías; con menos, usarlo solo como orientación.

## 9. Próximas dos semanas

| Fecha          | Tarea                                                                                       | Resultado                                  |
| -------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Desde el 24/12 | Anotar cada pregunta de huéspedes: fecha, tema, zona, idioma y si se resolvió. Sin nombres. | Planilla con 100 preguntas al 10/01        |
| 28 al 30/12    | Pedir al hotel la reunión para el piloto                                                    | Fecha confirmada                           |
| 2 al 6/01      | Elegir las 30 experiencias según las preguntas                                              | Lista con contacto confirmado              |
| 4 al 8/01      | Contactar a los primeros 10: bodegas y actividades                                          | 5 respuestas                               |
| 7 al 10/01     | Cargar las primeras 10 fichas aprobadas según el plan de desarrollo                         | 10 fichas listas para el piloto de febrero |

Si el hotel no autoriza el QR, el piloto se hace con un enlace propio en Instagram y con los establecimientos. Se pierde la medición de escaneo, pero no la de interés.

## Fuentes

Consultadas el 23/12/2026.

1. [Lodging Magazine, uso de códigos QR en hoteles](https://lodgingmagazine.com/what-hotel-guests-actually-scan-new-data-on-qr-code-use-in-hospitality/)
2. [INAVI, enoturismo en Maldonado](https://www.inavi.com.uy/enoturismo/maldonado/)
3. [Alto de la Ballena, visitas](https://www.altodelaballena.com/visitenos/)
4. [Viña Edén](https://www.vinaeden.com/)
5. [Bodega Oceánica José Ignacio](https://ojoseignacio.com)
6. [Bodega Garzón](https://www.bodegagarzon.com)
7. [Haras Godiva, contacto](https://harasgodiva.com/pages/contact)
8. [José Ignacio Online, cabalgatas](https://joseignacio-online.com/horse-riding/)
9. [Crucero Samoa](https://www.crucerosamoa.com)
10. [Intendencia de Maldonado, turismo náutico](https://maldonado.gub.uy/sites/default/files/2024-02/Folleto%20Turismo%20N%C3%A1utico%20y%20de%20Cruceros.pdf). Folleto de 2024.
11. [IKO, Escuela de Kite y Windsurf Laura](https://www.ikointl.com/de/zentre/uruguay/maldonado/escuela-de-kite-y-windsurf-laura)
12. [Urubus, escuelas de surf en Punta del Este](https://urubus.com.uy/blog/mejores-escuelas-de-surf-en-punta-del-este/)
13. [Parador La Huella](https://www.paradorlahuella.com/)
14. [La Susana](https://www.lasusana.com)
15. [SettleProp, restaurantes de José Ignacio](https://settleproprealty.com/saboresdeuruguay). El teléfono que publica para La Susana no coincide con el del sitio propio, así que hay que verificar todos.
16. [Estilo Punta, agenda del verano 2027](https://estilopunta.com/que-hacer-en-punta-del-este-en-el-verano-2027-la-agenda-de-eventos-de-diciembre-a-marzo/)
17. [La Nación, fiestas en Punta del Este 2027](https://www.lanacion.com.ar/que-sale/solomun-rufus-du-sol-black-coffee-fiestas-punta-del-este-verano-2027-ano-nuevo-precios-entradas-djs-nid21122026/)
18. [Agenda del Este](https://agendadeleste.com/)
19. [Ley 18.331 de protección de datos personales](https://impo.com.uy/bases/leyes/18331-2008)
