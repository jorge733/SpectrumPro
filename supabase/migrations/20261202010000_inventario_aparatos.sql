-- Inventario: los aparatos reales de la productora, con marca y modelo.
-- Requiere 20261202000000_inventario.sql. Se puede ejecutar más de una vez sin duplicar nada.
--
--   1. Quita los aparatos de prueba que cargaba la versión anterior de 20261202000000_inventario.sql,
--      pero solo los que siguen tal como se cargaron (sin marca, número de serie, notas ni foto).
--      Si alguno ya se editó desde la plataforma, se queda. Sus reservas se borran con él.
--   2. Agrega los aparatos reales que todavía no estén (se reconocen por el nombre).
-- Después se ajustan desde la plataforma (Gestión → Inventario).

delete from public.inventario_equipos
where nombre in (
    'Cámara de cine principal',
    'Cámara mirrorless secundaria',
    'Cámara de acción',
    'Dron con cámara',
    'Lente zoom 24-70 mm',
    'Lente gran angular 16-35 mm',
    'Lente fijo 50 mm',
    'Lente teleobjetivo 70-200 mm',
    'Micrófono shotgun',
    'Kit de micrófonos inalámbricos (lavalier)',
    'Grabadora de audio de campo',
    'Pértiga (boom)',
    'Audífonos de monitoreo',
    'Panel LED bicolor 1',
    'Panel LED bicolor 2',
    'Foco LED COB con softbox',
    'Kit de luces de tres puntos',
    'Reflector 5 en 1',
    'Trípode de video con cabezal fluido',
    'Trípode fotográfico',
    'Gimbal estabilizador',
    'Slider de cámara',
    'Monitor de campo 7"',
    'Teleprompter',
    'Proyector',
    'Pantalla verde (croma) con soportes',
    'Notebook de edición',
    'Disco SSD externo 1 TB',
    'Kit de tarjetas de memoria',
    'Kit de baterías y cargadores',
    'Claqueta'
  )
  and (marca = '' or (nombre = 'Micrófono shotgun' and marca = 'Rode NTG3B'))
  and serie = '' and notas = '' and imagen = '';

insert into public.inventario_equipos (nombre, categoria, marca, incluye)
select v.nombre, v.categoria, v.marca, v.incluye
from (values
  ('Micrófono direccional',        'audio',        'Rode NTG3B',                                    ''),
  ('Micrófono de cámara estéreo',  'audio',        'Rode SVM (Stereo VideoMic)',                    ''),
  ('Micrófono dinámico 1',         'audio',        'Zoom ZDM-1',                                    ''),
  ('Micrófono dinámico 2',         'audio',        'Zoom ZDM-1',                                    ''),
  ('Micrófono dinámico 3',         'audio',        'Zoom ZDM-1',                                    ''),
  ('Grabadora de podcast',         'audio',        'Zoom PodTrak P4',                               ''),
  ('Cámara compacta',              'camaras',      'Leica D-Lux 8',                                 ''),
  ('Cámara mirrorless Lumix GF1',  'camaras',      'Panasonic Lumix DMC-GF1',                       ''),
  ('Cámara mirrorless Lumix GX8',  'camaras',      'Panasonic Lumix DMC-GX8',                       ''),
  ('Cámara mirrorless Sony α6000', 'camaras',      'Sony Alpha 6000 (ILCE-6000)',                   ''),
  ('Videocámara',                  'camaras',      'Canon XA65 4K',                                 ''),
  ('Lente fijo 20 mm',             'lentes',       'Panasonic Lumix G 20 mm f/1.7 ASPH',            'Filtro UV Tiffen 46 mm'),
  ('Lente macro 45 mm',            'lentes',       'Panasonic Leica DG Macro-Elmarit 45 mm f/2.8',  ''),
  ('Lente gran angular 20-35 mm',  'lentes',       'Tokina AT-X Pro 20-35 mm',                      'Filtro UV Marumi MC-UV 77 mm'),
  ('Luz LED 1',                    'iluminacion',  'PL-36',                                         ''),
  ('Luz LED 2',                    'iluminacion',  'PL-36',                                         ''),
  ('Luz LED 3',                    'iluminacion',  'PL-36',                                         ''),
  ('Luz LED 4',                    'iluminacion',  'PL-36',                                         ''),
  ('Trípode fotográfico',          'soportes',     'Manfrotto 190',                                 ''),
  ('Mezclador de video en vivo',   'monitoreo',    'Blackmagic Design ATEM Mini Pro',               ''),
  ('Proyector',                    'monitoreo',    'Acer X1120H DLP (FSV1101)',                     ''),
  ('Notebook 1',                   'computacion',  'Dell Latitude 7490',                            ''),
  ('Notebook 2',                   'computacion',  'Dell Latitude 7490',                            ''),
  ('Chromebook 1',                 'computacion',  'Lenovo 100e Chromebook 2nd Gen AST (82CD)',     ''),
  ('Chromebook 2',                 'computacion',  'Lenovo 100e Chromebook 2nd Gen AST (82CD)',     ''),
  ('Chromebook 3',                 'computacion',  'Lenovo 100e Chromebook 2nd Gen AST (82CD)',     ''),
  ('Chromebook 4',                 'computacion',  'Lenovo 100e Chromebook 2nd Gen AST (82CD)',     ''),
  ('Mac mini 1',                   'computacion',  'Apple Mac mini M1 (2020)',                      ''),
  ('Mac mini 2',                   'computacion',  'Apple Mac mini M1 (2020)',                      ''),
  ('Mac mini 3',                   'computacion',  'Apple Mac mini M1 (2020)',                      ''),
  ('Mac mini 4',                   'computacion',  'Apple Mac mini M1 (2020)',                      ''),
  ('Computador de escritorio 1',   'computacion',  'Gabinete Windows',                              ''),
  ('Computador de escritorio 2',   'computacion',  'Gabinete Windows',                              ''),
  ('Computador de escritorio 3',   'computacion',  'Gabinete Windows',                              ''),
  ('Computador de escritorio 4',   'computacion',  'Gabinete Windows',                              ''),
  ('Computador de escritorio 5',   'computacion',  'Gabinete Windows',                              ''),
  ('Computador de escritorio 6',   'computacion',  'Gabinete Windows',                              '')
) as v(nombre, categoria, marca, incluye)
where not exists (select 1 from public.inventario_equipos e where e.nombre = v.nombre);
