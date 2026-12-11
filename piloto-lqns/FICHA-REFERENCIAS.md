# Ficha visual de referencias (LQNS) - 11 dic 2026
Regla: separar OBSERVADO (visto/medido), INFERIDO y NO VERIFICADO. No se declara equivalencia sin comparar con piloto.

## Referencia 1 - Reel "Construye una central nuclear paso a paso" (instagram.com/reel/Df0lI_8xvCd)
- Acceso: el video esta tras el login de Instagram. SOLO se obtuvo la portada (360x640) y el texto de la publicacion.
- OBSERVADO (solo portada): diorama 3D en miniatura, formas simples y mate, sombras suaves, camara alta 3/4, corte transversal de un domo que muestra la vasija con barras amarillas, campos en franjas, arboles redondos oscuros, rio azul, tanque azul, torre de enfriamiento; rotulo grande arriba (blanco y verde, borde negro).
- NO VERIFICADO: movimiento, camara en accion, ritmo, transiciones, voz, duracion.
- Tipo: visualizacion explicativa industrial.

## Referencia 2 - grabacion de pantalla Screen_Recording_20261209_142333.mp4 (tema huevo/gallina)
Archivo: 720x1600, 14,29 s, audio -17,5 dB medio / -0,8 dB pico. Es una grabacion de la app de Instagram: iconos, nombre de cuenta y descripcion NO son contenido. Empieza a mitad de frase (es un tramo, no el video completo).
### OBSERVADO (medido con ffmpeg + hojas de fotogramas a 3 fps)
- 4 escenas, 3 cortes duros: 4,66 s, 9,03 s, 12,72 s (un corte cada ~4,8 s). Dentro de cada escena hay movimiento continuo.
  1. 0-4,7 s: escenario de tablones de madera con cono de luz; 3 gallinas y 3 huevos pardos + un huevo central. Los demas se desvanecen, el huevo se vuelve dorado, brilla y crece hacia la camara (acercamiento), con particulas de polvo y desenfoque de fondo.
  2. 4,7-9,0 s: atardecer naranja-morado, siluetas de helechos/coniferas, dinosaurio verde de cuello largo con piel texturizada; su cabeza baja hacia un nido de paja con 4 huevos moteados; la camara retrocede (los huevos se achican). Rotulo "200 millones de anos".
  3. 9,0-12,7 s: granja al atardecer: cerca de madera, cesped con briznas, cielo degradado; gallina blanca/roja que cambia de postura y baja la cabeza. Rotulo "3.500 anos".
  4. 12,7-14,3 s: reloj de 24 h con marco dorado (0/6/12/18); la manecilla gira y un sector naranja se va llenando; un huevo diminuto en el 0.
- Estilo: personajes y objetos con volumen, sombreado suave y brillo, luz volumetrica/halo, vineta, profundidad de campo con fondo desenfocado, particulas. Colores calidos y contrastados por escena. Mas pulido que mi piloto de diorama.
- Subtitulos: arriba (~23 % de la altura util), una o dos lineas, sin fuente serif, palabra actual en blanco y negrita, el resto atenuado; cambian palabra a palabra con la voz.
- Rotulo de dato: pildora oscura translucida con numero grande, aparece justo cuando se dice la cifra (200 / 3.500) en el 40 % inferior de la escena.
- Relacion voz-imagen: cada concepto tiene su plano (huevo / dinosaurios / gallina / reloj) y la cifra aparece en pantalla al decirse.
- Texto leido de los subtitulos: "...pero la ciencia ya la tiene. Fue el huevo, y por millones de anos. Los dinosaurios ya ponian huevos hace casi 200 millones de anos. La gallina aparecio hace apenas 3500 anos. Si toda esa historia fuera..."
### INFERIDO (no comprobado)
- Mezcla de 3D estilizado con composicion tipo 2,5D; podria ser video generado por IA o render de motor 3D. NO se puede saber con una grabacion de pantalla.
- Fotogramas por segundo reales: la grabacion no lo permite medirlo con fiabilidad.
### NO VERIFICADO
- Software o servicio con que se hizo, costo, si hay mas escenas antes o despues, musica de fondo.
### Que se llevaria a LQNS (sin copiar personajes ni diseños)
Vocabulario: pocas tomas largas con movimiento continuo; un sujeto principal con volumen; luz con halo; rotulo-pildora al decir la cifra; subtitulo palabra a palabra arriba; cierre con una metafora visual (reloj). Todo con personajes y tema propios.

## Criterios de aceptacion medibles (piloto LQNS)
1. 1080x1920, 24-30 fps, 40-61 s.
2. Cortes: 1 cada 3-6 s como maximo de variacion, con movimiento continuo de camara o sujeto en el 100 % de las tomas (medible con diferencia entre fotogramas > umbral).
3. Cada toma ilustra la frase que se dice en ese instante (revision plano a plano contra el guion).
4. Rotulo de cifra aparece +/- 0,3 s de la palabra hablada.
5. Subtitulos arriba, palabra a palabra, legibles (contraste >= 4,5:1).
6. Luz con sombras suaves y profundidad (fondo desenfocado o en capas); sin planos fijos con zoom.
7. Sin personas reales, marcas ni copias de los personajes de las referencias.
8. Comparacion lado a lado con hoja de fotogramas y lista de diferencias antes de cualquier migracion.
