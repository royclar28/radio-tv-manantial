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
    id: 'demo-hls-manantial',
    title: 'Señal TV de Prueba (Streaming .m3u8)',
    category: 'TV en Vivo',
    url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    description: 'Transmisión de prueba en formato HLS (.m3u8). Lista para enlazar tu servidor de TV o películas desde el Panel de la Dirección.',
    created_at: '2026-12-26T00:00:00.000Z',
  },
];
