import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { Button } from '../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

export default function PortfolioPage({ onGoToBooking }) {
  const { portfolio } = useBooking();
  const [portfolioCategory, setPortfolioCategory] = useState('Semua');
  const [previewPhoto, setPreviewPhoto] = useState(null);

  const filteredPortfolio = (portfolio || []).filter((item) =>
    portfolioCategory === 'Semua'
      ? true
      : String(item.category || '').toLowerCase() ===
        portfolioCategory.toLowerCase()
  );

  return (
    <div className="space-y-12 pb-12">
      {/* HEADER EDITORIAL PORTOFOLIO */}
      <section className="pt-4 sm:pt-6 pb-8 border-b border-[#E4D7C8]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9E692B]">
              Portofolio Pilihan
            </p>
            <h1 className="font-brand italic text-4xl sm:text-5xl font-bold text-[#261A12] leading-tight">
              Karya &amp; Momen Terbaik
            </h1>
            <p className="text-sm sm:text-base text-[#6E5A4C] leading-relaxed">
              Kumpulan hasil pemotretan wisuda dan sidang skripsi bersama Etherna
              Story. Klik foto untuk melihat pratinjau ukuran penuh.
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

      {/* FILTER KATEGORI & GALERI FOTO */}
      <section id="portofolio" className="space-y-8">
        <div className="inline-flex flex-wrap items-center gap-1.5">
          {['Semua', 'Wisuda', 'Sidang Skripsi'].map((cat) => {
            const isActive = portfolioCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setPortfolioCategory(cat)}
                className={`px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] border transition-colors ${
                  isActive
                    ? 'bg-[#4A3222] text-[#FFFFFF] border-[#4A3222]'
                    : 'bg-[#FFFFFF] text-[#6E5A4C] border-[#E4D7C8] hover:text-[#261A12] hover:border-[#261A12]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filteredPortfolio.length === 0 ? (
          <div className="py-16 text-center text-xs sm:text-sm text-[#6E5A4C] border border-[#E4D7C8] bg-[#FFFFFF]">
            Belum ada foto portofolio untuk kategori {portfolioCategory}.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
            {filteredPortfolio.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPreviewPhoto(item)}
                className="group relative aspect-[4/5] w-full bg-[#EFE6DA] border border-[#E4D7C8] overflow-hidden text-left focus:outline-none"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#261A12]/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 sm:p-5">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#EFE6DA]/90 font-semibold">
                    {item.category || 'Wisuda'}
                  </span>
                  <p className="font-brand italic text-sm sm:text-base font-bold text-[#FFFFFF] line-clamp-1 mt-0.5">
                    {item.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* MODAL PRATINJAU FOTO PORTOFOLIO */}
      <Dialog
        open={Boolean(previewPhoto)}
        onOpenChange={(open) => !open && setPreviewPhoto(null)}
      >
        <DialogContent className="bg-[#FFFFFF] border-[#E4D7C8] rounded-none max-w-2xl p-0 overflow-hidden gap-0">
          {previewPhoto && (
            <>
              <DialogHeader className="px-5 py-4 border-b border-[#E4D7C8] text-left">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9E692B]">
                  {previewPhoto.category || 'Wisuda'}
                </span>
                <DialogTitle className="font-brand italic text-xl font-bold text-[#261A12]">
                  {previewPhoto.title}
                </DialogTitle>
              </DialogHeader>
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
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
