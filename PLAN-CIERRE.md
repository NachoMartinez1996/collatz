# CollatzLab — hoja de ruta de investigación

## Versión 1.0 · 5 de diciembre de 2026

Objetivo: laboratorio aritmético personal y ampliable para la conjetura de Collatz. Separar demostraciones, hipótesis y experimentos. No afirmar que la conjetura está resuelta.

### Terminología
- Impar positivo x = 2n+1; núcleo n ≥ 0; posición p = n+1; x=n+p.
- Todo entero positivo tiene una descomposición única 2^a q, q impar. Usamos provisionalmente «factor impar (célula)» para q e «impar terminal directo» para (4^b−1)/3, evitando la ambigüedad de raíz en conversaciones previas.
- F(n) = (3n+2−2^s)/2^(s+1), s=v₂(3n+2). F(0)=0.

### Resultados algebraicos
- Potencias de dos e impares terminales directos convergen; estos últimos tienen núcleos (4^b−4)/6, b≥1, con recurrencia N_(b+1)=4N_b+2.
- Si n es impar, F(n)=(3n+1)/2>n. Si n es par positivo, F(n)≤3n/4<n. Si n≡2 mod 4, F(n)≤3n/8.
- Si p=2^a q, q impar, el bloque inicial de aumentos dura exactamente a transiciones; su máximo es 3^a q−1. Caso n=0: ningún aumento.
- F(4k)=3k, F(4k+1)=6k+2, F(4k+3)=6k+5.
- F²(8k+1)<8k+1: el primer núcleo es 12k+2 y el segundo es ≤3(12k+2)/8.
- F³(16k+5)<16k+5: 16k+5 → 24k+8 → 18k+6 → ≤3(18k+6)/4.
- F³(16k+11)<16k+11: 16k+11 → 24k+17 → 36k+26 → ≤3(36k+26)/8.
- Por inducción fuerte, Collatz equivale a que cada núcleo positivo alcance un núcleo estrictamente menor. Las clases anteriores no pueden contener el menor contraejemplo. No implica convergencia independiente de todos sus miembros.

### Certificados modulares
Se usa el mapa abreviado sobre enteros positivos T(x)=x/2 si x es par; T(x)=(3x+1)/2 si x es impar. Para n=2^d k+r, x=A₀k+B₀, A₀=2^(d+1), B₀=2r+1. Mientras A sea par la paridad es uniforme. Se actualizan A,B exactamente según T. Si A≤A₀ y (A−A₀)k_min+B−B₀<0, hay descenso universal en la clase positiva (k_min=1 para r=0, 0 en otro caso). Si el valor obtenido es par, la siguiente célula impar es aún menor. Si no se obtiene certificado antes de que A sea impar, hay que subdividir; no significa divergencia. Los pasos T no son transiciones F.

Conteo del algoritmo: d=3: 5/8; d=4: 12/16; d=5: 24/32; d=6: 51/64; d=7: 109/128; d=8: 218/256; d=9: 448/512; d=10: 896/1024; d=11: 1822/2048; d=12: 3729/4096. Son clases excluidas como contraejemplos mínimos, no porcentajes de demostración de la conjetura. No se establece que el método cubra todos los núcleos.

### Implementación
- PWA estática sin dependencias externas; BigInt exacto, datos locales y exportación CSV/JSON.
- math.js: motor puro y certificados; app.js: interfaz; sw.js: caché offline versionada. Al modificar archivos, incrementar la versión de caché y de interfaz.
- Límites: entrada hasta 250 cifras, órbitas hasta 10.000 transiciones, exponente modular hasta 12. Los gráficos son aproximaciones visuales; tablas y certificados exactos.
- Pruebas: `node test.js`. Comparación con Collatz clásico en 100.000 núcleos y muestras de todos los certificados hasta d=12. Las pruebas no sustituyen una demostración.

### Pendientes
- Publicar en GitHub Pages cuando exista un repositorio dedicado. Confirmar funcionamiento en Android e instalación real.
- Formalizar los lemas en Lean 4 y comprobarlos con el compilador; no hay verificación Lean aún.
- Explorar certificados con refinamiento adaptativo, mapa inverso y duración de bloques de disminuciones; estudiar límites de cobertura y posibles ramas infinitas.
- Añadir nuevos módulos sin romper los formatos de notas y exportaciones; considerar sincronización opcional más adelante.

## Versión 1.1 · mapa inverso y refinamiento adaptativo

### Lemas nuevos (demostración algebraica, no verificada en Lean)
Si F(n)=m, entonces 3n+2=2^s(2m+1), s≥0. Recíprocamente, cada s que hace entero no negativo a n=(2^s(2m+1)−2)/3 produce exactamente F(n)=m, pues 2m+1 es impar.
- Si m≡1 mod 3, no hay solución (2m+1 es múltiplo de 3, pero 3n+2 no lo es).
- Si m≡0 mod 3, s es impar (1,3,5,...); si m≡2 mod 3, s es par (0,2,4,...). En ambos casos hay infinitos predecesores. Al incrementar s en 2, el predecesor pasa de n a 4n+2.
- Para m=0 se recuperan exactamente los núcleos terminales directos: 0,2,10,42,... El conjunto de núcleos que alcanzan cero es precisamente la unión de todos los niveles completos de predecesores de cero. Explorar una cantidad finita de ramas no establece que esa unión contenga todos los naturales.
- Ninguna imagen de F es congruente con 1 módulo 3. En particular, todos esos núcleos solo pueden aparecer al inicio de una órbita de núcleos; no pueden pertenecer a ciclos. Esto por sí solo no los descarta como menores contraejemplos.
- Si n>0 y n=4^a q con q no divisible por 4, hay exactamente a reducciones consecutivas del 25% al inicio: F^j(n)=3^j 4^(a−j)q para 0≤j≤a. El extremo 3^a q no es divisible por 4. Si es impar, luego aumenta; si es par, luego disminuye en más del 25%. Esto no limita el número total de reducciones consecutivas.

### Herramientas nuevas
- Explorador inverso con desplazamiento en la familia infinita y árbol finito de predecesores (máximo 2.000 nodos, omite repeticiones).
- Árbol modular: refine(d,r,maxDepth) bifurca solamente hojas sin certificado; hijos r y r+2^d módulo 2^(d+1). Las hojas forman una partición de la clase inicial. Peso relativo de una hoja a profundidad j: 2^(d−j). La cobertura suma únicamente pesos certificados; la interfaz pagina y exporta todas las hojas. Profundidad máxima 18, límite de 20.000 nodos; no concluir nada sobre ramas no certificadas.
- Analizador de bloques iniciales de reducciones exactas del 25%.
- Pruebas: predecesores de los destinos 0..999, reducciones exactas para 1..9999, partición y coincidencia del conteo adaptativo con el escaneo uniforme hasta d=12. A d=18 con límite de 20.000 nodos: 247154/262144 (94,28177% aproximadamente; el límite dejó ramas sin refinar).
- Se mantiene la clave de localStorage del cuaderno para conservar notas en el mismo origen.

### Pendientes siguientes
- Formalizar la equivalencia de predecesores y lemas de descenso en Lean (compilador no disponible en esta sesión).
- Investigar ramas inversas sin restricciones de profundidad y saltos de bloques mixtos.
- Repositorio independiente: todavía no aparece en la conexión GitHub; publicación y pruebas de instalación real pendientes.

## Versión 1.2 · distancia al cero

Repositorio confirmado: NachoMartinez1996/collatz, rama main. No borrar el almacenamiento del cuaderno.

Definición parcial D(n)=min{j≥0:F^j(n)=0}, cuando existe; D(0)=0. Si n>0 y F(n)=m con D(m)=j, entonces D(n)=j+1: el primer paso llega a m y cualquier llegada anterior a cero contradiría la minimalidad de j. Recíprocamente, si D(n)>0 entonces D(F(n))=D(n)-1. No se presupone existencia universal de D.

**Lema de niveles infinitos.** Si m≠1 (mod 3), sus predecesores forman una sucesión infinita a_i con a_(i+1)=4a_i+2. Módulo 3 esto es a_(i+1)≡a_i+2, por lo que cada tres predecesores consecutivos recorren las tres clases: exactamente uno carece de predecesores y los otros dos permiten expandir el árbol. D_1 contiene los predecesores positivos de 0; infinitos de ellos admiten predecesores. Por inducción, para todo j≥1 D_j es infinito y contiene infinitos núcleos con predecesores e infinitos sin ellos. Los niveles son disjuntos por minimalidad. Este lema no establece que su unión sea todo N_0. Demostración algebraica, aún no verificada en Lean.

Herramienta Distancia al cero: escaneo de núcleos iniciales 0..N, N≤20000; límite de hasta 1000 transiciones por órbita, sin limitar los valores intermedios al intervalo inicial. Memorización de distancias ya verificadas, sin aceptar distancias mayores al límite configurado. Filtro por distancia o núcleo, paginación, histograma y CSV. Contraste independiente para 0..20000 con límite 500, y 0..2000 con límites 1,2,5,10: todos coinciden. En el primer intervalo se observaron todas las distancias; máxima 119 transiciones. Estos datos son experimentales.

Pendiente: comprobar ejecución de test.js completo y UI en navegador real, publicación efectiva en Pages y Lean. Próxima investigación: parametrización exacta de los niveles mediante exponentes de divisibilidad y condiciones módulo 3^j.
