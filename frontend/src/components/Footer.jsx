import { MapPin, Clock, MessageCircle } from 'lucide-react';

export default function Footer({ onNavigate = () => {} }) {
  return (
    <footer className="bg-[#FFFFFF] border-t border-[#E4D7C8] text-[#6E5A4C] pt-12 pb-8 mt-16 text-sm no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Studio Info */}
          <div className="space-y-3">
            <h3 className="font-serif font-bold text-xl text-[#261A12]">
              Etherna Story
            </h3>
            <p className="text-sm text-[#6E5A4C] leading-relaxed">
              Studio foto khusus momen wisuda dan sidang skripsi. Jadwal jelas, harga transparan, dan hasil foto langsung dikirim rapi.
            </p>
            <div className="flex items-start gap-2 text-xs text-[#6E5A4C] pt-1">
              <MapPin className="w-4 h-4 text-[#4A3222] shrink-0 mt-0.5" />
              <span>Jl. Senopati No. 42, Kebayoran Baru, Jakarta Selatan</span>
            </div>
          </div>

          {/* Jam Buka */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#261A12]">
              Jam Buka Studio
            </h4>
            <div className="flex items-center gap-2 text-sm text-[#261A12] font-semibold">
              <Clock className="w-4 h-4 text-[#4A3222]" />
              <span>Setiap Hari • 08.00 – 24.00 WIB</span>
            </div>
            <p className="text-xs text-[#6E5A4C] leading-relaxed">
              Tersedia 16 pilihan jam foto per hari. Kamu bisa pesan 1 jam atau gabungkan beberapa jam sekaligus.
            </p>
          </div>

          {/* Bantuan Cepat */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#261A12]">
              Pintasan &amp; Bantuan
            </h4>
            <div className="flex flex-col items-start gap-2 text-xs">
              <button
                type="button"
                onClick={() => onNavigate('pilih-jadwal')}
                className="text-[#4A3222] hover:underline font-semibold"
              >
                Lihat Jadwal Kosong &rarr;
              </button>
              <button
                type="button"
                onClick={() => onNavigate('reservasi')}
                className="text-[#261A12] hover:underline font-medium"
              >
                Cek Pesanan Saya
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="text-[#6E5A4C] hover:text-[#261A12] hover:underline font-medium"
              >
                Masuk Workspace Admin &amp; Fotografer
              </button>
              <a
                href="https://wa.me"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 mt-1 px-3.5 py-2 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] hover:bg-[#EFE6DA] text-[#261A12] font-medium transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#4A3222]" />
                Tanya via WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E4D7C8] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6E5A4C]">
          <p>&copy; {new Date().getFullYear()} Etherna Story Studio. Semua hak dilindungi.</p>
          <p>Tarif flat Rp 350.000 / jam • Tanpa biaya tambahan tersembunyi</p>
        </div>
      </div>
    </footer>
  );
}
