export const HOURLY_RATE = 350000;

export const TIME_SLOTS = Array.from({ length: 16 }, (_, idx) => {
  const startHour = 8 + idx;
  const endHour = startHour + 1;
  const pad = (h) => String(h).padStart(2, '0');
  return {
    id: idx + 1,
    startHour,
    endHour,
    label: `${pad(startHour)}.00 - ${pad(endHour)}.00`,
  };
});

export function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysDateString(baseDateStr, offsetDays) {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + offsetDays);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function formatIndonesianDate(dateStr) {
  if (!dateStr) return '-';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatShortIndonesianDate(dateStr) {
  if (!dateStr) return { dayName: '-', dayNum: '-', monthShort: '-' };
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return {
    dayName: dt.toLocaleDateString('id-ID', { weekday: 'short' }),
    dayNum: String(d),
    monthShort: dt.toLocaleDateString('id-ID', { month: 'short' }),
  };
}

export function formatSlotRange(slotIds) {
  if (!slotIds || slotIds.length === 0) return 'Belum memilih jam';
  const sorted = [...slotIds].sort((a, b) => a - b);
  return sorted
    .map((id) => TIME_SLOTS.find((s) => s.id === id)?.label)
    .filter(Boolean)
    .join(', ');
}
