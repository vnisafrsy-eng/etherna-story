import { useState, useMemo } from 'react';
import { Calendar, Check, ArrowRight, AlertCircle } from 'lucide-react';
import {
  TIME_SLOTS,
  HOURLY_RATE,
  addDaysDateString,
  formatIndonesianDate,
  formatShortIndonesianDate,
  formatSlotRange,
  getTodayDateString,
} from '../../utils/bookingUtils';
import { useBooking } from '../../context/BookingContext';

export default function PilihJadwal({
  initialPackageId = '',
  onConfirmBooking,
}) {
  const { packages, getSlotOccupancy } = useBooking();
  const today = useMemo(() => getTodayDateString(), []);

  const dateOptions = useMemo(() => {
    return Array.from({ length: 10 }, (_, idx) => {
      const dateStr = addDaysDateString(today, idx);
      const short = formatShortIndonesianDate(dateStr);
      let tag = '';
      if (idx === 0) tag = 'Hari Ini';
      else if (idx === 1) tag = 'Besok';
      return { dateStr, tag, ...short };
    });
  }, [today]);

  const [selectedPackageId, setSelectedPackageId] = useState(initialPackageId || '');
  const [selectedVariant, setSelectedVariant] = useState('Signature');
  const [groupSize, setGroupSize] = useState(3);
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedPackage =
    packages.find((p) => p.id === selectedPackageId) || null;

  // Cek apakah tanggal atau jam pada slot tersebut sudah berlalu
  const isSlotPassed = (dateStr, slot) => {
    if (dateStr < today) return true;
    if (dateStr > today) return false;

    const currentHour = new Date().getHours();
    const slotStartHour =
      slot.startHour !== undefined
        ? Number(slot.startHour)
        : Number(String(slot.label).split('.')[0]);

    return slotStartHour <= currentHour;
  };

  const handleDateChange = (nextDate) => {
    if (!nextDate || nextDate < today) {
      setErrorMsg('Tidak dapat memilih tanggal yang sudah berlalu.');
      return;
    }
    setSelectedDate(nextDate);
    setSelectedSlots([]);
    setErrorMsg('');
  };

  const handleToggleSlot = (slot) => {
    setErrorMsg('');
    const occupancy = getSlotOccupancy(selectedDate, slot.id);
    if (occupancy.isFull || isSlotPassed(selectedDate, slot)) return;

    setSelectedSlots((prev) =>
      prev.includes(slot.id)
        ? prev.filter((id) => id !== slot.id)
        : [...prev, slot.id].sort((a, b) => a - b)
    );
  };

  const durationHours = selectedSlots.length;
  const isGroupPackage =
    selectedPackage?.pricingMode === 'per_person' ||
    selectedPackage?.id === 'grup-wisuda' ||
    selectedPackage?.id === 'grup-sidang';
  const ratePerPerson = groupSize <= 5 ? 150000 : 120000;
  const pricePerHour = isGroupPackage
    ? ratePerPerson * groupSize
    : selectedPackage?.pricePerHour || HOURLY_RATE;
  const totalPayment = durationHours * pricePerHour;

  const handleProceed = async () => {
    if (!selectedPackage) {
      setErrorMsg('Silakan pilih paket foto terlebih dahulu pada Langkah 1.');
      return;
    }
    if (selectedDate < today) {
      setErrorMsg('Tanggal yang dipilih sudah berlalu.');
      return;
    }
    if (selectedSlots.length === 0) {
      setErrorMsg('Silakan pilih minimal 1 jam pemotretan terlebih dahulu.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      await onConfirmBooking({
        packageId: selectedPackage.id,
        dateStr: selectedDate,
        slotIds: selectedSlots,
        notes,
        groupSize: isGroupPackage ? groupSize : 1,
        variant: selectedPackage.id === 'wisuda' ? selectedVariant : '',
      });
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal membuat pesanan. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 pb-10 pt-2">
      {/* Page Title */}
      <div className="space-y-2 border-b border-[#E4D7C8] pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#261A12]">
          Atur Jadwal Pemotretan
        </h1>
        <p className="text-sm sm:text-base text-[#6E5A4C] max-w-2xl">
          Pilih paket foto, tanggal, dan jam pemotretan yang kamu inginkan. Kamu bisa memilih lebih dari satu jam dalam sekali pesan.
        </p>
      </div>

      {/* 2 Columns: Left ~65% (8 cols), Right ~35% (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* KOLOM KIRI (65%) */}
        <div className="lg:col-span-8 space-y-8">
          {/* Langkah 1: Pilih Paket Foto */}
          <section className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-4">
            <h2 className="text-base font-bold text-[#261A12]">
              Langkah 1: Pilih Paket Foto
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {packages.map((pkg) => {
                const isSelected = selectedPackageId === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => {
                      setSelectedPackageId(pkg.id);
                      setErrorMsg('');
                    }}
                    className={`text-left p-4 rounded-lg border transition-colors flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'border-[#4A3222] bg-[#F5ECE1]/60'
                        : 'border-[#E4D7C8] bg-[#FFFFFF] hover:border-[#4A3222]/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#261A12]">
                          {pkg.name}
                        </p>
                        <p className="text-xs text-[#6E5A4C] mt-1 leading-relaxed">
                          {pkg.shortDesc}
                        </p>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected
                            ? 'bg-[#4A3222] border-[#4A3222] text-[#FFFFFF]'
                            : 'border-[#E4D7C8] bg-[#FFFFFF]'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[#E4D7C8] flex items-center justify-between text-xs">
                      <span className="font-bold text-[#261A12] tabular-nums">
                        {pkg.pricingMode === 'per_person' ||
                        pkg.id === 'grup-wisuda' ||
                        pkg.id === 'grup-sidang'
                          ? 'Rp 120rb–150rb / org / jam'
                          : `Rp ${pkg.pricePerHour.toLocaleString('id-ID')} / jam`}
                      </span>
                      <span
                        className={
                          isSelected
                            ? 'text-[#4A3222] font-semibold'
                            : 'text-[#6E5A4C]'
                        }
                      >
                        {isSelected ? 'Dipilih' : 'Pilih paket'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Opsi Tambahan untuk Paket Wisuda Sendiri (Signature / Prestige / Personal) */}
            {selectedPackage?.id === 'wisuda' && (
              <div className="pt-4 border-t border-[#E4D7C8] space-y-2.5">
                <p className="text-xs font-semibold text-[#261A12]">
                  Pilih Jenis Paket Wisuda (Rp 350.000 / jam):
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {['Signature', 'Prestige', 'Personal'].map((v) => {
                    const active = selectedVariant === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`py-2.5 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#4A3222] text-[#FFFFFF] border-[#4A3222]'
                            : 'bg-[#FAF6F0] text-[#261A12] border-[#E4D7C8] hover:border-[#4A3222]'
                        }`}
                      >
                        {v}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Keterangan Paket Sidang Sendiri */}
            {selectedPackage?.id === 'sidang' && (
              <div className="pt-4 border-t border-[#E4D7C8]">
                <p className="text-xs text-[#6E5A4C] bg-[#FAF6F0] border border-[#E4D7C8] rounded-lg px-3.5 py-2.5">
                  Paket Sidang Skripsi (Sendiri) hanya mendapatkan <strong className="text-[#261A12]">hasil foto saja</strong> via Google Drive (tanpa file edit &amp; tanpa kolase).
                </p>
              </div>
            )}

            {/* Opsi Jumlah Orang untuk Paket Grup Wisuda / Grup Sidang */}
            {isGroupPackage && (
              <div className="pt-4 border-t border-[#E4D7C8] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#261A12]">
                      Jumlah Anggota Grup (1–12 orang)
                    </p>
                    <p className="text-[11px] text-[#6E5A4C]">
                      Include: File Edit &amp; Kolase Feed IG • Hitungan per jam
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 bg-[#FAF6F0] border border-[#E4D7C8] rounded-lg p-1 self-start">
                    <button
                      type="button"
                      onClick={() => setGroupSize((n) => Math.max(1, n - 1))}
                      className="w-8 h-8 rounded bg-[#FFFFFF] border border-[#E4D7C8] text-sm font-bold text-[#261A12] hover:bg-[#EFE6DA]"
                    >
                      -
                    </button>
                    <span className="w-16 text-center text-xs font-bold text-[#261A12] tabular-nums">
                      {groupSize} orang
                    </span>
                    <button
                      type="button"
                      onClick={() => setGroupSize((n) => Math.min(12, n + 1))}
                      className="w-8 h-8 rounded bg-[#FFFFFF] border border-[#E4D7C8] text-sm font-bold text-[#261A12] hover:bg-[#EFE6DA]"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  {[
                    { label: '1–5 orang', rate: 'Rp 150.000/org/jam', active: groupSize <= 5, preset: 3 },
                    { label: '6–8 orang', rate: 'Rp 120.000/org/jam', active: groupSize >= 6 && groupSize <= 8, preset: 6 },
                    { label: '9–12 orang', rate: 'Rp 120.000/org/jam', active: groupSize >= 9, preset: 9 },
                  ].map((tier) => (
                    <button
                      key={tier.label}
                      type="button"
                      onClick={() => setGroupSize(tier.preset)}
                      className={`p-2.5 rounded-lg border text-left transition-colors ${
                        tier.active
                          ? 'border-[#4A3222] bg-[#F5ECE1]/70 text-[#261A12]'
                          : 'border-[#E4D7C8] bg-[#FAF6F0] text-[#6E5A4C]'
                      }`}
                    >
                      <p className="font-semibold text-[#261A12]">{tier.label}</p>
                      <p className="text-[11px] tabular-nums">{tier.rate}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Langkah 2: Pilih Tanggal */}
          <section className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-base font-bold text-[#261A12]">
                Langkah 2: Pilih Tanggal
              </h2>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#261A12] border border-[#E4D7C8] rounded-lg px-3 py-1.5 bg-[#FAF6F0]">
                <Calendar className="w-3.5 h-3.5 text-[#4A3222]" />
                <span>Tanggal Lain:</span>
                <input
                  type="date"
                  min={today}
                  value={selectedDate}
                  onChange={(e) => {
                    if (e.target.value) handleDateChange(e.target.value);
                  }}
                  className="bg-transparent text-xs font-semibold text-[#261A12] focus:outline-none"
                />
              </label>
            </div>

            {/* Pilihan tanggal horizontal */}
            <div className="flex items-stretch gap-2.5 overflow-x-auto pb-2">
              {dateOptions.map((item) => {
                const isSelected = selectedDate === item.dateStr;
                return (
                  <button
                    key={item.dateStr}
                    type="button"
                    onClick={() => handleDateChange(item.dateStr)}
                    className={`min-w-[82px] px-3 py-3 rounded-lg border text-center transition-colors shrink-0 ${
                      isSelected
                        ? 'bg-[#4A3222] border-[#4A3222] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] border-[#E4D7C8] text-[#261A12] hover:border-[#4A3222]'
                    }`}
                  >
                    <span
                      className={`block text-[10px] font-semibold uppercase ${
                        isSelected ? 'text-[#FFFFFF]/80' : 'text-[#6E5A4C]'
                      }`}
                    >
                      {item.tag || item.dayName}
                    </span>
                    <span className="block text-lg font-bold leading-tight mt-0.5 tabular-nums">
                      {item.dayNum}
                    </span>
                    <span
                      className={`block text-[11px] ${
                        isSelected ? 'text-[#FFFFFF]/90' : 'text-[#6E5A4C]'
                      }`}
                    >
                      {item.monthShort}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[#6E5A4C]">
              Tanggal dipilih:{' '}
              <strong className="text-[#261A12]">
                {formatIndonesianDate(selectedDate)}
              </strong>
            </p>
          </section>

          {/* Langkah 3: Pilih Jam Pemotretan */}
          <section className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#261A12]">
                Langkah 3: Pilih Jam Pemotretan (Bisa pilih lebih dari 1 jam)
              </h2>
              <p className="text-xs text-[#6E5A4C]">
                Klik beberapa kotak jam sekaligus jika ingin foto lebih dari 1 jam (08.00 – 24.00 WIB).
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {TIME_SLOTS.map((slot) => {
                const occupancy = getSlotOccupancy(selectedDate, slot.id);
                const passed = isSlotPassed(selectedDate, slot);
                const isDisabled = occupancy.isFull || passed;
                const isSelected = !isDisabled && selectedSlots.includes(slot.id);

                if (isDisabled) {
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled
                      className="p-3.5 rounded-lg border border-[#E4D7C8] bg-[#EFE6DA] text-left cursor-not-allowed opacity-80"
                    >
                      <span className="block text-sm font-semibold text-[#6E5A4C] line-through tabular-nums">
                        {slot.label}
                      </span>
                      <span className="inline-block mt-1.5 text-[11px] font-medium text-[#6E5A4C]">
                        {occupancy.isFull
                          ? occupancy.reason || 'Penuh'
                          : 'Sudah Lewat'}
                      </span>
                    </button>
                  );
                }

                if (isSelected) {
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => handleToggleSlot(slot)}
                      className="p-3.5 rounded-lg border border-[#4A3222] bg-[#4A3222] text-[#FFFFFF] text-left transition-colors"
                    >
                      <span className="block text-sm font-semibold tabular-nums">
                        {slot.label}
                      </span>
                      <span className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-semibold text-[#FFFFFF]">
                        <Check className="w-3.5 h-3.5" />
                        Dipilih
                      </span>
                    </button>
                  );
                }

                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => handleToggleSlot(slot)}
                    className="p-3.5 rounded-lg border border-[#E4D7C8] bg-[#FFFFFF] hover:border-[#4A3222] text-[#261A12] text-left transition-colors"
                  >
                    <span className="block text-sm font-semibold text-[#261A12] tabular-nums">
                      {slot.label}
                    </span>
                    <span className="inline-block mt-1.5 text-[11px] font-semibold text-[#7C501B]">
                      Tersedia
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Keterangan Status */}
            <div className="flex flex-wrap items-center gap-5 pt-2 border-t border-[#E4D7C8] text-xs text-[#6E5A4C]">
              <span className="inline-flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded border border-[#E4D7C8] bg-[#FFFFFF]" />
                Tersedia
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-[#4A3222]" />
                Dipilih ({durationHours} jam)
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded border border-[#E4D7C8] bg-[#EFE6DA]" />
                Penuh / Sudah Lewat
              </span>
            </div>
          </section>
        </div>

        {/* KOLOM KANAN (35% - Ringkasan Pesanan Sticky) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-5">
            <h2 className="font-serif text-xl font-bold text-[#261A12] border-b border-[#E4D7C8] pb-3.5">
              Ringkasan Pesanan
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <span className="text-[#6E5A4C]">Nama Paket</span>
                <span className="font-semibold text-[#261A12] text-right">
                  {selectedPackage ? selectedPackage.name : 'Belum dipilih'}
                  {selectedPackage?.id === 'wisuda' ? ` (${selectedVariant})` : ''}
                  {isGroupPackage ? ` (${groupSize} orang)` : ''}
                </span>
              </div>

              <div className="flex items-start justify-between gap-3">
                <span className="text-[#6E5A4C]">Hari &amp; Tanggal</span>
                <span className="font-semibold text-[#261A12] text-right">
                  {formatIndonesianDate(selectedDate)}
                </span>
              </div>

              <div className="flex items-start justify-between gap-3">
                <span className="text-[#6E5A4C]">Jam Dipilih</span>
                <span className="font-semibold text-[#261A12] text-right tabular-nums">
                  {selectedSlots.length > 0
                    ? formatSlotRange(selectedSlots)
                    : 'Belum dipilih'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-[#6E5A4C]">Total Durasi</span>
                <span className="font-semibold text-[#261A12] tabular-nums">
                  {durationHours} Jam
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E4D7C8] space-y-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-[#6E5A4C]">
                  Total Pembayaran
                </span>
                <span className="font-serif text-2xl font-bold text-[#261A12] tabular-nums">
                  Rp {totalPayment.toLocaleString('id-ID')}
                </span>
              </div>
              <p className="text-xs text-[#6E5A4C] leading-relaxed">
                {isGroupPackage
                  ? `${groupSize} orang × Rp ${ratePerPerson.toLocaleString('id-ID')}/org/jam = Rp ${pricePerHour.toLocaleString('id-ID')}/jam`
                  : `Tarif Rp ${pricePerHour.toLocaleString('id-ID')} / jam`}{' '}
                • Harga sudah terkunci dan tidak akan berubah
              </p>
            </div>

            {/* Catatan opsional */}
            <div className="space-y-1.5 pt-2">
              <label
                htmlFor="booking-notes"
                className="block text-xs font-semibold text-[#261A12]"
              >
                Catatan untuk Fotografer (misal: Lokasi kampus / fakultas)
              </label>
              <textarea
                id="booking-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Lokasi foto di depan Gedung Rektorat, bawa toga & keluarga 4 orang."
                className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none p-3 text-sm text-[#261A12]"
              />
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleProceed}
              disabled={submitting}
              className="w-full py-3.5 px-4 rounded-lg bg-[#4A3222] hover:bg-[#362317] disabled:opacity-60 text-[#FFFFFF] text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <span>{submitting ? 'Menyimpan Pesanan...' : 'Lanjut ke Pembayaran'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}