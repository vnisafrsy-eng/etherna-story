import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { HOURLY_RATE } from '../utils/bookingUtils';
import { apiRequest } from '../services/api';
import { useAuth } from './AuthContext';
import { showSuccessPopup } from '../utils/successPopup';

const DEFAULT_PACKAGES = [
  {
    id: 'wisuda',
    name: 'Paket Wisuda (Sendiri)',
    badge: 'Signature • Prestige • Personal',
    pricePerHour: HOURLY_RATE,
    pricingMode: 'fixed',
    variants: ['Signature', 'Prestige', 'Personal'],
    image: '/images/paket-wisuda.jpg',
    shortDesc:
      'Sesi foto wisuda personal dengan pilihan konsep Signature, Prestige, atau Personal.',
    facilities: [
      'Tersedia pilihan paket: Signature, Prestige, atau Personal',
      'Semua file foto resolusi penuh dikirim lewat Google Drive',
      'File edit pilihan terbaik per jam pemotretan',
      'Bebas bawa toga, selempang, buket bunga, dan properti wisuda',
    ],
  },
  {
    id: 'sidang',
    name: 'Paket Sidang Skripsi (Sendiri)',
    badge: 'Hasil Foto Saja',
    pricePerHour: HOURLY_RATE,
    pricingMode: 'fixed',
    variants: [],
    image: '/images/paket-sidang.jpg',
    shortDesc:
      'Dokumentasi momen selesai sidang skripsi untuk 1 orang (hanya mendapatkan hasil foto saja).',
    facilities: [
      'Mendapatkan hasil foto',
      'Semua file foto resolusi penuh dikirim lewat Google Drive',
      'Sesi foto di koridor, ruang tunggu, atau taman kampus',
    ],
  },
  {
    id: 'grup-wisuda',
    name: 'Paket Grup Wisuda',
    badge: 'Grup 1–12 Orang',
    pricePerHour: 150000,
    pricingMode: 'per_person',
    variants: [],
    image: '/images/hero-graduation.jpg',
    shortDesc:
      'Foto wisuda bareng sahabat atau satu jurusan (hitung per orang per jam).',
    facilities: [
      '1–5 orang: Rp 150.000 / orang / jam',
      '6–12 orang: Rp 120.000 / orang / jam',
      'Include: File edit pilihan terbaik',
      'Include: Kolase feed IG siap unggah',
    ],
  },
  {
    id: 'grup-sidang',
    name: 'Paket Grup Sidang',
    badge: 'Grup 1–12 Orang',
    pricePerHour: 150000,
    pricingMode: 'per_person',
    variants: [],
    image: '/images/paket-sidang.jpg',
    shortDesc:
      'Rayakan momen kelulusan sidang bersama teman sekelompok (hitung per orang per jam).',
    facilities: [
      '1–5 orang: Rp 150.000 / orang / jam',
      '6–12 orang: Rp 120.000 / orang / jam',
      'Include: File edit pilihan terbaik',
      'Include: Kolase feed IG siap unggah',
    ],
  },
];

const DEFAULT_SITE_PHOTOS = {
  heroImage: '/images/hero-graduation.jpg',
  heroCaption: 'Etherna Story • Wisuda & Sidang Skripsi',
  brandTitle: 'Etherna Story',
  brandDescription:
    'Jasa fotografi khusus momen wisuda dan sidang skripsi. Jadwal jelas, harga transparan, dan hasil foto langsung dikirim rapi.',
  address: 'Area Kampus & Sekitarnya',
  scheduleTitle: 'Jam Operasional',
  scheduleHours: 'Setiap Hari • 08.00 – 24.00 WIB',
  scheduleNote:
    'Tersedia 16 pilihan jam foto per hari. Kamu bisa pesan 1 jam atau gabungkan beberapa jam sekaligus.',
  whatsappUrl: 'https://wa.me',
  instagramUrl: 'https://instagram.com',
  footerNote: 'Paket Sendiri & Grup • Tanpa biaya tambahan tersembunyi',
};

const DEFAULT_PORTFOLIO = [
  {
    id: 'pf-1',
    title: 'Potret Wisuda Outdoor Kampus',
    category: 'Wisuda',
    image: '/images/hero-graduation.jpg',
    caption: 'Sesi sore dengan pencahayaan alami di area taman kampus.',
  },
  {
    id: 'pf-2',
    title: 'Momen Kelulusan Bersama Keluarga',
    category: 'Wisuda',
    image: '/images/paket-wisuda.jpg',
    caption: 'Potret formal & hangat setelah upacara kelulusan.',
  },
  {
    id: 'pf-3',
    title: 'Selebrasi Usai Sidang Skripsi',
    category: 'Sidang Skripsi',
    image: '/images/paket-sidang.jpg',
    caption: 'Dokumentasi candid bersama sahabat dan selempang kelulusan.',
  },
];

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const { user, token } = useAuth();

  const [packages, setPackages] = useState(DEFAULT_PACKAGES);
  const [sitePhotos, setSitePhotos] = useState(DEFAULT_SITE_PHOTOS);
  const [portfolio, setPortfolio] = useState(DEFAULT_PORTFOLIO);
  const [photographers, setPhotographers] = useState([]);
  const [fgUnavailableByPhotographer, setFgUnavailableByPhotographer] = useState({});
  const [orders, setOrders] = useState([]);
  const [blockedSlotsByDate, setBlockedSlotsByDate] = useState({});
  const [occupiedSlotsByDate, setOccupiedSlotsByDate] = useState({});
  const [midtransConfig, setMidtransConfig] = useState({
    enabled: false,
    clientKey: '',
    isProduction: false,
  });
  const [syncError, setSyncError] = useState('');

  const refreshStudioData = useCallback(async () => {
    try {
      const [data, payCfg] = await Promise.all([
        apiRequest('/studio/bootstrap'),
        apiRequest('/payments/config').catch(() => null),
      ]);
      if (Array.isArray(data.packages) && data.packages.length > 0) {
        setPackages(data.packages);
      }
      if (data.sitePhotos) {
        setSitePhotos(data.sitePhotos);
      }
      if (Array.isArray(data.portfolio)) {
        setPortfolio(data.portfolio);
      }
      if (payCfg && payCfg.success) {
        setMidtransConfig({
          enabled: Boolean(payCfg.enabled),
          clientKey: payCfg.clientKey || '',
          isProduction: Boolean(payCfg.isProduction),
        });
      }
      setBlockedSlotsByDate(data.blockedSlotsByDate || {});
      setOccupiedSlotsByDate(data.occupiedSlotsByDate || {});
      setOrders(Array.isArray(data.orders) ? data.orders : []);
      setPhotographers(Array.isArray(data.photographers) ? data.photographers : []);
      setFgUnavailableByPhotographer(data.fgUnavailableByPhotographer || {});
      setSyncError('');
    } catch (error) {
      setSyncError(error?.message || 'Gagal menyinkronkan data dengan server.');
    }
  }, []);

  // Muat ulang setiap kali status login / peran berubah
  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest('/studio/bootstrap'),
      apiRequest('/payments/config').catch(() => null),
    ])
      .then(([data, payCfg]) => {
        if (!active) return;
        if (Array.isArray(data.packages) && data.packages.length > 0) {
          setPackages(data.packages);
        }
        if (data.sitePhotos) {
          setSitePhotos(data.sitePhotos);
        }
        if (Array.isArray(data.portfolio)) {
          setPortfolio(data.portfolio);
        }
        if (payCfg && payCfg.success) {
          setMidtransConfig({
            enabled: Boolean(payCfg.enabled),
            clientKey: payCfg.clientKey || '',
            isProduction: Boolean(payCfg.isProduction),
          });
        }
        setBlockedSlotsByDate(data.blockedSlotsByDate || {});
        setOccupiedSlotsByDate(data.occupiedSlotsByDate || {});
        setOrders(Array.isArray(data.orders) ? data.orders : []);
        setPhotographers(Array.isArray(data.photographers) ? data.photographers : []);
        setFgUnavailableByPhotographer(data.fgUnavailableByPhotographer || {});
        setSyncError('');
      })
      .catch((error) => {
        if (active) {
          setSyncError(error?.message || 'Gagal menyinkronkan data dengan server.');
        }
      });
    return () => {
      active = false;
    };
  }, [user?.id, user?.role, token]);

  // Polling berkala (4 detik) + sinkronisasi saat tab kembali aktif
  useEffect(() => {
    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshStudioData();
      }
    }, 4000);

    const handleFocus = () => {
      refreshStudioData();
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
    };
  }, [refreshStudioData]);

  const getSlotOccupancy = (dateStr, slotId) => {
    const blocked = blockedSlotsByDate[dateStr] || [];
    if (blocked.includes(slotId)) {
      return { isFull: true, reason: 'Istirahat' };
    }

    const occupiedList = occupiedSlotsByDate[dateStr] || [];
    const match = occupiedList.find((item) => item.slotId === slotId);
    if (match) {
      return {
        isFull: true,
        reason: 'Penuh',
        orderId: match.bookingId,
        customerName: match.customerName,
      };
    }

    return { isFull: false, reason: 'Tersedia' };
  };

  const createBooking = async ({
    packageId,
    dateStr,
    slotIds,
    notes,
    groupSize = 1,
    variant = '',
  }) => {
    const res = await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify({ packageId, dateStr, slotIds, notes, groupSize, variant }),
    });
    await refreshStudioData();
    showSuccessPopup('Jadwal booking berhasil disimpan.');
    return res.order;
  };

  const payOrder = async (orderId, paymentMethod = 'QRIS') => {
    const res = await apiRequest(`/orders/${encodeURIComponent(orderId)}/pay`, {
      method: 'POST',
      body: JSON.stringify({ paymentMethod }),
    });
    await refreshStudioData();
    showSuccessPopup('Pembayaran berhasil dikonfirmasi.');
    return res.order;
  };

  const createMidtransSnap = async (orderId) => {
    const res = await apiRequest(`/orders/${encodeURIComponent(orderId)}/snap`, {
      method: 'POST',
    });
    return res;
  };

  const syncMidtransPayment = async (orderId) => {
    const res = await apiRequest(
      `/orders/${encodeURIComponent(orderId)}/sync-payment`,
      { method: 'POST' }
    );
    await refreshStudioData();
    showSuccessPopup('Status pembayaran berhasil diperbarui.');
    return res.order;
  };

  const cancelOrder = async (orderId) => {
    const res = await apiRequest(`/orders/${encodeURIComponent(orderId)}/cancel`, {
      method: 'POST',
    });
    await refreshStudioData();
    showSuccessPopup('Pesanan berhasil dibatalkan.');
    return res.order;
  };

  const updateOrderDriveLink = async (orderId, driveLink) => {
    const res = await apiRequest(`/orders/${encodeURIComponent(orderId)}/drive-link`, {
      method: 'PATCH',
      body: JSON.stringify({ driveLink }),
    });
    await refreshStudioData();
    showSuccessPopup('Link Google Drive berhasil disimpan.');
    return res.order;
  };

  const markOrderCompleted = async (orderId, driveLink) => {
    const res = await apiRequest(`/orders/${encodeURIComponent(orderId)}/complete`, {
      method: 'PATCH',
      body: JSON.stringify({ driveLink }),
    });
    await refreshStudioData();
    showSuccessPopup('Sesi foto ditandai selesai.');
    return res.order;
  };

  const assignOrderPhotographer = async (orderId, photographerId) => {
    const res = await apiRequest(
      `/orders/${encodeURIComponent(orderId)}/assign-photographer`,
      {
        method: 'PATCH',
        body: JSON.stringify({ photographerId: photographerId || null }),
      }
    );
    await refreshStudioData();
    showSuccessPopup('Penugasan fotografer berhasil disimpan.');
    return res.order;
  };

  const toggleBlockedSlot = async (dateStr, slotId) => {
    const res = await apiRequest('/slots/toggle', {
      method: 'POST',
      body: JSON.stringify({ dateStr, slotId }),
    });
    setBlockedSlotsByDate(res.blockedSlotsByDate || {});
    await refreshStudioData();
    showSuccessPopup('Status jam studio berhasil diperbarui.');
  };

  const openScheduleRange = async (fromDateStr, toDateStr) => {
    await apiRequest('/slots/open-range', {
      method: 'POST',
      body: JSON.stringify({ fromDateStr, toDateStr }),
    });
    await refreshStudioData();
    showSuccessPopup('Jadwal studio berhasil dibuka.');
  };

  const toggleMyUnavailableSlot = async (dateStr, slotId) => {
    const res = await apiRequest('/photographers/me/unavailable/toggle', {
      method: 'POST',
      body: JSON.stringify({ dateStr, slotId }),
    });
    if (res.fgUnavailableByPhotographer) {
      setFgUnavailableByPhotographer(res.fgUnavailableByPhotographer);
    }
    await refreshStudioData();
    showSuccessPopup('Jadwal ketersediaan Anda berhasil diperbarui.');
  };

  const fetchPhotographerMonthlyStats = useCallback(async (month) => {
    const res = await apiRequest(
      `/photographers/monthly-stats?month=${encodeURIComponent(month)}`
    );
    return Array.isArray(res.stats) ? res.stats : [];
  }, []);

  const updatePackage = async (packageId, patch) => {
    await apiRequest(`/packages/${encodeURIComponent(packageId)}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    await refreshStudioData();
    showSuccessPopup('Data paket berhasil disimpan.');
  };

  const updatePackagePrice = async (packageId, newPricePerHour) => {
    const numericPrice = Math.max(0, Number(newPricePerHour) || 0);
    await updatePackage(packageId, { pricePerHour: numericPrice });
  };

  const updatePackageImage = async (packageId, imageUrl) => {
    const fallbackImg =
      DEFAULT_PACKAGES.find((p) => p.id === packageId)?.image ||
      '/images/paket-wisuda.jpg';
    const nextUrl = (imageUrl || '').trim() || fallbackImg;
    await updatePackage(packageId, { image: nextUrl });
  };

  const updateSitePhotos = async (patch) => {
    const res = await apiRequest('/site-photos', {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    if (res.sitePhotos) {
      setSitePhotos(res.sitePhotos);
    }
    await refreshStudioData();
    showSuccessPopup('Pengaturan tampilan website berhasil disimpan.');
  };

  const resetSitePhotos = async () => {
    const res = await apiRequest('/site-photos/reset', {
      method: 'POST',
    });
    if (res.sitePhotos) setSitePhotos(res.sitePhotos);
    if (Array.isArray(res.packages)) setPackages(res.packages);
    await refreshStudioData();
    showSuccessPopup('Tampilan website berhasil dikembalikan ke awal.');
  };

  const addPortfolioItem = async ({ title, category, image, caption }) => {
    const res = await apiRequest('/portfolio', {
      method: 'POST',
      body: JSON.stringify({ title, category, image, caption }),
    });
    if (Array.isArray(res.portfolio)) {
      setPortfolio(res.portfolio);
    }
    await refreshStudioData();
    showSuccessPopup('Foto portofolio berhasil ditambahkan.');
    return res.portfolio;
  };

  const updatePortfolioItem = async (id, { title, category, image, caption }) => {
    const res = await apiRequest(`/portfolio/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ title, category, image, caption }),
    });
    if (Array.isArray(res.portfolio)) {
      setPortfolio(res.portfolio);
    }
    await refreshStudioData();
    showSuccessPopup('Foto portofolio berhasil diperbarui.');
    return res.portfolio;
  };

  const deletePortfolioItem = async (id) => {
    const res = await apiRequest(`/portfolio/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (Array.isArray(res.portfolio)) {
      setPortfolio(res.portfolio);
    }
    await refreshStudioData();
    showSuccessPopup('Foto portofolio berhasil dihapus.');
    return res.portfolio;
  };

  return (
    <BookingContext.Provider
      value={{
        packages,
        orders,
        blockedSlotsByDate,
        occupiedSlotsByDate,
        sitePhotos,
        portfolio,
        photographers,
        fgUnavailableByPhotographer,
        midtransConfig,
        syncError,
        refreshStudioData,
        getSlotOccupancy,
        createBooking,
        payOrder,
        createMidtransSnap,
        syncMidtransPayment,
        cancelOrder,
        updateOrderDriveLink,
        markOrderCompleted,
        assignOrderPhotographer,
        toggleBlockedSlot,
        openScheduleRange,
        toggleMyUnavailableSlot,
        fetchPhotographerMonthlyStats,
        updatePackage,
        updatePackagePrice,
        updatePackageImage,
        updateSitePhotos,
        resetSitePhotos,
        addPortfolioItem,
        updatePortfolioItem,
        deletePortfolioItem,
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
