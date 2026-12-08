'use client';

import { useState } from 'react';

const WHATSAPP_NUMBER = '6281234567890'; // Ganti dengan nomor WhatsApp aktif MA23DIGITAL

const SERVICE_OPTIONS = [
  'Pengembangan Website & Sistem Custom',
  'Kustomisasi, Bug Fixing & Maintenance',
  'Dokumentasi Teknis & Pengolahan Data',
  'Konsultasi / Kebutuhan Lainnya',
];

export default function ContactSection() {
  const [clientName, setClientName] = useState('');
  const [serviceType, setServiceType] = useState(SERVICE_OPTIONS[0]);
  const [projectBrief, setProjectBrief] = useState('');

  const quickWaUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Halo MA23DIGITAL, saya ingin berkonsultasi mengenai kebutuhan website/sistem.'
  )}`;

  const handleSendWhatsApp = (e) => {
    e.preventDefault();
    const lines = [
      'Halo *MA23DIGITAL*, saya ingin berkonsultasi proyek:',
      clientName.trim() ? `• *Nama / Usaha:* ${clientName.trim()}` : null,
      `• *Layanan:* ${serviceType}`,
      projectBrief.trim()
        ? `• *Kebutuhan:* ${projectBrief.trim()}`
        : '• *Kebutuhan:* Mohon info detail alur kerja dan estimasi biaya.',
    ].filter(Boolean);

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      lines.join('\n')
    )}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleSendEmail = () => {
    const subject = `Konsultasi ${serviceType} - ${clientName.trim() || 'Calon Klien'}`;
    const body = [
      'Halo MA23DIGITAL,',
      '',
      `Nama / Usaha: ${clientName.trim() || '-'}`,
      `Layanan: ${serviceType}`,
      `Ringkasan Kebutuhan:\n${projectBrief.trim() || '-'}`,
    ].join('\n');

    window.location.href = `mailto:ma23digital@gmail.com?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section id="kontak" className="max-w-5xl mx-auto p-6 scroll-mt-20">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-slate-900 mb-3">Hubungi Kami</h2>
        <p className="text-slate-600 max-w-2xl mx-auto text-sm md:text-base">
          Konsultasikan kebutuhan pembuatan website, dokumentasi sistem, dan pengolahan data Anda bersama MA23DIGITAL.
        </p>
      </div>

      <div className="grid md:grid-cols-12 gap-6 items-stretch">
        {/* Kartu Identitas Studio & CTA WhatsApp Langsung */}
        <div className="md:col-span-5 bg-slate-900 text-white p-7 rounded-2xl shadow-xl border border-slate-800 flex flex-col justify-between">
          <div>
            <p className="font-bold text-xl text-lime-400 mb-1">MA23DIGITAL</p>
            <p className="text-xs text-slate-400 font-semibold mb-5">
              Studio Pengembangan Custom System & Website
            </p>

            <div className="space-y-2.5 text-sm text-slate-300">
              <p>
                <strong className="text-white">Owner:</strong> Maulana Septiyadi
              </p>
              <p>
                <strong className="text-white">Email:</strong>{' '}
                <a
                  href="mailto:ma23digital@gmail.com"
                  className="text-cyan-400 hover:underline"
                >
                  ma23digital@gmail.com
                </a>
              </p>
            </div>

            <div className="mt-5 pt-5 border-t border-slate-800">
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Alamat Studio:
              </p>
              <p className="text-sm text-slate-200 leading-relaxed">
                Cluster Magnolia Puri Harmoni Pasir Mukti Blok N1 No.19
                <br />
                Kec. Citeureup, Kab. Bogor, Jawa Barat 16810
              </p>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-800">
            <a
              href={quickWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 px-4 rounded-xl text-sm transition shadow-lg shadow-emerald-500/20"
            >
              💬 Konsultasi Cepat via WhatsApp
            </a>
          </div>
        </div>

        {/* Form Ringkas Kebutuhan Proyek */}
        <form
          onSubmit={handleSendWhatsApp}
          className="md:col-span-7 bg-white p-7 rounded-2xl shadow-md border border-slate-200 flex flex-col justify-between space-y-4"
        >
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Kirim Ringkasan Kebutuhan Proyek
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Isi detail singkat di bawah ini untuk langsung terhubung ke WhatsApp atau Email kami.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Nama / Perusahaan
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Contoh: Budi / PT Maju Jaya"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-service"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Jenis Layanan
                </label>
                <select
                  id="contact-service"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-emerald-500"
                >
                  {SERVICE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-brief"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Deskripsi Singkat Kebutuhan
              </label>
              <textarea
                id="contact-brief"
                rows={4}
                value={projectBrief}
                onChange={(e) => setProjectBrief(e.target.value)}
                placeholder="Ceritakan fitur yang dibutuhkan, kendala sistem saat ini, atau target waktu pengerjaan..."
                className="w-full border border-slate-300 rounded-xl p-3.5 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 pt-2">
            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-xl text-sm transition cursor-pointer"
            >
              Kirim ke WhatsApp →
            </button>
            <button
              type="button"
              onClick={handleSendEmail}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-3 px-4 rounded-xl text-sm border border-slate-300 transition cursor-pointer"
            >
              ✉️ Kirim via Email
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}