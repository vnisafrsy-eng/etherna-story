import { Check, ArrowRight, Calendar, CreditCard, Camera, ChevronDown } from 'lucide-react';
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
  const { packages, sitePhotos } = useBooking();
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="space-y-16 sm:space-y-20 pb-10">
      {/* 1. HERO SECTION (2 Kolom Asimetris) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-4 sm:pt-8">
        {/* Kolom Kiri */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-4">
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#261A12] leading-[1.18] tracking-tight">
              Abadikan Momen Kelulusan Tanpa Antre Chat Admin
            </h1>
            <p className="text-base sm:text-lg text-[#6E5A4C] leading-relaxed max-w-xl">
              Lihat jam kosong secara langsung, pilih durasi foto sesuai kebutuhan, dan kunci jadwalmu dalam hitungan menit dengan tarif jelas Rp 350.000 per jam.
            </p>
          </div>

          {/* 3 Langkah Mudah */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-4 space-y-2">
              <div className="w-8 h-8 rounded-md bg-[#FAF6F0] border border-[#E4D7C8] flex items-center justify-center text-[#4A3222]">
                <Calendar className="w-4 h-4" />
              </div>
              <p className="text-sm font-semibold text-[#261A12]">1. Pilih Jadwal</p>
              <p className="text-xs text-[#6E5A4C] leading-relaxed">
                Pilih tanggal dan kotak jam yang masih tersedia.
              </p>
            </div>

            <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-4 space-y-2">
              <div className="w-8 h-8 rounded-md bg-[#FAF6F0] border border-[#E4D7C8] flex items-center justify-center text-[#4A3222]">
                <CreditCard className="w-4 h-4" />
              </div>
              <p className="text-sm font-semibold text-[#261A12]">2. Bayar QRIS/Transfer</p>
              <p className="text-xs text-[#6E5A4C] leading-relaxed">
                Pembayaran otomatis terverifikasi tanpa kirim bukti manual.
              </p>
            </div>

            <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-4 space-y-2">
              <div className="w-8 h-8 rounded-md bg-[#FAF6F0] border border-[#E4D7C8] flex items-center justify-center text-[#4A3222]">
                <Camera className="w-4 h-4" />
              </div>
              <p className="text-sm font-semibold text-[#261A12]">3. Langsung Foto</p>
              <p className="text-xs text-[#6E5A4C] leading-relaxed">
                Datang sesuai jam pilihanmu, fotografer siap memotret.
              </p>
            </div>
          </div>

          {/* Primary CTA */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onGoToBooking}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-sm font-semibold transition-colors"
            >
              Lihat Jadwal Kosong
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#paket-foto"
              className="inline-flex items-center justify-center px-5 py-3.5 rounded-lg bg-[#FFFFFF] hover:bg-[#EFE6DA] text-[#261A12] border border-[#E4D7C8] text-sm font-medium transition-colors"
            >
              Bandingkan Paket Foto
            </a>
          </div>
        </div>

        {/* Kolom Kanan: Bingkai Foto Wisuda Editorial */}
        <div className="lg:col-span-5">
          <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-3 space-y-3">
            <div className="overflow-hidden rounded-lg bg-[#EFE6DA]">
              <img
                src={sitePhotos?.heroImage || '/images/hero-graduation.jpg'}
                alt="Potret wisudawan bergaya editorial di Etherna Story"
                onError={(e) => {
                  if (!e.currentTarget.src.endsWith('/images/hero-graduation.jpg')) {
                    e.currentTarget.src = '/images/hero-graduation.jpg';
                  }
                }}
                className="w-full aspect-[3/4] object-cover"
              />
            </div>
            <div className="flex items-center justify-between px-1 pb-1 text-xs text-[#6E5A4C]">
              <span>
                {sitePhotos?.heroCaption || 'Etherna Story Studio • Senopati & Area Kampus'}
              </span>
              <span className="font-semibold text-[#7C501B]">Rp 350.000/jam</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PILIHAN 2 PAKET UTAMA BERDAMPINGAN */}
      <section id="paket-foto" className="space-y-8 pt-6 border-t border-[#E4D7C8]">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#261A12]">
            Pilih Paket Foto
          </h2>
          <p className="text-sm sm:text-base text-[#6E5A4C]">
            Tarif flat Rp 350.000 / jam untuk kedua paket. Harga sudah terkunci dan tidak akan berubah.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {packages.map((pkg, idx) => {
            const isPrimaryBadge = idx === 0;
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
                        Rp {pkg.pricePerHour.toLocaleString('id-ID')}
                      </p>
                      <p className="text-xs text-[#6E5A4C]">per jam</p>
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
    </div>
  );
}
