import { useState } from 'react';
import {
  MapPin,
  Clock,
  MessageCircle,
  ArrowRight,
  Send,
  Calendar,
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { sanitizeExternalHref } from '../utils/imageUtils';
import { Button } from '../components/ui/button';

export default function ContactPage({ onNavigate = () => {} }) {
  const { sitePhotos, packages } = useBooking();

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

  const [form, setForm] = useState({
    name: '',
    contact: '',
    packageName: packages?.[0]?.name || 'Paket Wisuda (Sendiri)',
    preferredDate: '',
    message: '',
  });
  const [sentNotice, setSentNotice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const lines = [
      `Halo *${brandTitle}*, saya ingin berkonsultasi / bertanya mengenai sesi foto:`,
      `• Nama: ${form.name || '-'}`,
      `• Kontak: ${form.contact || '-'}`,
      `• Paket: ${form.packageName || '-'}`,
      form.preferredDate ? `• Rencana Tanggal: ${form.preferredDate}` : null,
      form.message ? `• Pesan: ${form.message}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    if (safeWhatsappUrl) {
      const separator = safeWhatsappUrl.includes('?') ? '&' : '?';
      const targetUrl = `${safeWhatsappUrl}${separator}text=${encodeURIComponent(lines)}`;
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      setSentNotice('Membuka WhatsApp untuk mengirim pesan Anda...');
    } else {
      setSentNotice('Pesan Anda telah dicatat.');
    }
  };

  return (
    <div className="space-y-12 pb-12">
      {/* HEADER EDITORIAL KONTAK */}
      <section className="pt-4 sm:pt-6 pb-8 border-b border-[#E4D7C8]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9E692B]">
              Kontak &amp; Konsultasi
            </p>
            <h1 className="font-brand italic text-4xl sm:text-5xl font-bold text-[#261A12] leading-tight">
              Mari Rencanakan Sesi Fotomu
            </h1>
            <p className="text-sm sm:text-base text-[#6E5A4C] leading-relaxed">
              Punya pertanyaan seputar jadwal, lokasi kampus, atau kebutuhan grup
              wisuda &amp; sidang? Hubungi tim kami atau kirim pesan langsung.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onNavigate('pilih-jadwal')}
              className="h-10 px-5 rounded-none border-[#261A12] bg-transparent hover:bg-[#4A3222] text-[#261A12] hover:text-[#FFFFFF] text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors"
            >
              <Calendar className="w-3.5 h-3.5" />
              Lihat Jadwal Kosong
            </Button>
          </div>
        </div>
      </section>

      {/* KONTEN 2 KOLOM ALA SESIFOTO */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Kolom Kiri: Info Brand, Jam Operasional, Lokasi, Sosmed & Pintasan */}
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-3 pb-6 border-b border-[#E4D7C8]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E692B]">
              Studio &amp; Layanan
            </p>
            <h2 className="font-brand italic text-2xl sm:text-3xl font-bold text-[#261A12]">
              {brandTitle}
            </h2>
            <p className="text-sm text-[#6E5A4C] leading-relaxed">
              {brandDescription}
            </p>
            {address && (
              <div className="flex items-start gap-2.5 text-sm text-[#261A12] pt-2">
                <MapPin className="w-4 h-4 text-[#9E692B] shrink-0 mt-0.5" />
                <span>{address}</span>
              </div>
            )}
          </div>

          <div className="space-y-3 pb-6 border-b border-[#E4D7C8]">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E692B]">
              {scheduleTitle}
            </h3>
            <div className="flex items-center gap-2.5 text-sm text-[#261A12] font-semibold">
              <Clock className="w-4 h-4 text-[#9E692B] shrink-0" />
              <span>{scheduleHours}</span>
            </div>
            {scheduleNote && (
              <p className="text-xs sm:text-sm text-[#6E5A4C] leading-relaxed">
                {scheduleNote}
              </p>
            )}
          </div>

          <div className="space-y-4 pb-6 border-b border-[#E4D7C8]">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E692B]">
              Hubungi Langsung
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              {safeWhatsappUrl && (
                <a
                  href={safeWhatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none border border-[#261A12] bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Tanya via WhatsApp
                </a>
              )}
              {safeInstagramUrl && (
                <a
                  href={safeInstagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none border border-[#D4BEAA] bg-[#FFFFFF] hover:bg-[#EFE6DA] text-[#261A12] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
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

          <div className="space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E692B]">
              Pintasan &amp; Bantuan
            </h3>
            <div className="flex flex-col items-start gap-2.5 text-sm">
              <button
                type="button"
                onClick={() => onNavigate('pilih-jadwal')}
                className="inline-flex items-center gap-1.5 text-[#261A12] hover:underline font-semibold"
              >
                Lihat Jadwal Kosong
                <ArrowRight className="w-3.5 h-3.5" />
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
                className="text-[#6E5A4C] hover:text-[#261A12] hover:underline text-xs font-medium"
              >
                Masuk Workspace Admin &amp; Fotografer
              </button>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Form Konsultasi / Pesan */}
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E4D7C8] p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5 pb-4 border-b border-[#E4D7C8]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E692B]">
              Konsultasi Bebas Biaya
            </p>
            <h2 className="font-brand italic text-2xl sm:text-3xl font-bold text-[#261A12]">
              Kirim Pesan ke Tim Kami
            </h2>
            <p className="text-xs sm:text-sm text-[#6E5A4C]">
              Isi detail di bawah untuk terhubung langsung dengan admin via
              WhatsApp.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#261A12]">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Contoh: Nabila Putri"
                  className="w-full h-11 px-3.5 bg-[#FAF6F0] border border-[#E4D7C8] text-sm text-[#261A12] placeholder:text-[#6E5A4C]/60 focus:outline-none focus:border-[#4A3222]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#261A12]">
                  WhatsApp / Email
                </label>
                <input
                  type="text"
                  required
                  value={form.contact}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, contact: e.target.value }))
                  }
                  placeholder="08xxxxxxxxxx / email"
                  className="w-full h-11 px-3.5 bg-[#FAF6F0] border border-[#E4D7C8] text-sm text-[#261A12] placeholder:text-[#6E5A4C]/60 focus:outline-none focus:border-[#4A3222]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#261A12]">
                  Paket yang Diminati
                </label>
                <select
                  value={form.packageName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, packageName: e.target.value }))
                  }
                  className="w-full h-11 px-3.5 bg-[#FAF6F0] border border-[#E4D7C8] text-sm text-[#261A12] focus:outline-none focus:border-[#4A3222]"
                >
                  {(packages || []).map((pkg) => (
                    <option key={pkg.id} value={pkg.name}>
                      {pkg.name}
                    </option>
                  ))}
                  <option value="Konsultasi / Custom Grup">
                    Konsultasi / Custom Grup
                  </option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#261A12]">
                  Rencana Tanggal Foto (Opsional)
                </label>
                <input
                  type="date"
                  value={form.preferredDate}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      preferredDate: e.target.value,
                    }))
                  }
                  className="w-full h-11 px-3.5 bg-[#FAF6F0] border border-[#E4D7C8] text-sm text-[#261A12] focus:outline-none focus:border-[#4A3222]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#261A12]">
                Pesan / Detail Kebutuhan
              </label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, message: e.target.value }))
                }
                placeholder="Ceritakan lokasi kampus, perkiraan jumlah orang, atau pertanyaan lainnya..."
                className="w-full p-3.5 bg-[#FAF6F0] border border-[#E4D7C8] text-sm text-[#261A12] placeholder:text-[#6E5A4C]/60 focus:outline-none focus:border-[#4A3222] resize-none"
              />
            </div>

            {sentNotice && (
              <p className="text-xs font-medium text-[#4A3222] bg-[#FAF6F0] border border-[#E4D7C8] px-3.5 py-2.5">
                {sentNotice}
              </p>
            )}

            <Button
              type="submit"
              className="w-full h-12 rounded-none bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
            >
              <Send className="w-4 h-4" />
              Kirim Pesan via WhatsApp
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
