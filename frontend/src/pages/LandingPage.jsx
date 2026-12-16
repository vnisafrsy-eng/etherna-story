import { Check, ArrowRight, ChevronDown, X } from 'lucide-react';
import { useState } from 'react';
import { useBooking } from '../context/BookingContext';

const FAQ_ITEMS = [
  {
    q: 'Apakah saya bisa pesan lebih dari 1 jam?',
    a: 'Bisa. Di halaman Cek Jadwal, kamu cukup klik beberapa kotak jam sekaligus (misalnya 09.00 - 10.00 dan 10.00 - 11.00). Total biaya akan otomatis dihitung Rp 350.000 dikalikan jumlah jam.',
  },
  {
    q: 'Apakah harga Rp 350.000/jam bisa berubah saat musim wisuda?',
    a: 'Tidak. Harga Rp 350.000 per jam berlaku tetap setiap hari, baik hari biasa maupun akhir pekan dan musim wisuda.',
  },
  {
    q: 'Kapan dan bagaimana hasil foto dikirim?',
    a: 'Setelah sesi foto selesai dan diolah oleh fotografer, link folder Google Drive berisi seluruh foto resolusi penuh akan langsung muncul di halaman Pesanan Saya.',
  },
  {
    q: 'Bagaimana jika waktu pembayaran saya habis?',
    a: 'Jangan khawatir. Jadwal jam kamu masih kami simpan sementara selama pesanan belum dibatalkan. Kamu bisa langsung klik tombol Bayar Ulang Sekarang di halaman Pesanan Saya.',
  },
];

export default function LandingPage({ onSelectPackage, onGoToBooking }) {
  const { packages, sitePhotos, portfolio } = useBooking();
  const [openFaq, setOpenFaq] = useState(0);
  const [portfolioCategory, setPortfolioCategory] = useState('Semua');
  const [showAllPortfolio, setShowAllPortfolio] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState(null);

  const filteredPortfolio = (portfolio || []).filter((item) =>
    portfolioCategory === 'Semua'
      ? true
      : String(item.category || '').toLowerCase() === portfolioCategory.toLowerCase()
  );

  const visiblePortfolio = showAllPortfolio
    ? filteredPortfolio
    : filteredPortfolio.slice(0, 6);

  return (
    <div className="space-y-16 sm:space-y-20 pb-10">
      {/* 0. GALERI PORTOFOLIO EDITORIAL DI BAGIAN ATAS */}
      {(portfolio || []).length > 0 && (
        <section id="portofolio" className="pt-2 space-y-4">
          {/* Header Galeri + Pill Filter Kategori (tidak bertabrakan dengan Navbar) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9E692B]">
                Portofolio Pilihan
              </span>
              <span className="h-px w-8 bg-[#D4BEAA] hidden sm:inline-block" />
              <span className="text-xs text-[#6E5A4C] hidden sm:inline">
                Hasil pemotretan Etherna Story
              </span>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 bg-[#EFE6DA]/70 border border-[#E4D7C8] rounded-full p-1 self-start sm:self-auto">
              {['Semua', 'Wisuda', 'Sidang Skripsi'].map((cat) => {
                const isActive = portfolioCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setPortfolioCategory(cat);
                      setShowAllPortfolio(false);
                    }}
                    className={`px-3.5 py-1 rounded-full text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[#4A3222] text-[#FFFFFF]'
                        : 'text-[#6E5A4C] hover:text-[#261A12]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grid Mosaik Tanpa Jarak (3 Kolom x 2 Baris di Desktop) */}
          {visiblePortfolio.length === 0 ? (
            <div className="py-10 text-center text-xs sm:text-sm text-[#6E5A4C] border border-[#E4D7C8] bg-[#FFFFFF]">
              Belum ada foto portofolio untuk kategori {portfolioCategory}.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-0 border border-[#E4D7C8] overflow-hidden">
              {visiblePortfolio.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreviewPhoto(item)}
                  className="group relative aspect-square w-full bg-[#EFE6DA] overflow-hidden text-left focus:outline-none"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#261A12]/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 sm:p-4">
                    <span className="text-[10px] uppercase tracking-wider text-[#F5ECE1]/90 font-semibold">
                      {item.category || 'Wisuda'}
                    </span>
                    <p className="font-serif text-xs sm:text-sm font-bold text-[#FFFFFF] line-clamp-1">
                      {item.title}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {filteredPortfolio.length > 6 && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setShowAllPortfolio((prev) => !prev)}
                className="text-xs font-semibold text-[#4A3222] hover:text-[#261A12] underline underline-offset-4"
              >
                {showAllPortfolio
                  ? 'Tampilkan Lebih Sedikit'
                  : `Lihat Semua Portofolio (${filteredPortfolio.length})`}
              </button>
            </div>
          )}
        </section>
      )}

      {/* 1. HERO SECTION EDITORIAL (2 Kolom Asimetris) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center pt-6 sm:pt-10 border-t border-[#E4D7C8]">
        {/* Kolom Kiri */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E692B]">
              Etherna Story • Wisuda &amp; Sidang Skripsi
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#261A12] leading-[1.12] tracking-tight">
              Abadikan Momen Kelulusan Tanpa Antre Chat Admin
            </h1>
            <p className="text-base sm:text-lg text-[#6E5A4C] leading-relaxed max-w-xl">
              Lihat jam kosong secara langsung, pilih paket sendiri atau grup sesuai kebutuhan, dan kunci jadwalmu dalam hitungan menit.
            </p>
          </div>

          {/* Primary CTA */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onGoToBooking}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-sm font-semibold transition-colors"
            >
              Lihat Jadwal Kosong
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#paket-foto"
              className="inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-transparent hover:bg-[#EFE6DA] text-[#261A12] border border-[#D4BEAA] text-sm font-medium transition-colors"
            >
              Lihat Pilihan Paket
            </a>
          </div>

          {/* 3 Langkah Minimalis Editorial (Tanpa Kotak) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-7 border-t border-[#E4D7C8]">
            <div className="space-y-1.5">
              <span className="font-serif text-sm font-bold text-[#9E692B]">01</span>
              <p className="text-sm font-semibold text-[#261A12]">Pilih Jadwal</p>
              <p className="text-xs text-[#6E5A4C] leading-relaxed">
                Pilih paket, tanggal, dan jam yang masih tersedia.
              </p>
            </div>
            <div className="space-y-1.5">
              <span className="font-serif text-sm font-bold text-[#9E692B]">02</span>
              <p className="text-sm font-semibold text-[#261A12]">Bayar Otomatis</p>
              <p className="text-xs text-[#6E5A4C] leading-relaxed">
                QRIS &amp; Virtual Account terverifikasi instan tanpa bukti manual.
              </p>
            </div>
            <div className="space-y-1.5">
              <span className="font-serif text-sm font-bold text-[#9E692B]">03</span>
              <p className="text-sm font-semibold text-[#261A12]">Langsung Foto</p>
              <p className="text-xs text-[#6E5A4C] leading-relaxed">
                Datang sesuai jam pilihanmu, fotografer siap memotret.
              </p>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Potret Editorial Berbingkai Lengkungan */}
        <div className="lg:col-span-5">
          <div className="relative max-w-md mx-auto lg:ml-auto">
            <div className="overflow-hidden rounded-t-[180px] rounded-b-xl bg-[#EFE6DA] border border-[#E4D7C8]">
              <img
                src={sitePhotos?.heroImage || '/images/hero-graduation.jpg'}
                alt="Potret wisudawan bergaya editorial di Etherna Story"
                onError={(e) => {
                  if (!e.currentTarget.src.endsWith('/images/hero-graduation.jpg')) {
                    e.currentTarget.src = '/images/hero-graduation.jpg';
                  }
                }}
                className="w-full aspect-[4/5] object-cover"
              />
            </div>
            <div className="flex items-center justify-between pt-3 px-1 text-xs text-[#6E5A4C]">
              <span>
                {sitePhotos?.heroCaption || 'Etherna Story Studio • Senopati & Area Kampus'}
              </span>
              <span className="font-semibold text-[#7C501B]">Mulai Rp 120rb/org</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PILIHAN PAKET UTAMA (SENDIRI & GRUP) */}
      <section id="paket-foto" className="space-y-8 pt-6 border-t border-[#E4D7C8]">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#261A12]">
            Pilih Paket Foto
          </h2>
          <p className="text-sm sm:text-base text-[#6E5A4C]">
            Tersedia paket sendiri (Rp 350.000 / jam) maupun paket grup (1–5 orang Rp 150.000/orang/jam; 6–12 orang Rp 120.000/orang/jam).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {packages.map((pkg, idx) => {
            const isPrimaryBadge = idx === 0;
            const isPerPerson =
              pkg.pricingMode === 'per_person' ||
              pkg.id === 'grup-wisuda' ||
              pkg.id === 'grup-sidang';
            return (
              <div
                key={pkg.id}
                className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="overflow-hidden rounded-lg border border-[#E4D7C8] bg-[#EFE6DA]">
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      onError={(e) => {
                        const fallback =
                          pkg.id === 'sidang'
                            ? '/images/paket-sidang.jpg'
                            : '/images/paket-wisuda.jpg';
                        if (!e.currentTarget.src.endsWith(fallback)) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                      className="w-full aspect-[16/10] object-cover"
                    />
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span
                        className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-md ${
                          isPrimaryBadge
                            ? 'bg-[#F5ECE1] text-[#7C501B] border border-[#D4BEAA]'
                            : 'bg-[#FAF6F0] text-[#6E5A4C] border border-[#E4D7C8]'
                        }`}
                      >
                        {pkg.badge}
                      </span>
                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#261A12] pt-1">
                        {pkg.name}
                      </h3>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-lg sm:text-xl font-bold text-[#261A12] tabular-nums">
                        {isPerPerson
                          ? 'Rp 120rb–150rb'
                          : `Rp ${pkg.pricePerHour.toLocaleString('id-ID')}`}
                      </p>
                      <p className="text-xs text-[#6E5A4C]">
                        {isPerPerson ? 'per orang / jam' : 'per jam'}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-[#6E5A4C] leading-relaxed">
                    {pkg.shortDesc}
                  </p>

                  <ul className="space-y-2.5 pt-3 border-t border-[#E4D7C8]">
                    {pkg.facilities.map((facility, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-[#261A12]"
                      >
                        <Check className="w-4 h-4 text-[#4A3222] shrink-0 mt-0.5" />
                        <span>{facility}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPackage(pkg.id)}
                  className="w-full py-3 px-4 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  Pilih {pkg.name.split(' (')[0]}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. PERTANYAAN YANG SERING DITANYAKAN */}
      <section className="space-y-6 pt-6 border-t border-[#E4D7C8]">
        <div className="max-w-2xl space-y-1.5">
          <h2 className="font-serif text-2xl font-bold text-[#261A12]">
            Hal yang Sering Ditanyakan
          </h2>
          <p className="text-sm text-[#6E5A4C]">
            Penjelasan singkat sebelum kamu memesan jadwal foto.
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg divide-y divide-[#E4D7C8]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="p-5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm sm:text-base font-semibold text-[#261A12]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6E5A4C] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="text-sm text-[#6E5A4C] leading-relaxed mt-3 pr-6">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* MODAL PRATINJAU FOTO PORTOFOLIO */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 bg-[#261A12]/70 flex items-center justify-center p-4"
          onClick={() => setPreviewPhoto(null)}
        >
          <div
            className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg max-w-2xl w-full overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E4D7C8]">
              <div className="space-y-0.5 pr-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9E692B]">
                  {previewPhoto.category || 'Wisuda'}
                </span>
                <h3 className="font-serif text-lg font-bold text-[#261A12]">
                  {previewPhoto.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                aria-label="Tutup pratinjau"
                className="p-1.5 rounded-lg text-[#6E5A4C] hover:text-[#261A12] hover:bg-[#FAF6F0]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-[#FAF6F0] max-h-[70vh] overflow-hidden flex items-center justify-center">
              <img
                src={previewPhoto.image}
                alt={previewPhoto.title}
                className="w-full max-h-[70vh] object-contain"
              />
            </div>
            {previewPhoto.caption && (
              <div className="px-5 py-3.5 border-t border-[#E4D7C8] text-xs sm:text-sm text-[#6E5A4C]">
                {previewPhoto.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
