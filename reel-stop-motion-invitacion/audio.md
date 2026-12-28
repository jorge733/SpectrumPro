# Tratamiento de audio (versión profesional)

Diagnóstico del audio original (celular, AAC 64 kbps):
- Dos tomas con volumen muy distinto: los primeros 12,4 s estaban unos 14 dB más fuertes que el resto.
- Voz retumbante (graves 25–30 dB sobre los agudos) y ruido de fondo alto: solo 13 dB entre voz y silencio.

Cadena aplicada con ffmpeg (en este orden):
1. Mono, 48 kHz y filtro pasa-altos a 95 Hz.
2. Igualación de las dos tomas: −13,5 dB a la primera, con transición suave de 0,2 s en 12,35 s.
3. Reducción de ruido con red neuronal (`arnndn`, modelo std.rnnn de richardpl/arnndn-models) y luego `afftdn`.
4. EQ: −6 dB a 170 Hz y −2 dB a 380 Hz (quita el retumbe), +5 dB a 3,4 kHz (presencia) y +5 dB en agudos desde 6 kHz (claridad).
5. Compresor 3:1 desde −24 dB y de-esser para las «s».
6. Loudness a −14 LUFS (el estándar de Instagram) en dos pasadas, puerta suave en los silencios y limitador.

Resultado: las dos tomas suenan iguales (−13 y −14 dB), con el mismo timbre; 27 dB entre voz y silencio; −14,5 LUFS.
La cadena exacta está en `audio-cadena.txt`.

## Música de fondo

`reel-stop-motion.mp4` lleva ahora una cama musical original (`musica.py`: guitarra acústica suave, bajo y shaker livianos,
80 BPM) unos 22 dB bajo la voz. Se agacha sola cuando él habla (compresor sidechain) y sube en el cuadro final, donde
termina con un rasgueo. La mezcla queda en −14 LUFS con limitador (cadena en `audio-mezcla.txt`).
La versión solo con la voz tratada es `reel-stop-motion-sin-musica.mp4`.
