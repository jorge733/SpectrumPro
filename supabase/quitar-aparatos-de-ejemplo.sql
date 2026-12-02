-- Quita los 31 aparatos de ejemplo que cargó la primera versión de
-- supabase/migrations/20261202000000_inventario.sql (cámaras, lentes, luces… con nombres genéricos).
-- También se borran sus reservas e historial. Los aparatos agregados desde la plataforma
-- con otro nombre no se tocan.
-- Ejecútalo una vez en Supabase → SQL Editor. Se puede ejecutar más de una vez.

-- Al terminar muestra la lista de los aparatos que se quitaron.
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
returning nombre;
