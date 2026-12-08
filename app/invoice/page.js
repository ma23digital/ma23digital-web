'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

const PROFILE_STORAGE_KEY = 'ma23_invoice_sender_profile_v1';

const CURRENCY_CONFIG = {
  IDR: { label: 'IDR (Rp)', symbol: 'Rp', locale: 'id-ID', decimals: 0 },
  USD: { label: 'USD ($)', symbol: '$', locale: 'en-US', decimals: 2 },
  SGD: { label: 'SGD (S$)', symbol: 'S$', locale: 'en-SG', decimals: 2 },
};

const FAQ_ITEMS = [
  {
    q: 'Apakah pembuat invoice online di MA23DIGITAL benar-benar gratis?',
    a: 'Ya, gratis sepenuhnya tanpa batasan jumlah invoice, tanpa watermark tambahan, dan tidak memerlukan pendaftaran akun.',
  },
  {
    q: 'Apakah data tagihan dan logo perusahaan saya disimpan di server?',
    a: 'Tidak. Seluruh proses pembuatan invoice, unggah logo, perhitungan pajak, hingga unduh PDF/Excel berjalan langsung di browser Anda. Fitur Simpan Profil hanya menyimpan data pengirim secara lokal di perangkat Anda (localStorage).',
  },
  {
    q: 'Bagaimana cara menyimpan invoice menjadi file PDF?',
    a: 'Klik tombol "Cetak / PDF" di bagian atas form, lalu pada jendela cetak browser pilih tujuan (Destination) "Save as PDF" atau "Simpan sebagai PDF". Layout otomatis menyesuaikan ukuran kertas A4.',
  },
  {
    q: 'Bisakah saya menghitung PPN atau potongan PPh 23 secara otomatis?',
    a: 'Bisa. Gunakan kolom Pajak atau tombol preset cepat (11%, 12%, atau 2%) di bagian bawah form untuk menghitung nilai pajak secara otomatis berdasarkan subtotal dikurangi diskon.',
  },
];

export default function InvoicePage() {
  const getTodayFormatted = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
  };

  // State Identitas & Header
  const [logo, setLogo] = useState(null);
  const [currency, setCurrency] = useState('IDR');
  const [invoiceNo, setInvoiceNo] = useState(`INV-${getTodayFormatted()}-0001`);
  const [companyName, setCompanyName] = useState('MA23 Digital');
  const [billTo, setBillTo] = useState('');
  const [shipTo, setShipTo] = useState('');
  const [invoiceDate, setInvoiceDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [poNumber, setPoNumber] = useState(`PO-${getTodayFormatted()}-0001`);

  // State Item Baris Barang/Jasa
  const [items, setItems] = useState([
    { id: 1, description: '', quantity: 1, rate: 0 },
  ]);

  // State Footer, Catatan & Ketentuan
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState('');

  // State Pajak, Diskon & Pengiriman
  const [taxPercent, setTaxPercent] = useState(0);
  const [showDiscount, setShowDiscount] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [showShipping, setShowShipping] = useState(false);
  const [shippingAmount, setShippingAmount] = useState(0);
  const [amountPaid, setAmountPaid] = useState(0);

  // State Notifikasi & FAQ
  const [statusMessage, setStatusMessage] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const showToast = (msg) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 3000);
  };

  // Muat profil pengirim tersimpan saat pertama dibuka
  useEffect(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.companyName) setCompanyName(parsed.companyName);
        if (parsed.logo) setLogo(parsed.logo);
        if (parsed.notes) setNotes(parsed.notes);
        if (parsed.terms) setTerms(parsed.terms);
        if (parsed.currency && CURRENCY_CONFIG[parsed.currency]) {
          setCurrency(parsed.currency);
        }
      }
    } catch {
      // Abaikan jika storage diblokir browser
    }
  }, []);

  const handleSaveProfile = () => {
    try {
      const payload = { companyName, logo, notes, terms, currency };
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(payload));
      showToast('Profil pengirim & rekening berhasil disimpan di browser.');
    } catch {
      showToast('Gagal menyimpan profil (ukuran logo terlalu besar).');
    }
  };

  const handleResetForm = () => {
    setBillTo('');
    setShipTo('');
    setInvoiceDate('');
    setDueDate('');
    setItems([{ id: Date.now(), description: '', quantity: 1, rate: 0 }]);
    setTaxPercent(0);
    setShowDiscount(false);
    setDiscountAmount(0);
    setShowShipping(false);
    setShippingAmount(0);
    setAmountPaid(0);
    setInvoiceNo(`INV-${getTodayFormatted()}-0001`);
    setPoNumber(`PO-${getTodayFormatted()}-0001`);
    showToast('Form invoice berhasil direset.');
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setLogo(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const addItem = () => {
    setItems([
      ...items,
      { id: Date.now(), description: '', quantity: 1, rate: 0 },
    ]);
  };

  const removeItem = (id) => {
    if (items.length > 1) {
      setItems(items.filter((item) => item.id !== id));
    }
  };

  const updateItem = (id, field, value) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            [field]: field === 'description' ? value : Number(value) || 0,
          };
        }
        return item;
      })
    );
  };

  // Perhitungan
  const subtotal = items.reduce(
    (acc, item) => acc + item.quantity * item.rate,
    0
  );
  const discountVal = showDiscount ? Number(discountAmount) || 0 : 0;
  const shippingVal = showShipping ? Number(shippingAmount) || 0 : 0;
  const taxVal = (subtotal - discountVal) * (Number(taxPercent) / 100);
  const total = subtotal - discountVal + taxVal + shippingVal;
  const balanceDue = total - Number(amountPaid);

  const activeCurrency = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.IDR;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat(activeCurrency.locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: activeCurrency.decimals,
      maximumFractionDigits: activeCurrency.decimals,
    }).format(amount || 0);
  };

  const formatNumber = (amount) => {
    return (amount || 0).toLocaleString(activeCurrency.locale, {
      minimumFractionDigits: activeCurrency.decimals,
      maximumFractionDigits: activeCurrency.decimals,
    });
  };

  // 1. Fungsi Cetak / Unduh PDF via Browser Print
  const handlePrintOrPdf = () => {
    window.print();
  };

  // 2. Fungsi Unduh Excel (.csv)
  const handleExportExcel = () => {
    let csvRows = [];
    const cleanCell = (val) => `"${String(val || '').replace(/"/g, '""')}"`;

    csvRows.push([cleanCell(`INVOICE #${invoiceNo}`)]);
    csvRows.push([cleanCell('Perusahaan'), cleanCell(companyName)]);
    csvRows.push([cleanCell('Tagihan Kepada'), cleanCell(billTo.replace(/\n/g, ' '))]);
    csvRows.push([cleanCell('Alamat Penagihan'), cleanCell(shipTo.replace(/\n/g, ' '))]);
    csvRows.push([cleanCell('Tanggal'), cleanCell(invoiceDate)]);
    csvRows.push([cleanCell('Jatuh Tempo'), cleanCell(dueDate)]);
    csvRows.push([cleanCell('Nomor PO'), cleanCell(poNumber)]);
    csvRows.push([]);

    csvRows.push([
      cleanCell('Deskripsi'),
      cleanCell('Kuantitas'),
      cleanCell(`Harga Satuan (${currency})`),
      cleanCell(`Total (${currency})`),
    ]);

    items.forEach((item) => {
      csvRows.push([
        cleanCell(item.description),
        item.quantity,
        item.rate,
        item.quantity * item.rate,
      ]);
    });

    csvRows.push([]);
    csvRows.push(['', '', cleanCell('Subtotal'), subtotal]);
    if (showDiscount) csvRows.push(['', '', cleanCell('Diskon'), discountVal]);
    csvRows.push(['', '', cleanCell(`Pajak (${taxPercent}%)`), taxVal]);
    if (showShipping) csvRows.push(['', '', cleanCell('Pengiriman'), shippingVal]);
    csvRows.push(['', '', cleanCell('Total'), total]);
    csvRows.push(['', '', cleanCell('Jumlah Dibayarkan'), amountPaid]);
    csvRows.push(['', '', cleanCell('Sisa Tagihan'), balanceDue]);

    const csvString = '\uFEFF' + csvRows.map((e) => e.join(',')).join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${invoiceNo || 'Invoice'}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // 3. Salin Ringkasan Tagihan untuk WhatsApp / Email
  const handleCopySummary = async () => {
    const summaryLines = [
      `*INVOICE ${invoiceNo}*`,
      `Dari: ${companyName}`,
      billTo ? `Kepada: ${billTo.replace(/\n/g, ', ')}` : null,
      invoiceDate ? `Tanggal: ${invoiceDate}` : null,
      dueDate ? `Jatuh Tempo: ${dueDate}` : null,
      `Total Tagihan: *${formatCurrency(total)}*`,
      Number(amountPaid) > 0 ? `Sisa Tagihan: *${formatCurrency(balanceDue)}*` : null,
      notes ? `\nCatatan Pembayaran:\n${notes}` : null,
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(summaryLines.join('\n'));
      showToast('Ringkasan tagihan disalin! Siap ditempel ke WhatsApp/Email.');
    } catch {
      showToast('Tidak dapat menyalin teks otomatis di browser ini.');
    }
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* CSS Cetak Khusus 1 Halaman A4 & Sembunyikan Header Website */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          body {
            background-color: #ffffff !important;
            color: #000000 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          header,
          nav,
          footer,
          .print\\:hidden {
            display: none !important;
          }
          body * {
            visibility: hidden;
          }
          #invoice-container,
          #invoice-container * {
            visibility: visible;
          }
          #invoice-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            max-width: 100% !important;
            box-shadow: none !important;
            border: none !important;
            padding: 12mm !important;
            margin: 0 !important;
          }
          input,
          textarea {
            border: none !important;
            background: transparent !important;
            resize: none !important;
            padding: 0 !important;
          }
        }
      `}</style>

      <div className="min-h-screen bg-slate-100 p-3 md:p-6 text-slate-800">
        {/* Bar Navigasi & Tombol Aksi Utama */}
        <div className="max-w-4xl mx-auto mb-3 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 print:hidden">
          <Link
            href="/"
            className="text-xs md:text-sm font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1"
          >
            ← Kembali ke Beranda
          </Link>
          <div className="grid grid-cols-3 sm:flex gap-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold px-3 py-2.5 rounded-lg text-xs md:text-sm transition shadow-sm flex items-center justify-center gap-1 cursor-pointer"
            >
              📋 Salin WA
            </button>
            <button
              type="button"
              onClick={handlePrintOrPdf}
              className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2.5 rounded-lg text-xs md:text-sm transition shadow-sm flex items-center justify-center gap-1 cursor-pointer"
            >
              🖨️ Cetak / PDF
            </button>
            <button
              type="button"
              onClick={handleExportExcel}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-lg text-xs md:text-sm transition shadow-sm flex items-center justify-center gap-1 cursor-pointer"
            >
              📊 Unduh Excel
            </button>
          </div>
        </div>

        {/* Toolbar Utilitas (Mata Uang, Simpan Profil, Reset) */}
        <div className="max-w-4xl mx-auto mb-4 bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs print:hidden shadow-xs">
          <div className="flex items-center gap-2">
            <label htmlFor="currency-select" className="font-semibold text-slate-600">
              Mata Uang:
            </label>
            <select
              id="currency-select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="border border-slate-300 rounded-lg px-2 py-1 text-xs font-semibold bg-slate-50 focus:outline-none focus:border-emerald-500"
            >
              {Object.entries(CURRENCY_CONFIG).map(([code, cfg]) => (
                <option key={code} value={code}>
                  {cfg.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveProfile}
              className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-semibold px-3 py-1 rounded-lg transition cursor-pointer"
            >
              💾 Simpan Profil Pengirim
            </button>
            <button
              type="button"
              onClick={handleResetForm}
              className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold px-3 py-1 rounded-lg transition cursor-pointer"
            >
              ↺ Reset
            </button>
          </div>
        </div>

        {/* Toast Notifikasi */}
        {statusMessage && (
          <div className="max-w-4xl mx-auto mb-4 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow print:hidden">
            ✓ {statusMessage}
          </div>
        )}

        {/* CONTAINER INVOICE */}
        <div
          id="invoice-container"
          className="max-w-4xl mx-auto bg-white p-4 sm:p-6 md:p-8 rounded-xl shadow-md border border-slate-200 text-xs md:text-sm overflow-x-hidden"
        >
          {/* HEADER */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6">
            <div className="col-span-6 flex items-start">
              <label className="w-36 h-20 sm:w-40 sm:h-20 border-2 border-dashed border-slate-300 rounded-lg flex flex-col justify-center items-center cursor-pointer hover:border-slate-400 overflow-hidden bg-slate-50 relative group">
                {logo ? (
                  <img
                    src={logo}
                    alt="Logo"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-center p-1">
                    <span className="text-lg font-bold text-slate-400 block">
                      +
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium">
                      Tambahkan Logo
                    </span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="col-span-6 flex flex-col items-start md:items-end justify-between md:justify-start">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 uppercase tracking-wide mb-2">
                INVOICE
              </h1>
              <div className="flex items-center gap-1.5 border border-slate-300 rounded-lg px-2.5 py-1 w-full sm:w-48 bg-white">
                <span className="text-slate-400 font-bold">#</span>
                <input
                  type="text"
                  value={invoiceNo}
                  onChange={(e) => setInvoiceNo(e.target.value)}
                  className="w-full text-left md:text-right font-semibold focus:outline-none text-slate-800 text-xs"
                />
              </div>
            </div>
          </div>

          {/* DETAIL PERUSAHAAN & FORM TANGGAL */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6">
            <div className="col-span-6">
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Nama Perusahaan Anda"
                className="w-full border border-slate-300 rounded-lg p-2.5 font-semibold focus:outline-none focus:border-emerald-500 text-xs md:text-sm"
              />
            </div>

            <div className="col-span-6 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-slate-600">
                  Tanggal
                </label>
                <input
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  className="border border-slate-300 rounded-lg px-2 py-1.5 text-xs w-44 sm:w-40 text-right focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-slate-600">
                  Jatuh Tempo
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="border border-slate-300 rounded-lg px-2 py-1.5 text-xs w-44 sm:w-40 text-right focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-slate-600">
                  Nomor PO
                </label>
                <input
                  type="text"
                  value={poNumber}
                  onChange={(e) => setPoNumber(e.target.value)}
                  className="border border-slate-300 rounded-lg px-2 py-1.5 text-xs w-44 sm:w-40 text-right focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* ALAMAT PENAGIHAN */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6">
            <div className="col-span-6">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Tagihan kepada
              </label>
              <textarea
                rows={2}
                value={billTo}
                onChange={(e) => setBillTo(e.target.value)}
                placeholder="Nama / Perusahaan Klien"
                className="w-full border border-slate-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="col-span-6">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Alamat / Informasi Penagihan
              </label>
              <textarea
                rows={2}
                value={shipTo}
                onChange={(e) => setShipTo(e.target.value)}
                placeholder="(opsional)"
                className="w-full border border-slate-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* TABEL ITEM */}
          <div className="mb-6">
            <div className="hidden sm:grid grid-cols-12 bg-slate-900 text-white rounded-t-lg px-3 py-2 text-[11px] font-bold uppercase tracking-wider">
              <div className="col-span-7">Deskripsi</div>
              <div className="col-span-2 text-center">Kuantitas</div>
              <div className="col-span-2 text-right">Harga Satuan</div>
              <div className="col-span-1 text-right">Total</div>
            </div>

            <div className="space-y-3 sm:space-y-0 sm:divide-y sm:divide-slate-200 sm:border-x sm:border-b sm:border-slate-200 sm:rounded-b-lg">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="p-3 sm:p-2 bg-slate-50 sm:bg-white rounded-xl sm:rounded-none border border-slate-200 sm:border-none grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                >
                  <div className="col-span-1 sm:col-span-7 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-rose-500 sm:text-slate-300 hover:text-rose-600 font-bold text-xs p-1 print:hidden cursor-pointer"
                      title="Hapus Baris"
                    >
                      ✕
                    </button>
                    <div className="flex-1">
                      <label className="block sm:hidden text-[10px] font-semibold text-slate-500 mb-0.5">
                        Deskripsi Item #{index + 1}
                      </label>
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) =>
                          updateItem(item.id, 'description', e.target.value)
                        }
                        placeholder="Deskripsi jasa / layanan..."
                        className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 sm:py-1 text-xs focus:outline-none focus:border-emerald-500 bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:contents gap-2">
                    <div className="col-span-1 sm:col-span-2">
                      <label className="block sm:hidden text-[10px] font-semibold text-slate-500 mb-0.5">
                        Kuantitas
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(item.id, 'quantity', e.target.value)
                        }
                        className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 sm:py-1 text-xs text-center focus:outline-none focus:border-emerald-500 bg-white"
                      />
                    </div>

                    <div className="col-span-1 sm:col-span-2">
                      <label className="block sm:hidden text-[10px] font-semibold text-slate-500 mb-0.5">
                        Harga Satuan
                      </label>
                      <div className="flex items-center border border-slate-300 rounded-lg px-2 py-1.5 sm:py-1 bg-white">
                        <span className="text-[10px] text-slate-400 mr-1">
                          {activeCurrency.symbol}
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={item.rate}
                          onChange={(e) =>
                            updateItem(item.id, 'rate', e.target.value)
                          }
                          className="w-full text-right text-xs focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="col-span-1 sm:col-span-1 flex sm:flex-col justify-between sm:justify-center items-center sm:items-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200">
                    <span className="text-[10px] text-slate-500 sm:hidden font-semibold">
                      Total Baris:
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {currency} {formatNumber(item.quantity * item.rate)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addItem}
              className="mt-3 w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl text-xs border border-slate-200 transition flex justify-center items-center gap-1 print:hidden cursor-pointer shadow-sm"
            >
              <span>+</span> Tambah Item Baris
            </button>
          </div>

          {/* FOOTER CATATAN & TOTAL */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
            <div className="col-span-6 space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Catatan
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Informasi rekening bank, metode transfer, dll."
                  className="w-full border border-slate-300 focus:border-emerald-500 rounded-lg p-2.5 text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Ketentuan
                </label>
                <textarea
                  rows={2}
                  value={terms}
                  onChange={(e) => setTerms(e.target.value)}
                  placeholder="Syarat pembayaran DP, masa garansi perbaikan"
                  className="w-full border border-slate-300 focus:border-emerald-500 rounded-lg p-2.5 text-xs focus:outline-none"
                />
              </div>
            </div>

            <div className="col-span-6 space-y-2.5 bg-slate-50 sm:bg-white p-4 sm:p-0 rounded-xl border sm:border-none border-slate-200">
              <div className="flex justify-between items-center text-xs font-medium text-slate-700">
                <span>Subtotal</span>
                <span className="font-bold">{formatCurrency(subtotal)}</span>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-xs font-medium text-slate-700">Pajak</span>
                  <div className="flex items-center gap-1 border border-slate-300 rounded-lg px-2 py-1 w-28 bg-white">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={taxPercent}
                      onChange={(e) => setTaxPercent(e.target.value)}
                      className="w-full text-right text-xs focus:outline-none"
                    />
                    <span className="text-[10px] font-semibold text-slate-500">%</span>
                  </div>
                </div>
                <div className="flex justify-end gap-1.5 print:hidden">
                  {[0, 2, 11, 12].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTaxPercent(preset)}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition cursor-pointer ${
                        Number(taxPercent) === preset
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {preset === 0 ? '0%' : preset === 2 ? 'PPh 2%' : `PPN ${preset}%`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 text-[11px] font-bold text-emerald-600 pt-1 print:hidden">
                {!showDiscount && (
                  <button
                    type="button"
                    onClick={() => setShowDiscount(true)}
                    className="hover:underline cursor-pointer"
                  >
                    + Diskon
                  </button>
                )}
                {!showShipping && (
                  <button
                    type="button"
                    onClick={() => setShowShipping(true)}
                    className="hover:underline cursor-pointer"
                  >
                    + Pengiriman
                  </button>
                )}
              </div>

              {showDiscount && (
                <div className="flex justify-between items-center gap-2 text-xs">
                  <span className="text-slate-700">Diskon</span>
                  <div className="flex items-center border border-slate-300 rounded-lg px-2 py-1 w-36 bg-white">
                    <span className="text-[10px] text-slate-400 mr-1">
                      {activeCurrency.symbol}
                    </span>
                    <input
                      type="number"
                      value={discountAmount}
                      onChange={(e) => setDiscountAmount(e.target.value)}
                      className="w-full text-right text-xs focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowDiscount(false)}
                      className="ml-1.5 text-slate-400 hover:text-rose-500 font-bold text-xs print:hidden cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}

              {showShipping && (
                <div className="flex justify-between items-center gap-2 text-xs">
                  <span className="text-slate-700">Pengiriman</span>
                  <div className="flex items-center border border-slate-300 rounded-lg px-2 py-1 w-36 bg-white">
                    <span className="text-[10px] text-slate-400 mr-1">
                      {activeCurrency.symbol}
                    </span>
                    <input
                      type="number"
                      value={shippingAmount}
                      onChange={(e) => setShippingAmount(e.target.value)}
                      className="w-full text-right text-xs focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowShipping(false)}
                      className="ml-1.5 text-slate-400 hover:text-rose-500 font-bold text-xs print:hidden cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}

              <hr className="border-slate-200 my-1.5" />

              <div className="flex justify-between items-center text-base font-black text-slate-900">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>

              <div className="flex justify-between items-center gap-2 text-xs font-semibold text-slate-700 pt-1">
                <span>Jumlah dibayarkan</span>
                <div className="flex items-center border border-slate-300 rounded-lg px-2 py-1 w-36 bg-white">
                  <span className="text-[10px] text-slate-400 mr-1">
                    {activeCurrency.symbol}
                  </span>
                  <input
                    type="number"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    className="w-full text-right text-xs font-semibold text-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              <hr className="border-slate-200 my-1.5" />

              <div className="flex justify-between items-center text-base font-black text-slate-900">
                <span>Sisa</span>
                <span>{formatCurrency(balanceDue)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* PANDUAN PENGGUNAAN & FAQ (TERSEMBUNYI SAAT PRINT / PDF) */}
        <section
          aria-labelledby="invoice-guide-heading"
          className="max-w-4xl mx-auto mt-8 space-y-6 print:hidden"
        >
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <h2
              id="invoice-guide-heading"
              className="text-lg md:text-xl font-bold text-slate-900 mb-2"
            >
              Cara Membuat Invoice Online Gratis dalam 3 Langkah
            </h2>
            <p className="text-xs md:text-sm text-slate-600 mb-4 leading-relaxed">
              Alat pembuat faktur dari <strong>MA23DIGITAL</strong> dirancang untuk freelancer,
              konsultan IT, agensi kreatif, dan pelaku UMKM agar dapat menerbitkan dokumen
              penagihan rapi tanpa perlu aplikasi akuntansi yang rumit.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs md:text-sm">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                <span className="inline-block font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded mb-2">
                  1. Lengkapi Identitas
                </span>
                <p className="text-slate-600 leading-relaxed">
                  Unggah logo usaha, isi nama perusahaan pengirim, detail klien, tanggal
                  terbit, serta jatuh tempo. Klik <strong>Simpan Profil Pengirim</strong> agar
                  otomatis terisi pada invoice berikutnya.
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                <span className="inline-block font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded mb-2">
                  2. Masukkan Item & Pajak
                </span>
                <p className="text-slate-600 leading-relaxed">
                  Tambahkan rincian jasa atau barang beserta kuantitas dan harga satuan.
                  Gunakan preset pajak PPN/PPh, diskon, atau catatan nomor rekening transfer
                  pada kolom bawah.
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                <span className="inline-block font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded mb-2">
                  3. Unduh PDF / Excel
                </span>
                <p className="text-slate-600 leading-relaxed">
                  Klik <strong>Cetak / PDF</strong> untuk menyimpan dokumen siap kirim ukuran A4,{' '}
                  <strong>Unduh Excel</strong> untuk rekap CSV, atau <strong>Salin WA</strong>{' '}
                  untuk mengirim ringkasan tagihan lewat pesan singkat.
                </p>
              </div>
            </div>
          </div>

          {/* ACCORDION FAQ */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <h2 className="text-lg md:text-xl font-bold text-slate-900 mb-4">
              Pertanyaan yang Sering Diajukan (FAQ)
            </h2>
            <div className="divide-y divide-slate-200">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.q} className="py-3 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      className="w-full flex justify-between items-center text-left gap-4 py-1 font-semibold text-xs md:text-sm text-slate-900 hover:text-emerald-700 cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <span className="text-slate-400 font-bold text-base shrink-0">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-xs md:text-sm text-slate-600 leading-relaxed">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}