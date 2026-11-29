set -e
id=lqns-paricutin-volcan-maizal
mp4=out/serie/$id-subida.mp4
cp "$mp4" mexico/salida/paricutin-prueba.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_type,width,height -of json "$mp4" > mexico/salida/medidas.json
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$mp4")
ffmpeg -v error -y -i "$mp4" -vf "fps=32/$dur,scale=270:480,tile=8x4" -frames:v 1 mexico/salida/hoja.jpg
ffmpeg -v error -y -i "$mp4" -vf "select='lt(t,3.2)*not(mod(n\,24))',scale=270:480,tile=8x1" -frames:v 1 mexico/salida/gancho.jpg
cp guion/serie/$id.json mexico/salida/guion-final.json
