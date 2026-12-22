import { useState, useMemo, useEffect } from 'react';
import {
  Calendar,
  Check,
  ArrowRight,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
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
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const DAY_HEADERS_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function buildMonthGrid(year, monthIdx) {
  const firstDay = new Date(year, monthIdx, 1);
  // Monday = 0, ..., Sunday = 6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < startOffset; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const mm = String(monthIdx + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    cells.push({
      day,
      dateStr: `${year}-${mm}-${dd}`,
    });
  }
  return {
    title: `${MONTH_NAMES_ID[monthIdx]} ${year}`,
    cells,
  };
}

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
  const [showCalendar, setShowCalendar] = useState(true);
  const [calMonth, setCalMonth] = useState(() => {
    const [y, m] = today.split('-').map(Number);
    return { year: y, month: m - 1 };
  });
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [nowHour, setNowHour] = useState(() => new Date().getHours());

  useEffect(() => {
    const timer = setInterval(() => {
      const h = new Date().getHours();
      setNowHour(h);
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const todayYearMonth = useMemo(() => {
    const [y, m] = today.split('-').map(Number);
    return { year: y, month: m - 1 };
  }, [today]);

  const canGoPrevMonth =
    calMonth.year > todayYearMonth.year ||
    (calMonth.year === todayYearMonth.year &&
      calMonth.month > todayYearMonth.month);

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    setCalMonth((prev) =>
      prev.month === 0
        ? { year: prev.year - 1, month: 11 }
        : { year: prev.year, month: prev.month - 1 }
    );
  };

  const handleNextMonth = () => {
    setCalMonth((prev) =>
      prev.month === 11
        ? { year: prev.year + 1, month: 0 }
        : { year: prev.year, month: prev.month + 1 }
    );
  };

  const calendarMonths = useMemo(() => {
    const first = buildMonthGrid(calMonth.year, calMonth.month);
    const nextY = calMonth.month === 11 ? calMonth.year + 1 : calMonth.year;
    const nextM = calMonth.month === 11 ? 0 : calMonth.month + 1;
    const second = buildMonthGrid(nextY, nextM);
    return [first, second];
  }, [calMonth]);

  const selectedPackage =
    packages.find((p) => p.id === selectedPackageId) || null;

  // Cek apakah tanggal atau jam pada slot tersebut sudah berlalu
  const isSlotPassed = (dateStr, slot) => {
    if (dateStr < today) return true;
    if (dateStr > today) return false;

    const slotStartHour =
      slot.startHour !== undefined
        ? Number(slot.startHour)
        : Number(String(slot.label).split('.')[0]);

    return slotStartHour <= nowHour;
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
    const hasPassedSlot = selectedSlots.some((sid) => {
      const slotObj = TIME_SLOTS.find((s) => s.id === sid);
      return slotObj ? isSlotPassed(selectedDate, slotObj) : false;
    });
    if (hasPassedSlot) {
      setSelectedSlots((prev) =>
        prev.filter((sid) => {
          const slotObj = TIME_SLOTS.find((s) => s.id === sid);
          return slotObj ? !isSlotPassed(selectedDate, slotObj) : false;
        })
      );
      setErrorMsg('Salah satu jam yang dipilih sudah lewat dan tidak dapat dipesan lagi.');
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
                        ? 'border-[#4A3222] bg-[#EFE6DA]/60'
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
                            ? 'text-[#261A12] font-semibold'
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {[
                    { label: '1–5 orang', rate: 'Rp 150.000/org/jam', active: groupSize <= 5, preset: 3 },
                    { label: '6–12 orang', rate: 'Rp 120.000/org/jam', active: groupSize >= 6, preset: 6 },
                  ].map((tier) => (
                    <button
                      key={tier.label}
                      type="button"
                      onClick={() => setGroupSize(tier.preset)}
                      className={`p-2.5 rounded-lg border text-left transition-colors ${
                        tier.active
                          ? 'border-[#4A3222] bg-[#EFE6DA]/70 text-[#261A12]'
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
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCalendar((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#261A12] border border-[#D4BEAA] rounded-lg px-3 py-1.5 bg-[#EFE6DA] hover:bg-[#EFE6DA] transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{showCalendar ? 'Tutup Kalender' : 'Buka Kalender'}</span>
                </button>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#261A12] border border-[#E4D7C8] rounded-lg px-3 py-1.5 bg-[#FAF6F0]">
                  <span>Tanggal:</span>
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
            </div>

            {/* Kalender Visual 1 Bulan */}
            {showCalendar && (
              <div className="rounded-lg border border-[#E4D7C8] bg-[#FAF6F0]/60 p-4 sm:p-5">
                <div className="max-w-md mx-auto space-y-4">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      disabled={!canGoPrevMonth}
                      aria-label="Bulan sebelumnya"
                      className="p-1.5 rounded-lg border border-[#E4D7C8] bg-[#FFFFFF] text-[#261A12] hover:bg-[#EFE6DA] disabled:opacity-35"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <h3 className="text-sm font-bold text-[#261A12]">
                      {calendarMonths[0].title}
                    </h3>
                    <button
                      type="button"
                      onClick={handleNextMonth}
                      aria-label="Bulan berikutnya"
                      className="p-1.5 rounded-lg border border-[#E4D7C8] bg-[#FFFFFF] text-[#261A12] hover:bg-[#EFE6DA]"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center">
                    {DAY_HEADERS_ID.map((dh) => (
                      <span
                        key={dh}
                        className="text-[11px] font-semibold text-[#6E5A4C] py-1"
                      >
                        {dh}
                      </span>
                    ))}

                    {calendarMonths[0].cells.map((cell, cIdx) => {
                      if (!cell) {
                        return <span key={`empty-${cIdx}`} className="h-9" />;
                      }
                      const isPast = cell.dateStr < today;
                      const isToday = cell.dateStr === today;
                      const isSelected = cell.dateStr === selectedDate;
                      return (
                        <button
                          key={cell.dateStr}
                          type="button"
                          disabled={isPast}
                          onClick={() => handleDateChange(cell.dateStr)}
                          className={`h-9 w-9 mx-auto rounded-full text-xs font-semibold tabular-nums flex items-center justify-center transition-colors ${
                            isSelected
                              ? 'bg-[#4A3222] text-[#FFFFFF]'
                              : isPast
                                ? 'text-[#6E5A4C]/35 cursor-not-allowed'
                                : isToday
                                  ? 'border border-[#4A3222] text-[#261A12] bg-[#FFFFFF] hover:bg-[#EFE6DA]'
                                  : 'text-[#261A12] hover:bg-[#EFE6DA]'
                          }`}
                        >
                          {cell.day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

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
                    <span className="inline-block mt-1.5 text-[11px] font-semibold text-[#261A12]">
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
          <Card className="bg-[#FFFFFF] border-[#E4D7C8] rounded-xl shadow-none py-0">
            <CardContent className="p-6 space-y-5">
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
              <Label
                htmlFor="booking-notes"
                className="text-xs font-semibold text-[#261A12]"
              >
                Catatan untuk Fotografer (misal: Lokasi kampus / fakultas)
              </Label>
              <Textarea
                id="booking-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Lokasi foto di depan Gedung Rektorat, bawa toga & keluarga 4 orang."
                className="rounded-lg border-[#E4D7C8] bg-[#FAF6F0] focus-visible:bg-[#FFFFFF] focus-visible:border-[#4A3222] text-sm text-[#261A12]"
              />
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <Button
              type="button"
              onClick={handleProceed}
              disabled={submitting}
              className="w-full h-11 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-sm font-semibold"
            >
              <span>{submitting ? 'Menyimpan Pesanan...' : 'Lanjut ke Pembayaran'}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}