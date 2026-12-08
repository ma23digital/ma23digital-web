import Link from 'next/link';
import articles from '../data/articles.json';

export const metadata = {
  title: 'Blog & Artikel Teknologi Bisnis | MA23DIGITAL',
  description:
    'Kumpulan artikel praktis seputar pembuatan invoice bisnis, pengembangan website & custom system, dokumentasi teknis, serta pengolahan data oleh MA23DIGITAL.',
  alternates: {
    canonical: 'https://ma23digital.my.id/blog',
  },
};

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-800 pb-20">
      {/* Header Blog */}
      <section className="bg-slate-900 text-white py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <Link
            href="/"
            className="text-xs font-semibold text-cyan-400 hover:underline inline-block mb-4"
          >
            ← Kembali ke Beranda
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Blog & Wawasan Teknologi
          </h1>
          <p className="text-slate-300 text-sm md:text-base max-w-2xl leading-relaxed">
            Panduan praktis seputar pengembangan website, custom system, dokumentasi aplikasi, pengolahan data, serta produktivitas administrasi bisnis.
          </p>
        </div>
      </section>

      {/* Daftar Artikel */}
      <section className="max-w-5xl mx-auto px-6 -mt-8">
        <div className="grid md:grid-cols-3 gap-6">
          {articles.map((article) => (
            <article
              key={article.slug}
              className="bg-white rounded-2xl shadow-md border border-slate-200 p-6 flex flex-col justify-between hover:border-lime-500 transition"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs mb-3">
                  <span className="font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
                    {article.category}
                  </span>
                  <span className="text-slate-400">{article.readTime}</span>
                </div>

                <h2 className="text-lg font-bold text-slate-900 mb-2 leading-snug">
                  <Link
                    href={`/blog/${article.slug}`}
                    className="hover:text-blue-600 transition"
                  >
                    {article.title}
                  </Link>
                </h2>

                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  {article.excerpt}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  {new Date(article.publishedAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
                <Link
                  href={`/blog/${article.slug}`}
                  className="font-bold text-slate-900 hover:text-emerald-600 transition"
                >
                  Baca Selengkapnya →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}