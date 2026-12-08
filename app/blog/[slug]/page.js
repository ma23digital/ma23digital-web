import Link from 'next/link';
import { notFound } from 'next/navigation';
import articles from '../../data/articles.json';

export async function generateStaticParams() {
  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);

  if (!article) {
    return {
      title: 'Artikel Tidak Ditemukan | MA23DIGITAL',
    };
  }

  return {
    title: `${article.title} | MA23DIGITAL`,
    description: article.excerpt,
    alternates: {
      canonical: `https://ma23digital.my.id/blog/${article.slug}`,
    },
  };
}

export default async function ArticleDetailPage({ params }) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);

  if (!article) {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    author: {
      '@type': 'Person',
      name: article.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'MA23DIGITAL',
      url: 'https://ma23digital.my.id',
    },
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800 py-12 px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="max-w-3xl mx-auto bg-white rounded-2xl shadow-md border border-slate-200 p-7 md:p-10">
        <Link
          href="/blog"
          className="text-xs font-semibold text-blue-600 hover:underline inline-block mb-5"
        >
          ← Kembali ke Daftar Artikel
        </Link>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mb-3">
          <span className="font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
            {article.category}
          </span>
          <span>•</span>
          <span>
            {new Date(article.publishedAt).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </span>
          <span>•</span>
          <span>{article.readTime}</span>
        </div>

        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-snug mb-4">
          {article.title}
        </h1>

        <p className="text-sm text-slate-500 pb-6 mb-6 border-b border-slate-100">
          Ditulis oleh <strong className="text-slate-700">{article.author}</strong> — MA23DIGITAL
        </p>

        <div className="space-y-6 text-slate-700 leading-relaxed text-sm md:text-base">
          {article.sections.map((section, idx) => (
            <section key={idx} className="space-y-3">
              <h2 className="text-lg md:text-xl font-bold text-slate-900">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph, pIdx) => (
                <p key={pIdx}>{paragraph}</p>
              ))}
            </section>
          ))}
        </div>

        {/* Call to Action di Akhir Artikel */}
        <div className="mt-10 p-6 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-bold text-base text-lime-400">
              {article.ctaType === 'invoice'
                ? 'Butuh Membuat Invoice Sekarang?'
                : 'Butuh Bantuan Pengembangan atau Dokumentasi Sistem?'}
            </p>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              {article.ctaType === 'invoice'
                ? 'Gunakan pembuat invoice online gratis dari MA23DIGITAL tanpa registrasi dan langsung cetak PDF.'
                : 'Konsultasikan kebutuhan website, custom system, maupun dokumentasi teknis Anda bersama MA23DIGITAL.'}
            </p>
          </div>

          <Link
            href={article.ctaType === 'invoice' ? '/invoice' : '/#kontak'}
            className="shrink-0 bg-lime-500 hover:bg-lime-400 text-slate-950 font-bold text-xs px-5 py-3 rounded-xl text-center transition"
          >
            {article.ctaType === 'invoice'
              ? 'Coba Invoice Gratis →'
              : 'Konsultasi Sekarang →'}
          </Link>
        </div>
      </article>
    </main>
  );
}