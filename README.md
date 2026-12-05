# CollatzLab

Laboratorio web en español para investigar Collatz desde los núcleos y posiciones de los impares.

## Uso local
Descomprimir y abrir `index.html` en un navegador moderno. Para probar la PWA y el service worker, ejecutar `python -m http.server 8000` desde esta carpeta y abrir `http://localhost:8000`. No requiere npm ni dependencias externas.

## Publicación
Crear un repositorio independiente, subir todos los archivos a su raíz y en Settings → Pages elegir Deploy from a branch → main → /(root). Abrir la URL de Pages en HTTPS y esperar a que la app indique disponibilidad offline. Se puede instalar desde el menú del navegador si este lo permite.

## Pruebas
`node test.js` (Node.js moderno). Cuaderno guardado en localStorage; exportar JSON antes de borrar datos del sitio o cambiar de dispositivo. La versión local y la alojada tienen almacenamientos separados.

Consultar [PLAN-CIERRE.md](PLAN-CIERRE.md) para las fórmulas, el estado de los resultados y la hoja de ruta. No es una demostración de la conjetura.

Versión 1.1: explorador inverso (incluye un árbol finito), refinamiento adaptativo de clases modulares y bloques de reducciones exactas del 25%. Se conserva el cuaderno local de la versión 1.0 en el mismo origen. La versión autónoma HTML tiene almacenamiento separado según el navegador; exportar/importar JSON para migrar.

Versión 1.2: nuevo módulo Distancia al cero, clasificación por número de transiciones, histograma, filtro, paginación y CSV. Se conserva el cuaderno anterior. Consultar PLAN-CIERRE.md para el lema de infinitud de los niveles.

Versión 1.3: Laboratorio de exponentes. Construye familias infinitas de distancia exacta fijando un sufijo de exponentes; verifica palabras inversas por aritmética entera. Véase PLAN-CIERRE.md.

Versión 1.4: Descenso por exponentes, clases residuales exactas y umbrales algebraicos para cada prefijo de una palabra directa. Véase PLAN-CIERRE.md.

Versión 1.5: árbol exacto de resistencia, cota de divisiones por dos, intervalos de parámetros supervivientes, densidad, filtrado y CSV. Los niveles incompletos se descartan. Véase PLAN-CIERRE.md.

Versión 1.6: Laboratorio binario, lectura exacta de sufijos, expansión bit a bit y palabras periódicas. Consultar PLAN-CIERRE.md.

Versión 1.7: laboratorio 2-ádico, decodificación inversa de paridades y construcción explícita de caminos resistentes aperiódicos sin núcleo natural. Véase PLAN-CIERRE.md.

Versión 1.8: criba ternaria de contraejemplos mínimos, testigos de encuentro de órbitas y combinación de densidades binarias/ternarias. Véase PLAN-CIERRE.md.

Versión 1.9: criba mixta binaria/ternaria en toda la trayectoria, intervalos supervivientes, certificados de encuentro, filtros y exportación. Consultar PLAN-CIERRE.md.

Versión 2.0: cinco áreas de investigación, navegación contextual, inicialización bajo demanda y búsqueda inversa ramificada con poda exacta y certificados simbólicos. Las quince vistas se conservan. Consultar PLAN-CIERRE.md.

Versión 2.1: cociente exacto de hermanos, comparación de clases de órbitas y reducciones locales en Explorar → Órbitas. Sin agregar pestañas. Véase PLAN-CIERRE.md.

Versión 2.2: catálogo de reescritura aritmética en Cribas → Criba mixta, certificados uniformes, clases pendientes y reducción iterada. No se agregan pestañas. Véase PLAN-CIERRE.md.

Versión 2.3: refinamiento adaptativo, verificador simbólico separado y composición uniforme de certificados en Cribas → Criba mixta. Consultar PLAN-CIERRE.md.

Versión 2.4: traslado de certificados por congruencias lineales y comparación de reutilización frente a búsqueda directa. Integrado en Cribas → Criba mixta. Véase PLAN-CIERRE.md.

Revisión 2.4.01: coste afín, traslaciones de pendiente uno, búsqueda de certificados y proyecto inicial [Lean](lean/). Versiones siguientes: 2.4.02, 2.4.03… [Primera compilación Lean superada](https://github.com/NachoMartinez1996/collatz/actions/runs/47533581472); alcance y límites en `lean/README.md`. Véase PLAN-CIERRE.md.
