import { createContext, useContext, useState } from 'react';
import {
  HOURLY_RATE,
  getTodayDateString,
  addDaysDateString,
} from '../utils/bookingUtils';

const ORDERS_STORAGE_KEY = 'etherna_orders_v3';
const BLOCKED_SLOTS_KEY = 'etherna_blocked_slots_v3';
const PACKAGES_STORAGE_KEY = 'etherna_packages_v3';
const SITE_PHOTOS_KEY = 'etherna_site_photos_v1';

const DEFAULT_SITE_PHOTOS = {
  heroImage: '/images/hero-graduation.jpg',
  heroCaption: 'Etherna Story Studio • Senopati & Area Kampus',
};

const DEFAULT_PACKAGES = [
  {
    id: 'wisuda',
    name: 'Paket Wisuda (Graduation)',
    badge: 'Favorit Wisudawan',
    pricePerHour: HOURLY_RATE,
    image: '/images/paket-wisuda.jpg',
    shortDesc:
      'Cocok untuk foto kelulusan sendiri, bersama orang tua, maupun teman satu fakultas.',
    facilities: [
      'Sesi foto di studio atau area kampus terdekat',
      'Semua file foto resolusi penuh dikirim lewat Google Drive',
      '10 foto edit warna & cahaya terbaik per jam pemotretan',
      'Bebas bawa toga, selempang, buket bunga, dan properti wisuda',
    ],
  },
  {
    id: 'sidang',
    name: 'Paket Sidang Skripsi',
    badge: 'Ringkas & Cepat',
    pricePerHour: HOURLY_RATE,
    image: '/images/paket-sidang.jpg',
    shortDesc:
      'Abadikan momen lega setelah keluar ruang sidang skripsi bersama dosen atau sahabat.',
    facilities: [
      'Foto formal & candid di koridor atau taman kampus',
      'Semua file foto resolusi penuh dikirim lewat Google Drive',
      '5 foto edit warna cepat di hari yang sama untuk media sosial',
      'Bisa dipakai sendiri maupun patungan bersama teman sejurusan',
    ],
  },
];

function createDefaultOrders() {
  return [];
}

function createDefaultBlockedSlots() {
  return {};
}

function readStorage(key, fallbackFactory) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const value = fallbackFactory();
      localStorage.setItem(key, JSON.stringify(value));
      return value;
    }
    return JSON.parse(raw);
  } catch {
    return fallbackFactory();
  }
}

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [packages, setPackages] = useState(() =>
    readStorage(PACKAGES_STORAGE_KEY, () => DEFAULT_PACKAGES)
  );
  const [orders, setOrders] = useState(() =>
    readStorage(ORDERS_STORAGE_KEY, createDefaultOrders)
  );
  const [blockedSlotsByDate, setBlockedSlotsByDate] = useState(() =>
    readStorage(BLOCKED_SLOTS_KEY, createDefaultBlockedSlots)
  );
  const [sitePhotos, setSitePhotos] = useState(() =>
    readStorage(SITE_PHOTOS_KEY, () => DEFAULT_SITE_PHOTOS)
  );

  const persistOrders = (next) => {
    setOrders(next);
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next));
  };

  const persistBlockedSlots = (next) => {
    setBlockedSlotsByDate(next);
    localStorage.setItem(BLOCKED_SLOTS_KEY, JSON.stringify(next));
  };

  const persistPackages = (next) => {
    setPackages(next);
    localStorage.setItem(PACKAGES_STORAGE_KEY, JSON.stringify(next));
  };

  const persistSitePhotos = (next) => {
    setSitePhotos(next);
    localStorage.setItem(SITE_PHOTOS_KEY, JSON.stringify(next));
  };

  const getSlotOccupancy = (dateStr, slotId) => {
    const blocked = blockedSlotsByDate[dateStr] || [];
    if (blocked.includes(slotId)) {
      return { isFull: true, reason: 'Istirahat' };
    }
    const activeOrder = orders.find(
      (order) =>
        order.date === dateStr &&
        order.status !== 'cancelled' &&
        order.slotIds.includes(slotId)
    );
    if (activeOrder) {
      return {
        isFull: true,
        reason: 'Penuh',
        orderId: activeOrder.id,
        customerName: activeOrder.customerName,
      };
    }
    return { isFull: false, reason: 'Tersedia' };
  };

  const createBooking = ({ packageId, dateStr, slotIds, notes, user }) => {
    const today = getTodayDateString();
    if (dateStr < today) {
      throw new Error('Tidak dapat memesan pada tanggal yang sudah berlalu.');
    }

    if (!slotIds || slotIds.length === 0) {
      throw new Error('Pilih minimal 1 jam pemotretan terlebih dahulu.');
    }

    if (dateStr === today) {
      const currentHour = new Date().getHours();
      // slotId 1 = jam 08.00 (1 + 7 = 8), dst.
      const hasPassed = slotIds.some((id) => id + 7 <= currentHour);
      if (hasPassed) {
        throw new Error('Salah satu jam yang dipilih sudah berlalu.');
      }
    }

    const sortedSlots = [...slotIds].sort((a, b) => a - b);
    const conflict = sortedSlots.find((id) => getSlotOccupancy(dateStr, id).isFull);
    if (conflict) {
      throw new Error('Salah satu jam yang dipilih sudah terisi. Silakan pilih jam lain.');
    }

    const pkg = packages.find((p) => p.id === packageId) || packages[0];
    const totalHours = sortedSlots.length;
    const totalPrice = totalHours * (pkg.pricePerHour || HOURLY_RATE);

    const newOrder = {
      id: `ES-${new Date().getFullYear()}-${String(orders.length + 1).padStart(3, '0')}`,
      customerName: user?.name || 'Tamu Pelanggan',
      customerEmail: user?.email || '',
      customerPhone: user?.phone || '',
      packageId: pkg.id,
      packageName: pkg.name,
      date: dateStr,
      slotIds: sortedSlots,
      totalHours,
      totalPrice,
      notes: (notes || '').trim(),
      status: 'unpaid',
      paymentMethod: '',
      paidAt: '',
      driveLink: '',
      createdAt: 'Baru saja',
    };

    persistOrders([newOrder, ...orders]);
    return newOrder;
  };

  const payOrder = (orderId, paymentMethod = 'QRIS') => {
    const nowLabel = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const next = orders.map((order) =>
      order.id === orderId
        ? {
            ...order,
            status: 'confirmed',
            paymentMethod,
            paidAt: `Hari ini, ${nowLabel} WIB`,
          }
        : order
    );
    persistOrders(next);
  };

  const cancelOrder = (orderId) => {
    const next = orders.map((order) =>
      order.id === orderId ? { ...order, status: 'cancelled' } : order
    );
    persistOrders(next);
  };

  const updateOrderDriveLink = (orderId, driveLink) => {
    const next = orders.map((order) =>
      order.id === orderId ? { ...order, driveLink: driveLink.trim() } : order
    );
    persistOrders(next);
  };

  const markOrderCompleted = (orderId, driveLink) => {
    const next = orders.map((order) =>
      order.id === orderId
        ? {
            ...order,
            status: 'completed',
            driveLink:
              (driveLink ?? order.driveLink).trim() ||
              'https://drive.google.com/drive/folders/etherna-story-hasil-foto',
          }
        : order
    );
    persistOrders(next);
  };

  const toggleBlockedSlot = (dateStr, slotId) => {
    const current = blockedSlotsByDate[dateStr] || [];
    const exists = current.includes(slotId);
    const updatedForDate = exists
      ? current.filter((id) => id !== slotId)
      : [...current, slotId];
    persistBlockedSlots({
      ...blockedSlotsByDate,
      [dateStr]: updatedForDate,
    });
  };

  const openScheduleRange = (fromDateStr, toDateStr) => {
    if (!fromDateStr || !toDateStr) return 0;
    const start = fromDateStr <= toDateStr ? fromDateStr : toDateStr;
    const end = fromDateStr <= toDateStr ? toDateStr : fromDateStr;

    const nextBlocked = { ...blockedSlotsByDate };
    let cursor = start;
    let daysOpened = 0;
    while (cursor <= end && daysOpened < 60) {
      nextBlocked[cursor] = [];
      cursor = addDaysDateString(cursor, 1);
      daysOpened += 1;
    }
    persistBlockedSlots(nextBlocked);
    return daysOpened;
  };

  const updatePackage = (packageId, patch) => {
    const next = packages.map((pkg) =>
      pkg.id === packageId ? { ...pkg, ...patch } : pkg
    );
    persistPackages(next);
  };

  const updatePackagePrice = (packageId, newPricePerHour) => {
    const numericPrice = Math.max(0, Number(newPricePerHour) || 0);
    updatePackage(packageId, { pricePerHour: numericPrice });
  };

  const updatePackageImage = (packageId, imageUrl) => {
    const fallbackImg =
      DEFAULT_PACKAGES.find((p) => p.id === packageId)?.image ||
      '/images/paket-wisuda.jpg';
    const nextUrl = (imageUrl || '').trim() || fallbackImg;
    updatePackage(packageId, { image: nextUrl });
  };

  const updateSitePhotos = (patch) => {
    persistSitePhotos({
      ...sitePhotos,
      ...patch,
    });
  };

  const resetSitePhotos = () => {
    persistSitePhotos({ ...DEFAULT_SITE_PHOTOS });
    const resetPkgs = packages.map((pkg) => {
      const def = DEFAULT_PACKAGES.find((d) => d.id === pkg.id);
      return def ? { ...pkg, image: def.image } : pkg;
    });
    persistPackages(resetPkgs);
  };

  return (
    <BookingContext.Provider
      value={{
        packages,
        orders,
        blockedSlotsByDate,
        sitePhotos,
        getSlotOccupancy,
        createBooking,
        payOrder,
        cancelOrder,
        updateOrderDriveLink,
        markOrderCompleted,
        toggleBlockedSlot,
        openScheduleRange,
        updatePackage,
        updatePackagePrice,
        updatePackageImage,
        updateSitePhotos,
        resetSitePhotos,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBooking harus digunakan di dalam BookingProvider');
  }
  return ctx;
}