import { Calendar, Check } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { Button } from '../components/ui/button';

export default function PricelistPage({ onSelectPackage, onGoToBooking }) {
  const { packages } = useBooking();

  return (
    <div className="space-y-12 pb-12">
      {/* HEADER PRICELIST EDITORIAL */}
      <section className="pt-4 sm:pt-6 pb-8 border-b border-[#E4D7C8] text-center space-y-4">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9E692B]">
            Pricelist &amp; Investasi
          </p>
          <h1 className="font-brand italic text-4xl sm:text-5xl font-bold text-[#261A12] leading-tight">
            Pilihan Paket Foto
          </h1>
        </div>

        {onGoToBooking && (
          <div className="flex justify-center pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={onGoToBooking}
              className="h-10 px-5 rounded-none border-[#261A12] bg-transparent hover:bg-[#4A3222] text-[#261A12] hover:text-[#FFFFFF] text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors"
            >
              <Calendar className="w-3.5 h-3.5" />
              Lihat Jadwal Kosong
            </Button>
          </div>
        )}
      </section>

      {/* GRID PAKET FOTO TANPA FOTO (SESIFOTO PRICING STYLE) */}
      <section id="paket-foto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg) => {
            const isPerPerson =
              pkg.pricingMode === 'per_person' ||
              pkg.id === 'grup-wisuda' ||
              pkg.id === 'grup-sidang';

            return (
              <div
                key={pkg.id}
                className="bg-[#FFFFFF] border border-[#E4D7C8] p-7 sm:p-8 flex flex-col justify-between space-y-8"
              >
                <div className="space-y-6">
                  {/* Nama Paket + Harga */}
                  <div className="space-y-2 pb-6 border-b border-[#E4D7C8]">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6E5A4C]">
                      {pkg.name}
                    </p>
                    <p className="text-3xl sm:text-4xl font-bold text-[#261A12] tabular-nums tracking-tight">
                      {isPerPerson
                        ? 'Rp 120rb–150rb'
                        : `Rp ${pkg.pricePerHour.toLocaleString('id-ID')}`}
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#9E692B] font-semibold">
                      {isPerPerson ? 'per orang / jam' : 'per jam'}
                    </p>
                  </div>

                  {/* Checklist Fasilitas */}
                  <ul className="space-y-3">
                    {pkg.facilities.map((facility, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-[#261A12]"
                      >
                        <Check className="w-4 h-4 text-[#9E692B] shrink-0 mt-0.5" />
                        <span>{facility}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  type="button"
                  onClick={() => onSelectPackage(pkg.id)}
                  className="w-full h-11 rounded-none bg-transparent hover:bg-[#4A3222] text-[#261A12] hover:text-[#FFFFFF] border border-[#261A12] hover:border-[#4A3222] text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors"
                >
                  PILIH PAKET
                </Button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
