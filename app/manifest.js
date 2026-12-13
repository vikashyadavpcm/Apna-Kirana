export default function manifest() {
  return {
    name: 'अपना किराना स्टोर',
    short_name: 'Apna Kirana',
    description: 'तेज़ होम डिलीवरी • बाज़ार से सस्ता रेट',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#15803d',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}