import { MapPin, Clock, MessageCircle } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { sanitizeExternalHref } from '../utils/imageUtils';

export default function Footer({ onNavigate = () => {} }) {
  const { sitePhotos } = useBooking();
  const brandTitle = sitePhotos?.brandTitle || 'Etherna Story';
  const brandDescription =
    sitePhotos?.brandDescription ||
    'Jasa fotografi khusus momen wisuda dan sidang skripsi. Jadwal jelas, harga transparan, dan hasil foto langsung dikirim rapi.';
  const address = sitePhotos?.address || 'Area Kampus & Sekitarnya';
  const scheduleTitle = sitePhotos?.scheduleTitle || 'Jam Operasional';
  const scheduleHours =
    sitePhotos?.scheduleHours || 'Setiap Hari • 08.00 – 24.00 WIB';
  const scheduleNote =
    sitePhotos?.scheduleNote ||
    'Tersedia 16 pilihan jam foto per hari. Kamu bisa pesan 1 jam atau gabungkan beberapa jam sekaligus.';
  const safeWhatsappUrl = sanitizeExternalHref(
    sitePhotos?.whatsappUrl || 'https://wa.me'
  );
  const safeInstagramUrl = sanitizeExternalHref(
    sitePhotos?.instagramUrl || 'https://instagram.com'
  );
  const footerNote =
    sitePhotos?.footerNote ||
    'Paket Sendiri & Grup • Tanpa biaya tambahan tersembunyi';

  return (
    <footer id="kontak" className="bg-[#FFFFFF] border-t border-[#E4D7C8] text-[#6E5A4C] pt-12 pb-8 mt-16 text-sm no-print">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Info Brand */}
          <div className="space-y-3">
            <h3 className="font-brand font-bold text-xl text-[#261A12]">
              {brandTitle}
            </h3>
            <p className="text-sm text-[#6E5A4C] leading-relaxed">
              {brandDescription}
            </p>
            {address && (
              <div className="flex items-start gap-2 text-xs text-[#6E5A4C] pt-1">
                <MapPin className="w-4 h-4 text-[#261A12] shrink-0 mt-0.5" />
                <span>{address}</span>
              </div>
            )}
          </div>

          {/* Jam Operasional */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#261A12]">
              {scheduleTitle}
            </h4>
            <div className="flex items-center gap-2 text-sm text-[#261A12] font-semibold">
              <Clock className="w-4 h-4 text-[#261A12]" />
              <span>{scheduleHours}</span>
            </div>
            {scheduleNote && (
              <p className="text-xs text-[#6E5A4C] leading-relaxed">
                {scheduleNote}
              </p>
            )}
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
                className="text-[#261A12] hover:underline font-semibold"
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
              <div className="flex flex-wrap items-center gap-2 mt-1">
                {safeWhatsappUrl && (
                  <a
                    href={safeWhatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] hover:bg-[#EFE6DA] text-[#261A12] font-medium transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#261A12]" />
                    Tanya via WhatsApp
                  </a>
                )}
                {safeInstagramUrl && (
                  <a
                    href={safeInstagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] hover:bg-[#EFE6DA] text-[#261A12] font-medium transition-colors"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-3.5 h-3.5 text-[#261A12]"
                      aria-hidden="true"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                    Instagram
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E4D7C8] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6E5A4C]">
          <p>&copy; {new Date().getFullYear()} {brandTitle}. Semua hak dilindungi.</p>
          {footerNote && <p>{footerNote}</p>}
        </div>
      </div>
    </footer>
  );
}
