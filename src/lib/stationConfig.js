// Configuracion centralizada de la emisora (numeros de contacto y categorias de video)

export const CABIN_PHONES = [
  {
    id: 'principal',
    label: 'Cabina Principal',
    display: '+58 422-6690007',
    raw: '584226690007',
  },
  {
    id: 'linea2',
    label: 'Línea 2',
    display: '+58 416-1068639',
    raw: '584161068639',
  },
  {
    id: 'linea3',
    label: 'Línea 3',
    display: '+58 414-5548166',
    raw: '584145548166',
  },
  {
    id: 'linea4',
    label: 'Línea 4',
    display: '+58 412-0121183',
    raw: '584120121183',
  },
];

export const VIDEO_CATEGORIES = [
  'Película',
  'TV en Vivo',
  'Predicación',
  'Documental',
];

export const DEFAULT_VIDEOS = [
  {
    id: 'demo-cine-dios',
    title: 'Cine Cristiano en Vivo — Señal de Prueba (.m3u8)',
    category: 'Película',
    url: 'https://canal.mediaserver.com.co/live/cinedios.m3u8',
    description: 'Canal de cine y películas cristianas en español (stream de prueba HLS .m3u8 mientras montan su propio servidor en enero).',
    created_at: '2026-12-26T00:00:00.000Z',
  },
  {
    id: 'demo-bethel-tv',
    title: 'TV Cristiana en Vivo — Señal de Respaldo (.m3u8)',
    category: 'TV en Vivo',
    url: 'https://alfa.betheltv.tv/srt/3_abr/playlist.m3u8',
    description: 'Señal cristiana en español en directo (formato HLS .m3u8 de demostración).',
    created_at: '2026-12-26T00:00:00.000Z',
  },
];
