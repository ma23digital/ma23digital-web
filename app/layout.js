import './globals.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

const siteUrl = 'https://ma23digital.my.id';
const defaultTitle =
  'MA23DIGITAL | Jasa Pengembangan Website, Dokumentasi Aplikasi & Pengolahan Data';
const defaultDescription =
  'Mitra teknologi di Bandung untuk jasa pembuatan website, custom system, dokumentasi aplikasi, pengolahan data, bug fixing, maintenance, dan invoice online gratis.';

export const metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: defaultTitle,
    template: '%s | MA23DIGITAL',
  },

  description: defaultDescription,

  keywords: [
    'jasa pembuatan website',
    'jasa pengembangan website',
    'jasa pembuatan web',
    'jasa web development',
    'jasa website custom',
    'custom system',
    'dokumentasi aplikasi',
    'pengolahan data',
    'software development',
    'web application',
    'bug fixing website',
    'maintenance website',
    'integrasi API',
    'Laravel developer',
    'CodeIgniter developer',
    'Next.js developer',
    'invoice online gratis',
    'pembuat invoice gratis',
    'MA23DIGITAL',
    'MA23 Digital Bandung',
  ],

  authors: [
    {
      name: 'Maulana Septiyadi',
      url: siteUrl,
    },
  ],

  creator: 'Maulana Septiyadi',
  publisher: 'MA23DIGITAL',

  alternates: {
    canonical: '/',
  },

  openGraph: {
    title: defaultTitle,
    description: defaultDescription,
    url: siteUrl,
    siteName: 'MA23DIGITAL',
    locale: 'id_ID',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'MA23DIGITAL - Jasa Pengembangan Website, Dokumentasi Aplikasi & Pengolahan Data',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: defaultTitle,
    description: defaultDescription,
    images: ['/og-image.png'],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },

  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'MA23DIGITAL',
  url: siteUrl,
  logo: `${siteUrl}/logo.png`,
  image: `${siteUrl}/og-image.png`,
  description: defaultDescription,
  sameAs: [
    'https://www.instagram.com/ma23digital/',
    'https://www.tiktok.com/@ma23digital',
  ],
  founder: {
    '@type': 'Person',
    name: 'Maulana Septiyadi',
  },
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Bandung',
    addressRegion: 'Jawa Barat',
    addressCountry: 'ID',
  },
  areaServed: {
    '@type': 'Country',
    name: 'Indonesia',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="scroll-smooth">
      <head>
        {/* Google Search Console Verification */}
        <meta
          name="google-site-verification"
          content="RqOyLMyw8iVVVgjchf3ZnN9Wi6-nFppl7jLzUMGQhnk"
        />
        <meta
          name="google-site-verification"
          content="33G6XKk43mOGWbLsSD7Ff58Kl5FGee-UhlF1Mt9JPpM"
        />
        {/* Google AdSense Script */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8864480583512848"
          crossOrigin="anonymous"
        />
        {/* Structured Data (JSON-LD) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-slate-50 text-slate-800 antialiased min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}