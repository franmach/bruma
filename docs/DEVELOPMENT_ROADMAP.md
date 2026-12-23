# Plan de desarrollo

_Actualizado: 23 de diciembre de 2026_

## El calendario manda

La temporada alta ya empezó. Construir las diez etapas en orden llevaría a lanzar con la temporada terminada y sin haber aprendido nada de ella.

El objetivo es tener **un hotel con QR reales antes de Carnaval**, que es el 8 y 9 de febrero de 2027. La Semana de Turismo, del 22 al 28 de marzo, sirve como segunda prueba. Lo aprendido define qué construir durante el invierno para llegar completos a la temporada siguiente.

Es un objetivo, no una promesa. Depende de las horas semanales disponibles y de conseguir contenido real.

## Etapas

Se reordenan las diez originales: lo que valida con turistas va primero, y lo que automatiza el trabajo de establecimientos va después.

| Etapa | Entrega | Está terminada cuando |
|---|---|---|
| **0. Auditoría** | Estos documentos | Hecha |
| **1. Base sana** | Errores del prototipo corregidos y proyecto Supabase creado | P2 a P7 tienen prueba que falla antes y pasa después. El esquema corre en Supabase |
| **2. Catálogo real** | La app lee de la base. Panel interno para cargar fichas | Se carga una ficha desde un teléfono y aparece en la búsqueda sin tocar código |
| **3. QR y medición** | `/q/:codigo`, `/ir/:id` y métricas | Un recorrido con un QR impreso queda registrado completo |
| **4. Piloto** | Dominio, despliegue, mapa nuevo, inglés y 30 fichas verificadas | Un hotel tiene los QR colocados |
| **5. Decidir** | Revisión de resultados después de Carnaval | Se elige qué sigue con datos |
| **6. Establecimientos** | Cuentas, publicación propia y moderación | Un establecimiento publica un evento sin ayuda |
| **7. Solicitudes** (pasa antes que la 6 si el piloto muestra intención de reservar) | Pedidos de reserva y correos | Una solicitud llega, se responde y el turista se entera |
| **8. Expansión** | Más hoteles y regiones. Pagos solo si hay reservas | Se agrega una región sin cambiar código |

**El trabajo más lento no es el código.** Es conseguir 30 fichas con datos correctos, fotos con permiso y alguien que las mantenga. Puede empezar ya, en paralelo, con una planilla que tenga las mismas columnas que `experiences`.

### Criterio para seguir después del piloto

Conviene fijarlo antes de ver los números, para no interpretarlos a favor. Son propuestas para decidir, no datos del mercado. La primera coincide con la del análisis de competidores.

| Medida | Seguimos si | Revisamos si |
|---|---|---|
| Habitaciones ocupadas que escanean | Al menos 10 % | Menos de 3 % |
| Visitas con QR que tocan "Reservar" | Al menos 10 % | Menos de 3 % |
| Consultas que el establecimiento confirma haber concretado | Alguna, en al menos 3 establecimientos | Ninguna |
| Tiempo semanal para mantener el catálogo | Menos de 4 horas | Más de 8 |

**Si el QR queda solo en recepción**, la primera medida cambia, porque no todos los huéspedes pasan por ahí ni lo ven igual. En ese caso se cuentan los escaneos por semana contra los check-in de esa semana. Con menos exposición, un número bajo no alcanza para descartar la idea: antes hay que probar otra ubicación. Cada lugar lleva su propio código, así que las habitaciones se pueden sumar después y comparar.

Si no se cumple, se revisa el producto antes de construir la etapa 6.

## Primera sesión de desarrollo

**Resultado:** la búsqueda deja de mentir y la base de datos existe. Son unas 2 a 3 horas de trabajo conjunto.

**Antes de empezar (Francisco):** crear una cuenta gratuita en [Supabase](https://supabase.com) y un proyecto llamado `bruma-dev`, en la región São Paulo. Guardar la contraseña de la base en un gestor de contraseñas, nunca en el repositorio ni en el chat.

**Adelantado:** los pasos 2, 3, 5, 6 y 7 ya están hechos. En la sesión se repasan leyendo los commits, y Francisco hace el paso 4.

| Paso | Qué hacemos | Archivos | Concepto a aprender | Comprobación |
|---|---|---|---|---|
| 1 | Correr la app y seguir un filtro desde el clic hasta el resultado | `explorar.tsx`, `catalog.ts` | Componentes, estado y URL como fuente de verdad | Francisco explica qué pasa al cambiar la localidad |
| 2 | Formatear el código en un commit separado | Todo `src` | Separar cambios de forma y de fondo | El lint queda sin errores |
| 3 | Escribir una prueba que falle por P3, eventos pasados, y corregirla | `catalog.ts`, `discovery.test.ts` | Primero la prueba, después el arreglo | La prueba falla antes y pasa después |
| 4 | Francisco corrige P6 con el mismo método. P5 desapareció al pasar a niveles de precio | Los mismos | Práctica con apoyo | Una prueba nueva en verde |
| 5 | Corregir P4 y P7 | `catalog.ts`, `experiencia.$id.tsx` | Validar lo que llega de afuera. Códigos HTTP | `?max=abc` abre la página. Una ficha falsa da 404 |
| 6 | Crear la primera migración y aplicarla | `supabase/migrations/` | Migraciones: el historial de cambios de la base | Se repiten las pruebas de permisos en Supabase |
| 7 | Leer las localidades desde la base | `src/lib/`, `explorar.tsx` | Función de servidor, equivalente a un endpoint | Cambiar un nombre en la base se ve en la app |

Si el tiempo no alcanza, se corta después del paso 5. Los pasos 6 y 7 abren la sesión siguiente.

**Segunda sesión:** filtros en el teléfono (P2), experiencias desde la base e inicio de sesión del panel.
