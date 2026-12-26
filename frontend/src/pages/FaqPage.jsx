import { useState } from 'react';
import { Calendar, ChevronDown, MessageCircle } from 'lucide-react';
import { Button } from '../components/ui/button';

const FAQ_ITEMS = [
  {
    q: 'Apakah saya bisa pesan lebih dari 1 jam?',
    a: 'Bisa. Di halaman Cek Jadwal, kamu cukup klik beberapa kotak jam sekaligus (misalnya 09.00 - 10.00 dan 10.00 - 11.00). Total biaya akan otomatis dihitung sesuai jumlah jam yang dipilih.',
  },
  {
    q: 'Apakah harga bisa berubah saat musim wisuda?',
    a: 'Tidak. Harga paket berlaku tetap dan transparan setiap hari, baik hari biasa maupun akhir pekan dan musim wisuda.',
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

export default function FaqPage({ onGoToBooking, onOpenContact }) {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="space-y-12 pb-12">
      {/* HEADER EDITORIAL FAQ */}
      <section className="pt-4 sm:pt-6 pb-8 border-b border-[#E4D7C8]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9E692B]">
              Informasi Umum
            </p>
            <h1 className="font-brand italic text-4xl sm:text-5xl font-bold text-[#261A12] leading-tight">
              Hal yang Sering Ditanyakan
            </h1>
            <p className="text-sm sm:text-base text-[#6E5A4C] leading-relaxed">
              Penjelasan singkat seputar pemesanan jadwal, pembayaran, dan
              pengiriman hasil foto bersama Etherna Story.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {onGoToBooking && (
              <Button
                type="button"
                variant="outline"
                onClick={onGoToBooking}
                className="h-10 px-5 rounded-none border-[#261A12] bg-transparent hover:bg-[#4A3222] text-[#261A12] hover:text-[#FFFFFF] text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors"
              >
                <Calendar className="w-3.5 h-3.5" />
                Lihat Jadwal Kosong
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* DAFTAR AKORDEON FAQ */}
      <section id="faq" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-4 bg-[#EFE6DA]/60 border border-[#E4D7C8] p-6 space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E692B]">
            Butuh Bantuan Lain?
          </p>
          <h2 className="font-brand italic text-2xl font-bold text-[#261A12]">
            Masih Ada Pertanyaan?
          </h2>
          <p className="text-xs sm:text-sm text-[#6E5A4C] leading-relaxed">
            Jika pertanyaanmu belum terjawab di sini, silakan hubungi tim kami
            melalui halaman Kontak.
          </p>
          {onOpenContact && (
            <Button
              type="button"
              onClick={onOpenContact}
              className="w-full h-11 rounded-none bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Buka Halaman Kontak
            </Button>
          )}
        </div>

        <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#E4D7C8] divide-y divide-[#E4D7C8]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="p-5 sm:p-6">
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
