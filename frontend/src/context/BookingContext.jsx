import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { HOURLY_RATE } from '../utils/bookingUtils';
import { apiRequest } from '../services/api';
import { useAuth } from './AuthContext';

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

const DEFAULT_SITE_PHOTOS = {
  heroImage: '/images/hero-graduation.jpg',
  heroCaption: 'Etherna Story Studio • Senopati & Area Kampus',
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

  const createBooking = async ({ packageId, dateStr, slotIds, notes }) => {
    const res = await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify({ packageId, dateStr, slotIds, notes }),
    });
    await refreshStudioData();
    return res.order;
  };

  const payOrder = async (orderId, paymentMethod = 'QRIS') => {
    const res = await apiRequest(`/orders/${encodeURIComponent(orderId)}/pay`, {
      method: 'POST',
      body: JSON.stringify({ paymentMethod }),
    });
    await refreshStudioData();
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
    return res.order;
  };

  const cancelOrder = async (orderId) => {
    const res = await apiRequest(`/orders/${encodeURIComponent(orderId)}/cancel`, {
      method: 'POST',
    });
    await refreshStudioData();
    return res.order;
  };

  const updateOrderDriveLink = async (orderId, driveLink) => {
    const res = await apiRequest(`/orders/${encodeURIComponent(orderId)}/drive-link`, {
      method: 'PATCH',
      body: JSON.stringify({ driveLink }),
    });
    await refreshStudioData();
    return res.order;
  };

  const markOrderCompleted = async (orderId, driveLink) => {
    const res = await apiRequest(`/orders/${encodeURIComponent(orderId)}/complete`, {
      method: 'PATCH',
      body: JSON.stringify({ driveLink }),
    });
    await refreshStudioData();
    return res.order;
  };

  const toggleBlockedSlot = async (dateStr, slotId) => {
    const res = await apiRequest('/slots/toggle', {
      method: 'POST',
      body: JSON.stringify({ dateStr, slotId }),
    });
    setBlockedSlotsByDate(res.blockedSlotsByDate || {});
    await refreshStudioData();
  };

  const openScheduleRange = async (fromDateStr, toDateStr) => {
    await apiRequest('/slots/open-range', {
      method: 'POST',
      body: JSON.stringify({ fromDateStr, toDateStr }),
    });
    await refreshStudioData();
  };

  const updatePackage = async (packageId, patch) => {
    await apiRequest(`/packages/${encodeURIComponent(packageId)}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    await refreshStudioData();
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
  };

  const resetSitePhotos = async () => {
    const res = await apiRequest('/site-photos/reset', {
      method: 'POST',
    });
    if (res.sitePhotos) setSitePhotos(res.sitePhotos);
    if (Array.isArray(res.packages)) setPackages(res.packages);
    await refreshStudioData();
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
        toggleBlockedSlot,
        openScheduleRange,
        updatePackage,
        updatePackagePrice,
        updatePackageImage,
        updateSitePhotos,
        resetSitePhotos,
        addPortfolioItem,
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
