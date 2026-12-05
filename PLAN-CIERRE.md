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

## Versión 1.3 · parametrización de niveles por exponentes

El usuario confirmó que la versión 1.2 se visualiza actualizada en Pages. Se conserva el almacenamiento existente.

Usamos a_i=s_i+1≥1, divisiones totales por 2 entre impares, orden inverso desde x_0=1. x_i=(2^a_i x_(i-1)-1)/3. Definir B_0=1 y B_i=2^a_i B_(i-1)-3^(i-1). Entonces x_i=B_i/3^i. La expansión de B_j es 2^(a_1+...+a_j) menos la suma, para i=1..j, de 3^(i-1)2^(a_(i+1)+...+a_j).

Lema: si 3^j divide B_j, entonces 3^(j-1) divide B_(j-1), por la recurrencia y coprimalidad de 2 y 3. Descendiendo se obtiene integridad de todas las etapas. Partiendo de 1, cada preimagen entera es positiva e impar; como 3x_i+1=2^a_i x_(i-1), la valoración es exactamente a_i. Si a_1≥4, x_1>1 y ninguna etapa posterior puede ser 1, pues la imagen impar de 1 es 1. Por ello D((x_j-1)/2)=j. Si se repite inicialmente a_1=2, descontar las repeticiones triviales para obtener la distancia mínima.

**Teorema de sufijo arbitrario.** Para cualquier j≥1 y cualquier lista fija de exponentes positivos a_2,...,a_j, existe exactamente una clase de a_1 módulo P=2·3^(j-1) que produce integridad final. En efecto, dividiendo B_j≡0 (mod 3^j) por la unidad 2^(a_2+...+a_j), queda 2^a_1 ≡ R=1+sum_{i=2..j} 3^(i-1)·2^(-a_2-...-a_i) (mod 3^j). R≡1 mod 3 y es una unidad. El orden multiplicativo de 2 módulo 3^j es P: el de 4 es 3^(j-1), porque v_3(4^(3^t)-1)=t+1 por inducción usando (1+3^(t+1)u)^3 y 3∤u; además, cualquier exponente de 2 que dé 1 es par. Como P es la cantidad de unidades, las potencias de 2 recorren todas ellas exactamente una vez por período. La clase de a_1 es par. Elegir su menor representante ≥4, A, y a_1=A+Pt (t≥0) produce infinitos núcleos distintos de distancia j. No implica que un núcleo arbitrario posea una representación de longitud finita; eso equivale a Collatz.

Ejemplos: sufijo vacío A=4,P=2,n inicial=2; sufijo (1) A=4,P=6,n=1; (2) A=8,P=6,n=56; (1,2) A=16,P=18,n=9708; (2,1) A=8,P=18,n=37. El generador obtiene el logaritmo discreto por levantamiento de congruencias: empieza con a_1≡0 mod 2 y en cada nuevo módulo 3^k prueba los tres representantes que prolongan la clase previa. No necesita enumerar P exponentes.

Implementación: exponentFamily y exponentWord, módulo Exponentes, comprobación de palabras, ejemplos y límites explícitos (30 etapas, 10.000 divisiones materializadas). Pruebas independientes de 2.343 palabras generadas, con todos los sufijos de longitud 0..4 y exponentes 1..5, tres representantes por clase, verificando cada transición y valoración. Se agregan pruebas al test.js. Pendiente: ejecución completa de test.js, pruebas de interfaz de v1.3 y Lean. El resultado es algebraico, no se afirma novedad bibliográfica.

Siguiente objetivo: caracterizar familias de núcleos por congruencias que garantizan un descenso bajo el valor inicial; estudiar conexión con las palabras de exponentes y el árbol modular.

## Versión 1.4 · palabras directas y certificados exactos de descenso

Para no confundir convenciones, aquí a_i≥1 está en orden cronológico, no inverso. Definir S_i=sum(a_1..a_i), A_i=3^i, C_0=0, C_i=3C_(i-1)+2^S_(i-1), S_0=0. Por inducción, x_i=(A_i x_0+C_i)/2^S_i. Una palabra de longitud j determina exactamente una clase de impares módulo 2^(S_j+1), pues A_j x_0+C_j ≡ 2^S_j (mod 2^(S_j+1)) y A_j es invertible. La solución x_0 es impar (C_j es impar). Para verificar suficiencia, si el numerador final tiene valoración S_j, entonces el anterior tiene valoración S_(j-1): 3(A_(j-1)x_0+C_(j-1))=(A_j x_0+C_j)-2^S_(j-1), y S_j>S_(j-1). Retrocediendo, cada cociente es entero impar positivo para x_0 positivo, y cada división tiene exactamente el exponente fijado. La clase de núcleos es n=2^S_j k+r, donde r=(x_res-1)/2. Unicidad y suficiencia no requieren Collatz.

**Descenso exacto.** En cada prefijo i, x_i<x_0 si y solo si (2^S_i−3^i)x_0>C_i. Si 2^S_i≤3^i no hay descenso en ese prefijo. Si es mayor, el umbral estricto en x_0 es C_i/(2^S_i−3^i). Para la clase n=Mk+r, se obtiene un mínimo entero k para el descenso; limitar a k≥0, o k≥1 si r=0 para excluir el núcleo cero. Si coincide con el menor k positivo admisible, la clase completa queda descartada como posible contraejemplo mínimo. El certificado también puede producirse en un prefijo anterior al final de la palabra.

Ejemplo (1,1,3): S=5,C=19, x_3=(27x_0+19)/32; n=32k+27 y F^3(n)=27k+23. Todo integrante desciende en 3 transiciones. Ejemplo (1,1,2): n=16k+3, S=4, 2^4<3^3; ninguno desciende al final ni en los prefijos. Esto no implica divergencia. En 3905 palabras de longitud 1..5 con exponentes 1..5, y k=0,1,7, se verificaron las valoraciones, las fórmulas y los umbrales con iteraciones directas. No aparecieron excepciones positivas a la suficiencia de 2^S_j>3^j en esa muestra; no se afirma universalmente.

**Densidad, argumento matemático (no convergencia universal).** Para cada palabra la densidad natural de núcleos que la realizan es 2^(-S_j). Las palabras de longitud j son disjuntas. La suma de esos pesos es 1; bajo dichos pesos, los exponentes son variables geométricas independientes con P(a=t)=2^(-t), media 2 y varianza 2. Para cada palabra con S_j>j log_2(3), todos salvo finitos integrantes de su clase alcanzan un valor menor. Por Chebyshev, el peso de palabras con S_j≤j log_2(3) es a lo sumo 2/[j(2−log_2(3))²]. Para evitar un intercambio injustificado de densidad y unión infinita, escoger una subcolección finita de palabras favorables cuyo peso se aproxime al peso total; sus clases menos excepciones tienen esa densidad. Al tomar j arbitrariamente grande, el conjunto de núcleos positivos con algún descenso tiene densidad natural 1. Esto no descarta una familia infinita de densidad cero ni demuestra que todos converjan. Tampoco implica que todos los núcleos descendentes lleguen al cero. El argumento se registra como derivación algebraica/probabilística, no como resultado novedoso.

Implementación: forwardWord, inversión modular exacta por Newton, certificado de cada prefijo y módulo Descenso por exponentes. Se mantienen todos los módulos y notas. Pruebas de regresión añadidas al test.js; comprobación independiente de 3905 palabras (11715 núcleos iniciales, con repetición entre palabras de distinta longitud). Pendientes: ejecución íntegra de test.js, pruebas de interfaz/PWA, formalización Lean y cotejo bibliográfico.

### Antecedente bibliográfico del argumento de densidad
El resultado de densidad natural uno para el tiempo de descenso finito es clásico (R. Terras, «A stopping time problem on the positive integers», Acta Arithmetica 30, 1976, pp. 241–252). Véase también la exposición de Jeffrey C. Lagarias: https://www.cecm.sfu.ca/organics/papers/lagarias/paper/htmlo/node4-an.shtml . Nuestra derivación en coordenadas de núcleo y palabras de exponentes recupera ese resultado, no pretende ser una demostración novedosa de Collatz.

## Versión 1.5 · resistencia y cotas necesarias

Definición: H_j={n>0: F^i(n)≥n para 1≤i≤j}. H_(j+1)⊆H_j. Collatz equivale a intersección vacía de todos H_j por el argumento de descenso y mínimo contraejemplo.

**Cota de resistencia.** Sea x_i=2F^i(n)+1, a_i≥1 el número total de divisiones por dos entre impares y S_j=sum(a_1..a_j). Multiplicando 2^a_(i+1)=(x_i/x_(i+1))(3+1/x_i) se obtiene 2^S_j=(x_0/x_j)·producto(3+1/x_i), i=0..j−1. Si n∈H_j y n≥N≥1, cada x_i≥x_0≥X=2N+1 y x_0/x_j≤1. Por tanto 2^S_j X^j≤(3X+1)^j. Esta cota entera exacta se aplica a cada prefijo, y el promedio S_j/j≤log₂(3+1/x_0). Es necesaria, no suficiente.

**Enumeración exhaustiva finita para cada profundidad completa.** Para una palabra de longitud j, forwardWord determina n=Mk+r y, en cada prefijo, el menor k que produce descenso cuando existe. Resistencia exige k≥max(0,ceil((N−r)/M)) y k menor que cada umbral de descenso. Su intersección es un intervalo entero, posiblemente vacío o ilimitado. Las clases de palabras de igual longitud son disjuntas. Partiendo de la palabra vacía, extender cada superviviente con todos a≥1 tales que S_anterior+a cumpla la cota entera del nuevo nivel. Eliminar intervalos vacíos. Inductivamente esto conserva todos y solo los núcleos resistentes de ese nivel: ninguna extensión de una palabra ya descartada puede volver a ser resistente. Densidad natural exacta de cada intervalo infinito: 1/M; de uno finito: 0. La suma finita da la densidad total. Al alcanzar el límite de cómputo, descartar el nivel incompleto y conservar el último nivel completo.

Resultados N=1 (j; familias; densidad): 1;1;1/2. 2;2;3/8. 3;3;4/16. 4;7;13/64. 5;12;19/128. 6;30;64/512. 7;85;226/2048. 8;173;367/4096. 9;476;1295/16384. 10;961;2114/32768. 11;2652;7495/131072. 12;8045;27328/524288. Todos los intervalos supervivientes en esos doce niveles son infinitos. No se ha demostrado que esto ocurra para toda profundidad. El nivel 13 queda incompleto bajo el límite de 20.000 palabras examinadas. Estas densidades difieren en significado de la clasificación anterior con módulo fijo.

**Primera superación del umbral multiplicativo.** Si j es el primer índice con 2^S_j>3^j, entonces 2^S_i≤3^i para 0≤i<j. De C_j=sum_{i=0}^{j−1}3^(j−1−i)2^S_i se deduce C_j≤j·3^(j−1). Si además n∈H_j, x_0≤C_j/(2^S_j−3^j)≤j·3^(j−1)/(2^S_j−3^j). En particular, para x_0>j·3^(j−1), una primera superación de 3^j fuerza descenso. No prueba que tal superación ocurra en toda órbita.

Implementación: resistantTree y módulo Resistencia, 1–16 transiciones, máximo 20.000 palabras, N configurable, tabla exacta y exportación. Comprobación independiente de 18.000 casos: 1000 núcleos consecutivos a partir de N=1,100,10000 para j=1,2,3,5,8,10, comparando pertenencia única a familias con iteración directa. Pruebas añadidas a test.js; pendiente ejecución íntegra, verificación real del navegador/PWA y Lean. Se conserva localStorage y módulos previos. No se afirma novedad bibliográfica.

## Versión 1.6 · estructura binaria y periodicidad

Terminaciones: para n>0, el número de unos finales de n es v₂(n+1), exactamente la longitud del bloque ascendente inicial. Si z=v₂(n) es el número de ceros finales, floor(z/2) da la longitud del bloque de reducciones exactas del 25%. No confundir con todas las disminuciones.

**Biyectividad binaria.** Sea n=2^d k+r, con 0≤r<2^d, x=2n+1. Con el mapa abreviado T, escribir T^i(x)=A_i k+B_i para 0≤i≤d+1. A_0=2^(d+1); cada paso divide A por 2 y lo multiplica por 3 si la paridad de B es impar. Así A_i=2^(d+1−i)3^h, donde h cuenta pasos impares anteriores. Para i≤d, A_i es par y la paridad depende solo de B_i. En i=d+1, A_i es impar. Si anteponemos un bit b al sufijo, sustituimos k=2l+b; la paridad adicional es (B_(d+1)+b) mod 2. Por lo tanto los dos hijos de cada sufijo prolongan su código con paridades opuestas. Como d=0 tiene código inicial 1, por inducción los 2^d sufijos corresponden biyectivamente a los 2^d códigos de d+1 paridades que comienzan en 1. Las distancias entre unos consecutivos del código son los exponentes completos a_i; después del último uno en posición t, el próximo exponente es al menos d−t+1. Los certificados de descenso se comprueban con A_i≤A_0 y diferencia estrictamente negativa en el primer k admisible positivo. Si el valor final es par, su siguiente factor impar es menor o igual.

**Palabras periódicas.** Para una palabra directa de j exponentes, A=3^j, D=2^S, C>0 y la transformación x'=(Ax+C)/D. Escribir L=D−A (impar), z=Lx−C. En una repetición del bloque, z'=Az/D. Si un impar positivo realiza h repeticiones, entonces 2D^h divide z: en la última etapa z_h es entero par (L y C impares, x_h impar), y A es coprimo con 2D^h. Equivalentemente, Ln≡(C−L)/2 (mod D^h). Como L es impar, hay una sola clase de núcleos; coincide con la de la palabra repetida por unicidad de forwardWord. En particular, la condición también es suficiente para las repeticiones finitas. Si las repeticiones son infinitas para un núcleo natural fijo, z debe ser cero; por tanto x=C/(D−A). Si esta fracción no es entero positivo, no existe órbita positiva que realice la palabra indefinidamente. Si es entero positivo, es impar y su núcleo cumple la congruencia para todo h, por lo cual realiza el bloque repetido y es punto fijo del bloque. No se descartan aquí palabras aperiódicas ni se demuestra que toda palabra periódica carezca de puntos fijos positivos no triviales.

Ejemplo (1,2): A=9,D=8,C=5,L=−1, x*=−5, núcleo formal −3. Cada repetición fija tres bits adicionales: n≡−3 mod 8^h, sufijos 101,111101,111111101,… Ningún núcleo natural fijo cumple todas esas congruencias. Ejemplo (1,1,3): A=27,D=32,C=19, x*=19/5, no entero. Ejemplo (2): x*=1, ciclo trivial.

Implementación: binarySuffix y periodicWord; módulo Binario, sufijos hasta 512 bits, conversión decimal, extensiones binarias y certificados; periodicidad hasta 2000 bits y 100 repeticiones. Pruebas de regresión ejecutadas en un motor JavaScript con módulo CommonJS y aserciones compatibles simuladas: toda la suite pasó, incluidas 6138 comprobaciones de sufijos (d=1..10, todos los residuos, k=0,1,5), biyectividad, extensión por ambos bits y 30 palabras periódicas contrastadas con forwardWord. No equivale a ejecutar Node.js ni a verificar la UI o Lean. Se mantiene el cuaderno. Pendiente: comprobar despliegue, navegador y offline; estudiar las restricciones de sufijos infinitos no periódicos. No se afirma originalidad bibliográfica.

## Versión 1.7 · conjugación 2-ádica y caminos de escape aperiódicos

Antecedente: D. J. Bernstein y J. C. Lagarias, The 3x + 1 Conjugacy Map, Canadian Journal of Mathematics 48 (1996), 1154–1169, DOI https://doi.org/10.4153/CJM-1996-060-x . La correspondencia entre secuencias de paridad y enteros 2-ádicos es clásica; aquí se usa la coordenada de núcleo.

**Criterio exacto de naturalidad.** Para un código infinito de paridades empezando en 1, sea r_d el único residuo de núcleo en [0,2^d) compatible con las primeras d+1 paridades. Los residuos satisfacen r_(d+1)=r_d+b_d·2^d, b_d∈{0,1}. Por tanto son no decrecientes. Existe un núcleo natural compatible con todo el código si y solo si (r_d) está acotada, o equivalentemente se estabiliza. Prueba: si existe n, r_d=n mod 2^d≤n; si r_d es acotada, al ser entera no decreciente es finalmente constante, y ese valor satisface todos los prefijos. El código corresponde a un único entero 2-ádico, pero el criterio no prueba Collatz: falta demostrar la no estabilización para cada código infinitamente resistente.

**Dos bloques de crecimiento:** concatenar libremente B0=(1,1) o B1=(1,2) garantiza para todo prefijo de j transiciones S_j≤3j/2, por lo que 2^S_j≤(sqrt(8))^j<3^j. La fórmula afín directa implica x_j>x_0 para todo impar positivo de la clase correspondiente. Todos los prefijos son realizables y resistentes. Las elecciones binarias infinitas dan códigos distintos y por la biyectividad 2-ádica, límites distintos. Hay incontables caminos formales de este tipo; a lo sumo numerablemente muchos podrían corresponder a naturales. Esto no descarta que alguno corresponda a un natural.

**Construcción explícita de escape aperiódico:** en etapa t=1,2,..., agregar t bloques B0, luego un B1, luego elegir B0 o B1 para que el nuevo residuo mínimo sea estrictamente mayor que el anterior. Las dos extensiones son disjuntas por su palabra de exponentes; ambas contienen solo residuos congruentes con el actual y por ello sus mínimos son ≥ al anterior. A lo sumo una conserva el mínimo actual, así que siempre hay una elección que lo aumenta. Infinitas etapas fuerzan residuos mínimos no acotados; ningún natural satisface el camino completo. La secuencia de bloques es aperiódica incluso eventualmente: tiene rachas arbitrariamente largas de B0 e infinitos B1, incompatible con una cola periódica. La palabra de exponentes también es aperiódica, pues una cola periódica induciría una cola periódica al agrupar de dos en dos. Este ejemplo no descarta todos los caminos resistentes.

**Obstáculo:** demostrar que en cualquier camino resistente los residuos crecen infinitamente, no solamente en caminos construidos para lograrlo. La existencia de caminos infinitos en el árbol de sufijos no demuestra existencia de contraejemplos naturales.

Implementación: decodeParity (inversión bit a bit), growthPaths (cinco patrones, incluyendo escape aperiódico), nueva pestaña 2-ádicos. Suite acumulada ejecutada en entorno JS con módulo y aserciones simulados: 4095 decodificaciones exhaustivas hasta 11 bits, 200 bloques de crecimiento (40 por patrón) y contraste con forwardWord y las órbitas directas. Se preserva el cuaderno y se versiona la caché. Pendiente: interfaz real, despliegue, offline y formalización Lean. No se atribuye novedad bibliográfica.

## Versión 1.8 · criba ternaria y testigos de no minimalidad

El criterio 2-ádico previo sigue abierto. Si un camino resistente estabiliza su residuo en un natural n>0, puede ser descartado como candidato a menor contraejemplo mediante cualquier núcleo q<n cuyas órbitas se encuentren: F^a(n)=F^b(q), a,b≥0. Si n no alcanza 0, q tampoco; contradicción de minimalidad. Esto no descarta n como contraejemplo no mínimo ni prueba que converja.

Definir G(m) como el menor predecesor de m: G(3k)=4k, G(3k+2)=2k+1 y G(3k+1) indefinido. F(G(m))=m. Se sigue directamente de la paridad admisible de s en la fórmula inversa. Si n≡2 (mod 3), G(n)<n; si n=9k+6, G(n)=12k+8 y G²(n)=8k+5<n. Por tanto quedan excluidas esas clases como menores contraejemplos. Para todo m>0 con t=v₃(m+1), G^i(m)+1=2^i(m+1)/3^i para 0≤i≤t, porque mientras 3 divide a la posición se usa la rama G(m)=(2m−1)/3. Para el hipotético menor contraejemplo n, cualquier m de su órbita debe satisfacer 2^t(m+1)/3^t≥n+1. Es una restricción necesaria adicional, no suficiente. El caso t=0 es trivial.

Para una familia n=3^d k+r, 0≤r<3^d, G actúa de manera afín y uniforme durante hasta d pasos: mientras el coeficiente A sea divisible por 3, la clase de Ak+B depende de B; aplicar 4(Ak+B)/3 o (2(Ak+B)−1)/3 según corresponda, o detenerse si no existe predecesor. El coeficiente conserva exactamente un factor 3 menos por paso. Si A_final≤3^d y la diferencia final respecto del inicial es estrictamente negativa en k_min (1 para r=0, 0 en otro caso), toda la familia positiva queda descartada. Cada certificado produce un núcleo q menor que desemboca en el inicial.

La criba ternaria no usa la hipótesis de que el camino resistente termine en ceros. Solo agrega condiciones necesarias al eventual valor natural estabilizado. Es independiente en densidad de la criba binaria H₃, unión de clases módulo 16 de densidad 1/4: por el teorema chino del resto, módulo 3^d y 16 son coprimos. Con d=8, se certifican 3030/6561 clases ternarias, y quedan 3531/26244 de densidad tras ambas cribas (13,4545038866%). No prueba la inexistencia de un contraejemplo mínimo. Conteos ternarios d=1..8: 1/3,4/9,12/27,37/81,111/243,335/729,1010/2187,3030/6561. Ejemplo de encuentro: 31→47→71→107→161→242→45 y 23→35→53→80→60→45; 23<31, así que 31 no puede ser el menor contraejemplo incluso sin encontrar primero un descenso directo.

Implementación: leastPredecessor, inverseCertificate, minimumWitness, nueva pestaña Criba ternaria; búsqueda acotada (hasta 1000 pasos F y 100 pasos G por nodo), certificados ternarios hasta 3^8, filtro, paginación, CSV. Toda la suite matemática ejecutada en entorno JS con módulo/aserciones simulados: 10000 menores predecesores, 29520 muestras de clases ternarias, verificación de testigos para 1987 de los primeros 2000 núcleos con límites 20 y 10 (13 sin testigo dentro de esos límites; no se concluye divergencia). Pendiente navegador, despliegue, offline y Lean. No se afirma novedad. Próxima línea: aplicar restricciones ternarias a las imágenes afines de todas las palabras binarias resistentes y estudiar qué familias mixtas sobreviven.

## Versión 1.9 · criba mixta en toda la trayectoria

Sea una palabra resistente de j exponentes, suma S, clase n=2^S k+r, con intervalo admisible de k. Fijar b≥0 y subdividir k=3^b t+c (0≤c<3^b), obteniendo M=2^S·3^b, R=2^S c+r y n=Mt+R. Para cada prefijo i con suma S_i y constante C_i, F^i(n)=A_i t+B_i, con A_i=3^i M/2^S_i y B_i=[3^i(2R+1)+C_i−2^S_i]/2^(S_i+1). En i=0 se toma A_0=M y B_0=R. A_i contiene exactamente b+i factores de tres, por lo que la rama de G queda determinada por B_i mod 3 hasta b+i pasos (salvo terminación sin predecesor). En cada paso inverso se obtiene un nuevo núcleo afín q=At+B que desemboca en F^i(n). Si q<n, n no puede ser el menor contraejemplo.

Para cada encuentro se impone (A−M)t+B−R≥0. La intersección de todas estas desigualdades con el intervalo inicial da un intervalo entero exacto (posiblemente vacío o finito). Si es vacío se descarta toda la clase resistente; si no, los restantes solo sobreviven a esta búsqueda. La densidad natural suma 1/M por intervalo infinito, pues las clases de igual profundidad de palabra y sus subdivisiones son disjuntas; los intervalos finitos aportan cero. Esto no prueba convergencia ni excluye todos los candidatos.

**Ejemplo sin subdivisión ternaria:** n=64k+39; palabra (1,1,1,3); trayectoria 64k+39 → 96k+59 → 144k+89 → 216k+134 → 81k+50. G(81k+50)=54k+33<n para todo k≥0. Se certifica no minimalidad tras cuatro pasos directos y uno inverso, aun cuando no se observó descenso directo en esos cuatro pasos. Las expresiones pueden combinarse sin fijar ningún dígito ternario inicial porque 81k+50 ya tiene residuo uniforme módulo 3.

Resultados con b=3, densidades porcentuales aproximadas (j; directa; inversa solo inicial; mixta): 1;50;27.777778;27.777778. 2;37.5;20.833333;20.833333. 3;25;13.888889;13.888889. 4;20.3125;11.284722;10.416667. 5;14.84375;8.246528;7.378472. 6;12.5;6.944444;5.533854. 7;11.035156;6.130642;4.394531. 8;8.959961;4.977756;3.540039. Con j=8,b=4: 14013 clases examinadas, densidad directa 29727/331776, con criba inversa inicial 16148/331776, mixta 11484/331776 = 3.4613715278%. Son densidades exactas de los conjuntos bajo estas restricciones finitas, no probabilidades de falsedad.

Implementación: mixedSieve, pestaña Criba mixta (j=1..9,b=0..5, máximo 30000 clases, errores explícitos en vez de truncar). Intervalos y certificados con BigInt, detalle de expresiones, filtros, paginación y exportación. Suite acumulada ejecutada en entorno JS con módulo/aserciones simulados: 20000 contrastes de pertenencia con iteración directa y menor predecesor, j=1,2,3,5,7, b=0,1,2,3, n=1..1000, más comprobaciones de testigos. Todas pasaron. Pendiente navegador, despliegue, offline, Node real y Lean. No se atribuye novedad bibliográfica. Próxima línea: criba simbólica con predecesores no mínimos, y certificados independientes del factor ternario inicial aprovechando los factores 3 introducidos por F.

## Versión 2.0 · espacio de trabajo y búsqueda inversa ramificada

Navegación reorganizada en cinco áreas: Explorar (núcleo/posición, órbitas, bloques, distancias), Familias (inversa, exponentes inversos, palabras directas), Estructura (binario, 2-ádicos), Cribas (modular, árbol modular, resistencia, ternaria/inversa, mixta), Cuaderno. Las quince vistas existentes se conservan. Cada área recuerda su última herramienta durante la sesión y se inicializan las herramientas al abrirlas por primera vez, en vez de ejecutar todos los cálculos al cargar. La nueva búsqueda aparece dentro de Criba ternaria e inversa, no como pestaña adicional. Se conserva localStorage.

**Poda inversa exhaustiva con profundidad finita.** Para cualquier predecesor q de m, q+1≥2(m+1)/3: la igualdad corresponde a G(m) cuando m≡2 mod 3; en la otra rama mínima q+1=(4(m+1)-1)/3≥2(m+1)/3; los alternativos son mayores. Si a partir de un nodo m restan a lo sumo d pasos inversos, ningún descendiente inverso puede tener posición menor que (2/3)^d(m+1). Para buscar un testigo q<n, si 2^d(m+1)≥3^d(n+1), se puede podar toda la rama. Para enumerar hijos, probar la familia q_h=4q_(h-1)+2 en orden creciente, mientras 2^(d−1)(q_h+1)<3^(d−1)(n+1); una vez que falla, todos los siguientes fallan. Esto vuelve finita la búsqueda a profundidad fija. BFS visita primero menores profundidades; descartar repeticiones es válido porque un nodo ya visitado a menor o igual profundidad tiene al menos el mismo presupuesto restante. Un límite de nodos interrumpe y marca búsqueda incompleta, sin certificar ausencia. Se busca desde cada imagen de la trayectoria directa acotada.

**Generalización simbólica de testigos.** Si la trayectoria directa tiene i transiciones, suma S de exponentes y la ruta inversa usa d predecesores de órdenes h elegidos, tomar M=2^S·3^max(0,d−i), r=n mod M. Los coeficientes afines tras i pasos tienen al menos d factores de tres, por lo que las d ramas inversas quedan fijadas. La transformación de orden h para m=At+B usa s=(1 si B≡0 mod 3, 0 si B≡2 mod 3)+2h, q=[2^s(2m+1)−2]/3. Comparar la última expresión con Mk+r determina un intervalo exacto de k para el cual hay un testigo menor. Si incluye todos los parámetros positivos, la clase completa queda excluida de minimalidad.

Ejemplo 495: ruta mínima 495←660←880, termina (880≡1 mod 3). Ruta alternativa 495←2642←1761←2348←1565←1043←695←463; orden h=1 al comienzo, 0 después. Generalización n=2187k+495, predecesor remoto q=2048k+463, diferencia 139k+32>0 para k≥0. También n=2187k+102 tiene testigo 2048k+95. Ambas son familias descartadas como menor contraejemplo. La estrategia lineal no basta, aunque el núcleo 102 ya es par y la criba directa lo descarta. No se pretende que el certificado de 495 sea nuevo respecto de todas las cribas anteriores.

Pruebas: ejecución acumulada con módulo y aserciones simuladas en JS; 2000 búsquedas desde n=1..2000 sin pasos directos y profundidad inversa 8: 924 testigos lineales, 926 ramificados, 2 adicionales, ninguna truncada. Se verificaron los caminos y muestras de certificados simbólicos. Pendientes: ejecución en Node, pruebas en navegador real, despliegue, offline, formalización Lean y originalidad bibliográfica. La búsqueda ramificada no resuelve la conjetura.

## Versión 2.1 · clases de equivalencia y cociente de hermanos

Definir n~m si existen a,b≥0 con F^a(n)=F^b(m). Reflexividad y simetría son inmediatas; para transitividad, dadas dos coincidencias en la órbita intermedia, avanzar ambas hasta la más tardía. Collatz equivale a una sola clase, la de cero. Cada clase tiene un mínimo por buena ordenación.

**Cociente exacto por sucesor común.** F(4n+2)=F(n), porque 3(4n+2)+2=4(3n+2), y la parte impar no cambia. Recíprocamente, si F(n)=F(m), las partes impares de 3n+2 y 3m+2 coinciden, por lo que sus valuaciones difieren en un entero par (ambas cantidades ≡2 mod 3). Si n≥m, n=4^h m+2(4^h−1)/3, h≥0. Por tanto los hermanos son exactamente las familias generadas por n→4n+2. Definir R(n) quitando repetidamente el sufijo binario 10: mientras n≡2 mod4, reemplazar por (n−2)/4. Termina y es el único representante menor de su familia de hermanos; R(n)=R(m) si y solo si F(n)=F(m). R(n)=0 caracteriza los núcleos terminales directos. No confundir mínimo de hermanos con mínimo de toda la clase ~.

Definir H(c)=R(F(c)) sobre los representantes c≠2 mod4 (incluido 0). Puesto que F(R(n))=F(n), H(R(n))=R(F(n)); inductivamente H^j(R(n))=R(F^j(n)). Se tiene n~m si y solo si las órbitas H de R(n),R(m) se encuentran: un encuentro de F induce encuentro de H; encuentro de H implica igualdad de los sucesores F de los núcleos originales correspondientes. Así Collatz equivale a que toda órbita H alcance cero. Si D(n)≥1 es la distancia original, H desde R(n) alcanza 0 exactamente en D(n)−1 pasos: R(F^j(n))=0 si y solo si F^(j+1)(n)=0. Si n=0, ambos tiempos son 0. Por eso este cociente reduce magnitudes pero ahorra exactamente un paso acelerado para núcleos positivos convergentes; no es una aceleración sustancial en número de transiciones.

**Reducción local de clases.** Aplicar prioritariamente R(n) si es menor; luego G(n)=(2n−1)/3 si n≡2 mod3; luego F(n) si n es par positivo. Todos los cambios preservan ~ y decrecen estrictamente, así que el algoritmo termina. No garantiza un representante canónico global. Incluso los movimientos reductores no son confluyentes: 14 se reduce por hermanos a 3, mientras G(14)=9; 3 y 9 son irreducibles bajo esas tres reglas y son equivalentes. No confundir el resultado local con el mínimo global. Una salida 0 certifica convergencia.

Implementación: siblingCore, quotientOrbit, compareClasses, localClassReduce; sección desplegable en Explorar→Órbitas, sin nuevas pestañas. Se conserva la navegación de cinco áreas y el cuaderno. Suite acumulada ejecutada en JS con módulos/aserciones simulados: 10001 núcleos 0..10000, identidad de hermanos, reconstrucción de la familia, idempotencia, comparación con órbitas originales y validez de reducciones locales. Para 1..10000: 326682 pasos originales y 316682 reducidos (exactamente uno menos por núcleo); siete reducciones locales alcanzan cero. Resultados experimentales acotados. Pendientes navegador real, despliegue, offline, Node y Lean. No se atribuye novedad bibliográfica.

Próximo objetivo: estudiar reducciones de clases mediante testigos simbólicos de encuentro y sus reglas de reescritura, buscando un sistema de descenso suficientemente completo sin asumir confluencia.

## Versión 2.2 · catálogo de reescritura aritmética

Una regla n=Mk+r → q=Ak+B (k≥k_min, 1 si r=0, 0 en otro caso) queda certificada si existe una secuencia uniforme de operaciones equivalentes F (directa), G_h (predecesor de orden h), S (hermano, n→(n−2)/4 si n≡2 mod4), y A≤M, A·k_min+B<M·k_min+r. Cada operación se verifica simbólicamente: F sobre m=ak+b cuando v₂(3b+2)<v₂(a), G_h cuando 3|a y b mod3 es 0 o 2, S cuando 4|a y b≡2 mod4. La última desigualdad y la pendiente no creciente de q−n garantizan descenso para todos los parámetros; cada paso conserva equivalencia. Por inducción fuerte, un catálogo que cubra cada núcleo positivo demostraría Collatz, sin necesidad de confluencia. Una cobertura estrictamente inferior al 100% no implica eso.

Algoritmo: fijar M=2^d·3^b, examinar cada residuo por separado. Buscar desde cada imagen directa hasta que la valuación deje de ser uniforme o se alcance el límite de 20 pasos; buscar reducción por hermanos e inversa mínima o ramificada, hasta 8 pasos y orden h=0..rank. Podar si la cota de posición demuestra que ni la pendiente ni el menor miembro podrían reducirse uniformemente. No es una búsqueda de todos los certificados posibles: las secuencias admitidas son prefijo directo seguido de reducción de hermanos o ruta inversa acotada. No se afirma optimalidad. Las clases certificadas son disjuntas módulo M, y la densidad de su unión es exactamente el número de reglas dividido por M. Los residuos pendientes son las clases no certificadas por este algoritmo, no contraejemplos. Al aplicar sucesivas reglas, n disminuye estrictamente y se conserva la equivalencia; si llega a 0, certifica convergencia; si se bloquea, no se concluye divergencia.

Resultados d,b,M,reglas,pendientes: (4,1,48,38,10); (6,2,576,516,60); (8,2,2304,2159,145); (8,3,6912,6477,435); (9,3,13824,13074,750). Con M=6912: 1125 directas, 2349 inversas mínimas, 3003 por hermanos (posible prefijo directo). En esa configuración no se obtuvieron más clases con orden alternativo 1 que con orden 0. Aplicación iterada en n=1..10000: 2405 llegan a cero, 7595 se bloquean; máximo 19 reglas. Es una limitación real del catálogo, no una limitación de Collatz. Los primeros residuos pendientes incluyen 13,31,45,55,63,79. Próximo objetivo: refinamiento adaptativo de clases pendientes y cierre por composición de reglas, con verificación de certificados separada del algoritmo de búsqueda.

Implementación: rewriteCertificate, rewriteCatalog, rewriteRun; sección en Cribas→Criba mixta sin sumar navegación; filtros, paginación, detalle, exportación y reducción iterada. Máximo 30000 clases por consulta. Suite acumulada JS con módulos/aserciones simulados superada, incluidas 21093 muestras de certificados (tres valores k por regla en M=48,576,6912), verificando cada operación y descenso. Pendiente navegador real, despliegue, offline y Lean; no se afirma originalidad bibliográfica.
