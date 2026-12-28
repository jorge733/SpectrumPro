# Tratamiento de audio (versión profesional)

Diagnóstico del audio original (celular, AAC 64 kbps):
- Dos tomas con volumen muy distinto: los primeros 12,4 s estaban unos 14 dB más fuertes que el resto.
- Voz retumbante (graves 25–30 dB sobre los agudos) y ruido de fondo alto: solo 13 dB entre voz y silencio.

Cadena aplicada con ffmpeg (versión natural, sin reducción de ruido, porque esa reducción dejaba la voz metalizada):
1. Mono, 48 kHz y filtro pasa-altos a 80 Hz.
2. Igualación de las dos tomas: −13,5 dB a la primera, con transición suave de 0,2 s en 12,35 s.
3. EQ suave: −3 dB a 170 Hz (menos retumbe), +2 dB a 3,4 kHz y +1,5 dB en agudos desde 7 kHz.
4. Compresor suave 2,5:1 desde −22 dB, expansor leve en las pausas y loudness a −14 LUFS con limitador.

Resultado: las dos tomas a −12,3 y −13,1 dB, sin artefactos. Queda el ruido de la pieza original, que no se tocó.
La cadena exacta está en `audio-cadena.txt`.

## Música de fondo

`reel-stop-motion.mp4` lleva ahora una cama musical original (`musica.py`: guitarra acústica suave, bajo y shaker livianos,
80 BPM) unos 22 dB bajo la voz. Se agacha sola cuando él habla (compresor sidechain) y sube en el cuadro final, donde
termina con un rasgueo. La mezcla queda en −14 LUFS con limitador (cadena en `audio-mezcla.txt`).
La versión solo con la voz tratada es `reel-stop-motion-sin-musica.mp4`.
