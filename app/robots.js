export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
      },
    ],
    sitemap: 'https://ma23digital.my.id/sitemap.xml',
    host: 'https://ma23digital.my.id',
  };
}