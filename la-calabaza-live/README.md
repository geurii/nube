# La Calabaza LIVE 0.2

Sistema local de reacciones para TikTok LIVE: los regalos asignados activan vídeos de bailarines humanos, en una cola para que no se superpongan.

## Qué incluye

- Panel web local, ligero y en español.
- Conexión no oficial de solo lectura mediante TikTokLive 7.0.1.
- Detector de regalos, likes y comentarios.
- Rosa/Rose → Coreografía 1.
- Dona/Donut/Doughnut → Coreografía 2.
- Galaxia/Galaxy → Coreografía 3.
- Control de rachas: ignora eventos intermedios de regalos streakables y procesa el evento final.
- Cola de reproducción, simulador sin TikTok y carga de vídeos MP4/WebM/MOV.
- La conexión se limita a 127.0.0.1 y no requiere contraseña, cookies ni claves de TikTok.

## Instalación

**Instalación con un solo archivo:** descarga `OBTENER_Y_ABRIR.bat` desde https://github.com/geurii/nube/blob/lab-la-calabaza-live-v02/la-calabaza-live/OBTENER_Y_ABRIR.bat y ejecútalo. Descarga el resto del proyecto en el Escritorio y abre el instalador.

También puedes extraer la carpeta `la-calabaza-live` en una ubicación de tu laptop.
2. Haz doble clic en `INICIAR.bat`.
3. El lanzador crea un entorno privado, instala los paquetes y abre el panel en `http://127.0.0.1:8765`.
4. Carga los tres vídeos desde Mixkit (enlaces de `FUENTES_Y_LICENCIAS.md`) usando los botones del panel.
5. Enciende tu LIVE desde la app de TikTok del Infinix.
6. Escribe el @usuario que está transmitiendo en el panel y pulsa **Conectar**.
7. Usa los botones de prueba antes de un LIVE real.

## Montaje sin OBS

Tu laptop tiene 4 GB de RAM y un procesador Intel N4120. TikTok LIVE Studio publica un mínimo de 8 GB de RAM y un procesador bastante más potente; por eso este prototipo no instala LIVE Studio ni OBS.

Para la primera prueba de cero presupuesto:
- Inicia el LIVE con la app oficial de TikTok en el teléfono.
- En la laptop, abre este panel y usa **Modo pantalla / encuadre**.
- Coloca el Infinix vertical y estable, con la cámara trasera enfocando la pantalla del portátil.
- Ajusta brillo, distancia y volumen del portátil. Haz una prueba privada o con una audiencia pequeña antes de anunciarlo.

Esto es una solución experimental de bajo coste: el teléfono transmite la imagen de la pantalla. No equivale a una composición profesional ni incorpora al presentador en cámara.

## Límites y seguridad

- No se ha probado todavía en el TikTok LIVE real de la cuenta del usuario.
- TikTokLive es un proyecto de terceros, no oficial y basado en ingeniería inversa. TikTok puede cambiar su protocolo y romper la conexión.
- La biblioteca recibe eventos; no transmite el LIVE ni envía regalos.
- La detección de regalos depende de que el LIVE esté público y sea accesible.
- No introduzcas contraseñas, session IDs ni cookies en este programa.
- Los clips son pregrabados: la reacción se activa al llegar el regalo, pero la persona del vídeo no está bailando en directo.

## Diagnóstico

- **No conecta:** comprueba que el LIVE ya esté iniciado y que el usuario esté bien escrito; prueba Desconectar/Conectar.
- **Conecta, pero no reproduce:** carga los tres MP4; activa el sonido mediante su botón y prueba los controles locales.
- **El evento llega, pero no activa el baile:** comprueba el nombre del regalo en Mapa de regalos. Agrega el nombre exacto separado por comas.
- **El PC va lento:** cierra pestañas y programas innecesarios. No abras editores de vídeo durante el LIVE.

## Referencias técnicas

- TikTokLive/PyPI: https://pypi.org/project/TikTokLive/
- Repositorio upstream: https://github.com/kendykim/TikTokLive
- Mixkit Free Video License: https://mixkit.co/license/modal/videoFree/
