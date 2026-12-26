import { ArrowRight } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { useBooking } from '../context/BookingContext';

export default function LandingPage({ onGoToBooking, onOpenPricelist }) {
  const { sitePhotos, portfolio } = useBooking();
  const [activeSlide, setActiveSlide] = useState(0);

  const heroSlides = useMemo(() => {
    const list = [];
    const seen = new Set();
    const pushSlide = (src, alt) => {
      const clean = String(src || '').trim();
      if (!clean || seen.has(clean)) return;
      seen.add(clean);
      list.push({
        src: clean,
        alt: alt || 'Potret wisuda & sidang Etherna Story',
      });
    };
    if (sitePhotos?.heroImage) {
      pushSlide(sitePhotos.heroImage, sitePhotos.heroCaption || 'Etherna Story');
    }
    for (const item of portfolio || []) {
      pushSlide(item.image, item.title);
    }
    if (list.length === 0) {
      pushSlide('/images/hero-graduation.jpg', 'Potret Wisuda Etherna Story');
      pushSlide('/images/paket-wisuda.jpg', 'Paket Wisuda Etherna Story');
      pushSlide('/images/paket-sidang.jpg', 'Paket Sidang Etherna Story');
    }
    return list;
  }, [sitePhotos, portfolio]);

  useEffect(() => {
    if (heroSlides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const safeSlideIdx =
    heroSlides.length > 0 ? activeSlide % heroSlides.length : 0;

  return (
    <div className="space-y-20 sm:space-y-24 pb-10">
      {/* 0. HERO SPLIT-FADE EDITORIAL (SESI PHOTOGRAPHY STYLE) */}
      <section
        id="hero"
        className="relative overflow-hidden border border-[#E4D7C8] bg-[#EFE6DA] min-h-[520px] sm:min-h-[580px] lg:min-h-[620px] flex items-center"
      >
        {/* Slideshow Foto Latar di Sisi Kanan dengan Gradasi Menyatu */}
        <div className="absolute inset-0 lg:left-[34%] overflow-hidden">
          {heroSlides.map((slide, idx) => (
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              onError={(e) => {
                if (
                  !e.currentTarget.src.endsWith('/images/hero-graduation.jpg')
                ) {
                  e.currentTarget.src = '/images/hero-graduation.jpg';
                }
              }}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
                idx === safeSlideIdx ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-[#EFE6DA] via-[#EFE6DA]/88 sm:via-[#EFE6DA]/72 lg:via-[#EFE6DA]/45 to-transparent" />
          <div className="absolute inset-0 bg-[#EFE6DA]/50 lg:bg-transparent" />
        </div>

        {/* Konten Teks Editorial di Sisi Kiri */}
        <div className="relative z-10 w-full lg:w-[56%] px-6 py-12 sm:px-12 lg:px-16 space-y-7">
          <div className="space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6E5A4C]">
              Etherna Story • Wisuda &amp; Sidang Skripsi
            </p>
            <h1 className="font-brand italic text-4xl sm:text-5xl lg:text-[60px] font-bold text-[#261A12] leading-[1.06] tracking-tight">
              Sesi
              <br />
              Photography
            </h1>
            <p className="text-sm sm:text-base text-[#524338] leading-relaxed max-w-md">
              Sinematik, hangat, dan sangat personal — abadikan momen wisuda dan
              sidang skripsimu dengan jadwal pasti tanpa antre chat admin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={onGoToBooking}
              className="px-6 py-3.5 bg-[#FFFFFF] hover:bg-[#4A3222] text-[#261A12] hover:text-[#FFFFFF] border border-[#FFFFFF] hover:border-[#4A3222] text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
            >
              Booking Sekarang
            </button>
            <button
              type="button"
              onClick={onOpenPricelist}
              className="px-6 py-3.5 bg-transparent hover:bg-[#261A12] text-[#261A12] hover:text-[#FFFFFF] border border-[#261A12] text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
            >
              Lihat Pricelist
            </button>
          </div>

          <p className="pt-4 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.22em] text-[#6E5A4C]">
            ◆ {sitePhotos?.address || 'Area Kampus & Sekitarnya'}
          </p>
        </div>

        {/* Indikator Slide */}
        {heroSlides.length > 1 && (
          <div className="absolute bottom-5 right-6 z-10 flex items-center gap-1.5 bg-[#FFFFFF]/80 backdrop-blur-xs px-3 py-1.5 border border-[#E4D7C8]">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.src}
                type="button"
                aria-label={`Tampilkan foto ${idx + 1}`}
                onClick={() => setActiveSlide(idx)}
                className={`h-1.5 transition-all ${
                  idx === safeSlideIdx
                    ? 'w-5 bg-[#4A3222]'
                    : 'w-1.5 bg-[#6E5A4C]/35 hover:bg-[#4A3222]/70'
                }`}
              />
            ))}
          </div>
        )}
      </section>

      {/* 1. PENDEKATAN & 3 PILAR EDITORIAL */}
      <section className="space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9E692B]">
            Pengalaman Pemotretan
          </p>
          <h2 className="font-brand italic text-3xl sm:text-4xl font-bold text-[#261A12] leading-snug">
            Setiap Momen Kelulusan Layak Diabadikan dengan Tenang &amp; Rapi
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div className="pt-5 border-t border-[#E4D7C8] space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E692B]">
              01 / Jadwal Pasti
            </span>
            <p className="font-brand italic text-xl font-bold text-[#261A12]">
              Pilih Jam Secara Langsung
            </p>
            <p className="text-xs sm:text-sm text-[#6E5A4C] leading-relaxed">
              Lihat ketersediaan jam per sesi di kalender, pilih paket sendiri
              atau grup, dan kunci jadwal dalam hitungan menit.
            </p>
          </div>

          <div className="pt-5 border-t border-[#E4D7C8] space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E692B]">
              02 / Transparan
            </span>
            <p className="font-brand italic text-xl font-bold text-[#261A12]">
              Pembayaran Terverifikasi Instan
            </p>
            <p className="text-xs sm:text-sm text-[#6E5A4C] leading-relaxed">
              QRIS &amp; Virtual Account otomatis terkonfirmasi tanpa perlu
              mengirim bukti transfer manual ke admin.
            </p>
          </div>

          <div className="pt-5 border-t border-[#E4D7C8] space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E692B]">
              03 / Hasil Cepat
            </span>
            <p className="font-brand italic text-xl font-bold text-[#261A12]">
              Link Google Drive Resolusi Penuh
            </p>
            <p className="text-xs sm:text-sm text-[#6E5A4C] leading-relaxed">
              Fotografer hadir sesuai titik temu kampus, dan seluruh hasil foto
              dikirim rapi ke halaman Pesanan Saya.
            </p>
          </div>
        </div>
      </section>

      {/* 2. BANNER AJAKAN EDITORIAL */}
      <section className="bg-[#EFE6DA]/70 border border-[#E4D7C8] px-6 py-12 sm:px-12 sm:py-16 text-center space-y-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9E692B]">
          Siap Mengabadikan Momenmu?
        </p>
        <h2 className="font-brand italic text-3xl sm:text-4xl font-bold text-[#261A12] max-w-xl mx-auto leading-tight">
          Kunci Jadwal Sesi Fotomu Hari Ini
        </h2>
        <p className="text-sm text-[#6E5A4C] max-w-md mx-auto">
          Pilih paket yang sesuai untuk sesi sendiri atau grup, dan amankan jam
          terbaik sebelum slot penuh.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
          <button
            type="button"
            onClick={onGoToBooking}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
          >
            Lihat Jadwal Kosong
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onOpenPricelist}
            className="px-6 py-3.5 bg-[#FFFFFF] hover:bg-[#261A12] text-[#261A12] hover:text-[#FFFFFF] border border-[#261A12] text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
          >
            Lihat Pilihan Paket
          </button>
        </div>
      </section>
    </div>
  );
}
