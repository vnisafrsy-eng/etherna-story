import { useState, useMemo, useEffect } from 'react';
import {
  CalendarClock,
  Clock,
  Wallet,
  Package,
  ArrowLeft,
  Link as LinkIcon,
  Check,
  LogOut,
  Lock,
  Download,
  Printer,
  Calendar,
  ExternalLink,
  User,
  Users,
  Upload,
  RotateCcw,
  Trash2,
  Images,
  Plus,
  Pencil,
  Info,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  TIME_SLOTS,
  addDaysDateString,
  formatIndonesianDate,
  formatSlotRange,
  getTodayDateString,
} from '../../utils/bookingUtils';
import {
  compressImageFileToDataUrl,
  sanitizeExternalHref,
} from '../../utils/imageUtils';
import { useBooking } from '../../context/BookingContext';
import Profile from '../pelanggan/Profile';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function AdminDashboard({
  onBackToCustomer,
  onLogout,
}) {
  const { user, teamUsers, refreshUsersList, changeUserRole, deleteUser, logout } = useAuth();
  const {
    orders,
    packages,
    blockedSlotsByDate,
    sitePhotos,
    portfolio,
    photographers,
    fgUnavailableByPhotographer,
    markOrderCompleted,
    updateOrderDriveLink,
    assignOrderPhotographer,
    toggleBlockedSlot,
    openScheduleRange,
    toggleMyUnavailableSlot,
    fetchPhotographerMonthlyStats,
    updatePackage,
    updateSitePhotos,
    resetSitePhotos,
    addPortfolioItem,
    updatePortfolioItem,
    deletePortfolioItem,
  } = useBooking();

  // Menu navigasi sidebar
  const [activeMenu, setActiveMenu] = useState('jadwal'); // 'jadwal' | 'slot' | 'laporan' | 'paket' | 'akun' | 'profil'
  const today = useMemo(() => getTodayDateString(), []);

  // Tampilan 1: Jadwal Foto Hari Ini & Pembagian Job FG
  const [selectedScheduleDate, setSelectedScheduleDate] = useState(today);
  const [fgStatsMonth, setFgStatsMonth] = useState(() => today.slice(0, 7)); // YYYY-MM
  const [driveDrafts, setDriveDrafts] = useState({});
  const [fgFilter, setFgFilter] = useState('auto'); // 'auto' | 'mine' | 'all' | 'unassigned' | '<photographerId>'
  const [assigningOrderId, setAssigningOrderId] = useState('');

  // Tampilan 2: Atur Jam Buka Studio
  const [slotDate, setSlotDate] = useState(today);
  const [rangeFrom, setRangeFrom] = useState(today);
  const [rangeTo, setRangeTo] = useState(addDaysDateString(today, 6));
  const [autoOpenNotice, setAutoOpenNotice] = useState('');

  // Tampilan 3: Laporan Pemasukan Studio
  const [reportPeriod, setReportPeriod] = useState('bulan-ini'); // 'bulan-ini' | 'tanggal'
  const [reportDateFilter, setReportDateFilter] = useState(today);
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Tampilan 4: Paket & Foto + Pengaturan Footer
  const [priceDrafts, setPriceDrafts] = useState({});
  const [heroImageDraft, setHeroImageDraft] = useState(null);
  const [heroCaptionDraft, setHeroCaptionDraft] = useState(null);
  const [footerDraft, setFooterDraft] = useState({});
  const [packageImageDrafts, setPackageImageDrafts] = useState({});
  const [photoSavedKey, setPhotoSavedKey] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [galleryTarget, setGalleryTarget] = useState(null); // null | { type: 'package', id } | { type: 'hero' } | { type: 'portfolio' }

  // Tampilan 4B: Portofolio Foto (Admin & Fotografer)
  const [editingPfId, setEditingPfId] = useState(null);
  const [pfTitle, setPfTitle] = useState('');
  const [pfCategory, setPfCategory] = useState('Wisuda');
  const [pfCaption, setPfCaption] = useState('');
  const [pfImage, setPfImage] = useState('');
  const [pfSubmitting, setPfSubmitting] = useState(false);
  const [pfNotice, setPfNotice] = useState('');
  const [pfError, setPfError] = useState('');

  // Tampilan 5: Kelola Akun
  const [accountRoleFilter, setAccountRoleFilter] = useState('Semua');
  const [accountSearch, setAccountSearch] = useState('');
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState(null);
  const [userActionNotice, setUserActionNotice] = useState({ type: '', text: '' });

  const isAdminOnly = ['admin', 'admin & fotografer'].includes(
    String(user?.role || '').toLowerCase()
  );

  const [scheduleActionError, setScheduleActionError] = useState('');

  // Sinkronisasi daftar akun otomatis saat Admin membuka tab Kelola Akun
  useEffect(() => {
    if (activeMenu !== 'akun' || !isAdminOnly) return undefined;
    refreshUsersList();
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshUsersList();
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [activeMenu, isAdminOnly, refreshUsersList]);

  const menuItems = [
    { id: 'jadwal', label: 'Jadwal Foto Hari Ini', icon: CalendarClock },
    ...(!isAdminOnly
      ? [{ id: 'fg-off', label: 'Jadwal Tidak Bisa Saya', icon: Clock }]
      : []),
    { id: 'portofolio', label: 'Portofolio Foto', icon: Images },
    ...(isAdminOnly
      ? [
          { id: 'slot', label: 'Atur Jam Buka Studio', icon: Clock },
          { id: 'laporan', label: 'Laporan Pemasukan', icon: Wallet },
          { id: 'paket', label: 'Paket & Foto', icon: Package },
          { id: 'informasi', label: 'Informasi Website', icon: Info },
          { id: 'akun', label: 'Kelola Akun', icon: Users },
        ]
      : []),
  ];

  // Filter & urutkan antrean pemotretan hari-H dari pagi ke malam
  const dailyQueueAll = useMemo(() => {
    return orders
      .filter(
        (o) =>
          o.date === selectedScheduleDate &&
          o.status !== 'cancelled' &&
          (o.status === 'confirmed' || o.status === 'completed')
      )
      .sort((a, b) => (a.slotIds?.[0] ?? 99) - (b.slotIds?.[0] ?? 99));
  }, [orders, selectedScheduleDate]);

  const effectiveFgFilter =
    fgFilter === 'auto' ? (isAdminOnly ? 'all' : 'mine') : fgFilter;

  const dailyQueue = useMemo(() => {
    if (effectiveFgFilter === 'mine') {
      return dailyQueueAll.filter((o) => o.photographerUserId === user?.id);
    }
    if (effectiveFgFilter === 'unassigned') {
      return dailyQueueAll.filter((o) => !o.photographerId);
    }
    if (effectiveFgFilter !== 'all') {
      return dailyQueueAll.filter(
        (o) => String(o.photographerId || '') === String(effectiveFgFilter)
      );
    }
    return dailyQueueAll;
  }, [dailyQueueAll, effectiveFgFilter, user?.id]);

  const dailySummary = useMemo(() => {
    const totalSesi = dailyQueue.length;
    const totalJam = dailyQueue.reduce((sum, o) => sum + (o.totalHours || 0), 0);
    const selesaiCount = dailyQueue.filter((o) => o.status === 'completed').length;
    const menungguCount = dailyQueue.filter((o) => o.status === 'confirmed').length;
    return { totalSesi, totalJam, selesaiCount, menungguCount };
  }, [dailyQueue]);

  // Rekap total job per fotografer berdasarkan bulan yang dipilih (disinkronkan dari MySQL backend)
  const [serverFgMonthlyStats, setServerFgMonthlyStats] = useState(null);

  useEffect(() => {
    let active = true;
    fetchPhotographerMonthlyStats(fgStatsMonth)
      .then((stats) => {
        if (active) setServerFgMonthlyStats(stats);
      })
      .catch(() => {
        // Fallback ke perhitungan lokal jika request gagal
      });
    return () => {
      active = false;
    };
  }, [fgStatsMonth, orders, photographers, fetchPhotographerMonthlyStats]);

  const fgJobStats = useMemo(() => {
    if (
      Array.isArray(serverFgMonthlyStats) &&
      serverFgMonthlyStats.length > 0 &&
      serverFgMonthlyStats[0]?.month === fgStatsMonth
    ) {
      return serverFgMonthlyStats;
    }
    const validOrders = orders.filter(
      (o) =>
        (o.status === 'confirmed' || o.status === 'completed') &&
        String(o.date || '').startsWith(fgStatsMonth)
    );
    return photographers.map((fg) => {
      const fgOrders = validOrders.filter(
        (o) => Number(o.photographerId) === fg.photographerId
      );
      const totalJobs = fgOrders.length;
      const totalHours = fgOrders.reduce((sum, o) => sum + (o.totalHours || 0), 0);
      const completedJobs = fgOrders.filter((o) => o.status === 'completed').length;
      const activeJobs = fgOrders.filter((o) => o.status === 'confirmed').length;
      return {
        ...fg,
        month: fgStatsMonth,
        totalJobs,
        totalHours,
        completedJobs,
        activeJobs,
      };
    });
  }, [serverFgMonthlyStats, orders, photographers, fgStatsMonth]);

  const fgStatsMonthLabel = useMemo(() => {
    if (!fgStatsMonth || !/^\d{4}-\d{2}$/.test(fgStatsMonth)) return fgStatsMonth;
    const [y, m] = fgStatsMonth.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('id-ID', {
      month: 'long',
      year: 'numeric',
    });
  }, [fgStatsMonth]);

  const [driveSavedId, setDriveSavedId] = useState('');

  const handleSaveDriveLink = async (order) => {
    setScheduleActionError('');
    const link = (driveDrafts[order.id] ?? order.driveLink ?? '').trim();
    try {
      await updateOrderDriveLink(order.id, link);
      setDriveSavedId(order.id);
      setTimeout(() => setDriveSavedId(''), 2200);
    } catch (err) {
      setScheduleActionError(err?.message || 'Gagal menyimpan link Google Drive.');
    }
  };

  const myPhotographerProfile = useMemo(
    () => photographers.find((p) => p.userId === user?.id) || null,
    [photographers, user?.id]
  );

  const isFgUnavailableForOrder = (photographerId, order) => {
    if (!photographerId || !order?.date || !Array.isArray(order?.slotIds)) return false;
    const byDate = fgUnavailableByPhotographer[String(photographerId)] || {};
    const offSlots = byDate[order.date] || [];
    return order.slotIds.some((sid) => offSlots.includes(sid));
  };

  const handleToggleMyUnavailable = async (dateStr, slotId) => {
    setScheduleActionError('');
    try {
      await toggleMyUnavailableSlot(dateStr, slotId);
    } catch (err) {
      setScheduleActionError(
        err?.message || 'Gagal memperbarui jadwal ketidaksediaan Anda.'
      );
    }
  };

  const handleAssignPhotographer = async (orderId, photographerId) => {
    setScheduleActionError('');
    setAssigningOrderId(orderId);
    try {
      await assignOrderPhotographer(
        orderId,
        photographerId ? Number(photographerId) : null
      );
    } catch (err) {
      setScheduleActionError(err?.message || 'Gagal menugaskan fotografer.');
    } finally {
      setAssigningOrderId('');
    }
  };

  // Data Laporan Pemasukan
  const reportOrders = useMemo(() => {
    const active = orders.filter((o) => o.status !== 'cancelled');
    if (reportPeriod === 'tanggal') {
      return active.filter((o) => o.date === reportDateFilter);
    }
    return active;
  }, [orders, reportPeriod, reportDateFilter]);

  const paidOrders = useMemo(
    () =>
      reportOrders.filter(
        (o) => o.status === 'confirmed' || o.status === 'completed'
      ),
    [reportOrders]
  );

  const unpaidOrders = useMemo(
    () =>
      reportOrders.filter(
        (o) => o.status === 'unpaid' || o.status === 'expired'
      ),
    [reportOrders]
  );

  const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);
  const totalPaidHours = paidOrders.reduce(
    (sum, o) => sum + (o.totalHours || 0),
    0
  );

  const handleMarkDone = async (order) => {
    setScheduleActionError('');
    const linkValue = driveDrafts[order.id] ?? order.driveLink ?? '';
    try {
      await markOrderCompleted(order.id, linkValue);
    } catch (err) {
      setScheduleActionError(err?.message || 'Gagal menyelesaikan sesi foto.');
    }
  };

  const handleToggleSlot = async (dateStr, slotId) => {
    setAutoOpenNotice('');
    try {
      await toggleBlockedSlot(dateStr, slotId);
    } catch (err) {
      setAutoOpenNotice(err?.message || 'Gagal mengubah status jam.');
    }
  };

  const handleAutoOpenSchedule = async () => {
    setAutoOpenNotice('');
    try {
      await openScheduleRange(rangeFrom, rangeTo);
      setAutoOpenNotice(
        'Berhasil membuka 16 pilihan jam (08.00 - 24.00 WIB) untuk rentang tanggal tersebut tanpa menimpa jadwal yang sudah dipesan.'
      );
      setTimeout(() => setAutoOpenNotice(''), 4000);
    } catch (err) {
      setAutoOpenNotice(err?.message || 'Gagal membuka jadwal otomatis.');
    }
  };

  const escapeHtml = (val) =>
    String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const handleDownloadExcel = () => {
    const headers = [
      'Kode Pesanan',
      'Nama Pelanggan',
      'Paket',
      'Durasi (Jam)',
      'Tanggal Foto',
      'Waktu Bayar',
      'Metode Pembayaran',
      'Jumlah Masuk (Rp)',
      'Status',
    ];
    const totalMasuk = paidOrders.reduce((s, o) => s + (Number(o.totalPrice) || 0), 0);
    const rowsHtml = paidOrders
      .map(
        (o) => `
        <tr>
          <td>${escapeHtml(o.id)}</td>
          <td>${escapeHtml(o.customerName)}</td>
          <td>${escapeHtml(o.packageName)}</td>
          <td style="text-align:center;">${escapeHtml(o.totalHours)}</td>
          <td>${escapeHtml(o.date)}</td>
          <td>${escapeHtml(o.paidAt || '-')}</td>
          <td>${escapeHtml(o.paymentMethod || 'QRIS')}</td>
          <td style="text-align:right;">${escapeHtml(o.totalPrice)}</td>
          <td>Lunas</td>
        </tr>`
      )
      .join('');

    const htmlExcel = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
<head><meta charset="UTF-8"></head>
<body>
  <table border="1" cellspacing="0" cellpadding="6">
    <thead>
      <tr>
        <th colspan="9" style="font-size:14pt;font-weight:bold;text-align:left;background:#4A3222;color:#FFFFFF;">
          Laporan Pemasukan Etherna Story (${escapeHtml(today)})
        </th>
      </tr>
      <tr style="background:#EFE6DA;font-weight:bold;">
        ${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
      <tr style="font-weight:bold;background:#FAF6F0;">
        <td colspan="7" style="text-align:right;">Total Pemasukan</td>
        <td style="text-align:right;">${escapeHtml(totalMasuk)}</td>
        <td></td>
      </tr>
    </tbody>
  </table>
</body>
</html>`;

    const blob = new Blob(['\uFEFF', htmlExcel], {
      type: 'application/vnd.ms-excel;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `laporan-pemasukan-etherna-${today}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const handleSavePackageUnified = async (pkg) => {
    setPhotoError('');
    const rawPrice = priceDrafts[pkg.id] ?? pkg.pricePerHour;
    const numericPrice = Math.max(0, Number(rawPrice) || 0);
    const nextImg = packageImageDrafts[pkg.id] ?? pkg.image;
    try {
      await updatePackage(pkg.id, { pricePerHour: numericPrice, image: nextImg });
      setPhotoSavedKey(pkg.id);
      setTimeout(() => setPhotoSavedKey(''), 2200);
    } catch (err) {
      setPhotoError(
        err?.message ||
          'Gagal menyimpan perubahan paket. Coba gambar lebih kecil atau link URL yang valid.'
      );
    }
  };

  const handleConfirmDeleteUser = async (account) => {
    setUserActionNotice({ type: '', text: '' });
    try {
      await deleteUser(account.id);
      setConfirmDeleteUserId(null);
      setUserActionNotice({
        type: 'success',
        text: `Akun "${account.name}" berhasil dihapus.`,
      });
      setTimeout(() => setUserActionNotice({ type: '', text: '' }), 3000);
    } catch (err) {
      setConfirmDeleteUserId(null);
      setUserActionNotice({
        type: 'error',
        text: err?.message || 'Gagal menghapus akun pengguna.',
      });
    }
  };

  const handleRoleChange = async (accountId, nextRole) => {
    setUserActionNotice({ type: '', text: '' });
    try {
      await changeUserRole(accountId, nextRole);
      setUserActionNotice({
        type: 'success',
        text: 'Peran akun berhasil diperbarui.',
      });
      setTimeout(() => setUserActionNotice({ type: '', text: '' }), 2500);
    } catch (err) {
      setUserActionNotice({
        type: 'error',
        text: err?.message || 'Gagal mengubah peran akun.',
      });
    }
  };

  const handleHeroFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setHeroImageDraft(dataUrl);
    } catch (err) {
      setPhotoError(err?.message || 'Gagal memuat foto.');
    }
  };

  const handlePackageFileSelect = async (packageId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setPackageImageDrafts((prev) => ({ ...prev, [packageId]: dataUrl }));
    } catch (err) {
      setPhotoError(err?.message || 'Gagal memuat foto paket.');
    }
  };

  const handleSaveHeroPhoto = async () => {
    setPhotoError('');
    const nextHeroImg =
      (heroImageDraft ?? sitePhotos?.heroImage ?? '').trim() ||
      '/images/hero-graduation.jpg';
    const nextCaption =
      (heroCaptionDraft ?? sitePhotos?.heroCaption ?? '').trim() ||
      'Etherna Story Studio • Senopati & Area Kampus';

    try {
      await updateSitePhotos({ heroImage: nextHeroImg, heroCaption: nextCaption });
      setPhotoSavedKey('hero');
      setTimeout(() => setPhotoSavedKey(''), 2200);
    } catch (err) {
      setPhotoError(
        err?.message ||
          'Gagal menyimpan foto beranda. Coba gambar lebih kecil atau link URL yang valid.'
      );
    }
  };

  const handleResetAllPhotos = async () => {
    setPhotoError('');
    try {
      await resetSitePhotos();
      setHeroImageDraft(null);
      setHeroCaptionDraft(null);
      setFooterDraft({});
      setPackageImageDrafts({});
      setPhotoSavedKey('reset');
      setTimeout(() => setPhotoSavedKey(''), 2200);
    } catch (err) {
      setPhotoError(err?.message || 'Gagal mengembalikan foto awal.');
    }
  };

  const handleSaveFooterInfo = async () => {
    setPhotoError('');
    try {
      const payload = {
        brandTitle: (footerDraft.brandTitle ?? sitePhotos?.brandTitle ?? '').trim(),
        brandDescription: (
          footerDraft.brandDescription ??
          sitePhotos?.brandDescription ??
          ''
        ).trim(),
        address: (footerDraft.address ?? sitePhotos?.address ?? '').trim(),
        scheduleTitle: (
          footerDraft.scheduleTitle ??
          sitePhotos?.scheduleTitle ??
          ''
        ).trim(),
        scheduleHours: (
          footerDraft.scheduleHours ??
          sitePhotos?.scheduleHours ??
          ''
        ).trim(),
        scheduleNote: (
          footerDraft.scheduleNote ??
          sitePhotos?.scheduleNote ??
          ''
        ).trim(),
        whatsappUrl: (
          footerDraft.whatsappUrl ??
          sitePhotos?.whatsappUrl ??
          ''
        ).trim(),
        instagramUrl: (
          footerDraft.instagramUrl ??
          sitePhotos?.instagramUrl ??
          ''
        ).trim(),
        footerNote: (footerDraft.footerNote ?? sitePhotos?.footerNote ?? '').trim(),
      };
      await updateSitePhotos(payload);
      setPhotoSavedKey('footer');
      setTimeout(() => setPhotoSavedKey(''), 2200);
    } catch (err) {
      setPhotoError(
        err?.message || 'Gagal menyimpan informasi footer. Periksa link WhatsApp.'
      );
    }
  };

  const galleryCandidates = useMemo(() => {
    const items = [];
    const seen = new Set();
    const pushUnique = (image, title, category) => {
      const clean = String(image || '').trim();
      if (!clean || seen.has(clean)) return;
      seen.add(clean);
      items.push({ image: clean, title, category });
    };
    for (const p of portfolio || []) {
      pushUnique(p.image, p.title || 'Foto Portofolio', p.category || 'Portofolio');
    }
    if (sitePhotos?.heroImage) {
      pushUnique(sitePhotos.heroImage, 'Foto Utama Beranda', 'Beranda');
    }
    for (const pkg of packages || []) {
      pushUnique(pkg.image, pkg.name || 'Foto Paket', 'Paket');
    }
    pushUnique('/images/hero-graduation.jpg', 'Contoh Wisuda Utama', 'Bawaan');
    pushUnique('/images/paket-wisuda.jpg', 'Contoh Paket Wisuda', 'Bawaan');
    pushUnique('/images/paket-sidang.jpg', 'Contoh Paket Sidang', 'Bawaan');
    return items;
  }, [portfolio, sitePhotos, packages]);

  const handlePickFromGallery = (item) => {
    if (!galleryTarget) return;
    if (galleryTarget.type === 'package') {
      setPackageImageDrafts((prev) => ({ ...prev, [galleryTarget.id]: item.image }));
    } else if (galleryTarget.type === 'hero') {
      setHeroImageDraft(item.image);
    } else if (galleryTarget.type === 'portfolio') {
      setPfImage(item.image);
      if (!pfTitle.trim() && item.title) {
        setPfTitle(item.title);
      }
    }
    setGalleryTarget(null);
  };

  const handlePortfolioFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPfError('');
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setPfImage(dataUrl);
    } catch (err) {
      setPfError(err?.message || 'Gagal memuat file foto portofolio.');
    }
  };

  const resetPortfolioForm = () => {
    setEditingPfId(null);
    setPfTitle('');
    setPfCategory('Wisuda');
    setPfCaption('');
    setPfImage('');
  };

  const handleStartEditPortfolio = (item) => {
    setPfError('');
    setPfNotice('');
    setEditingPfId(item.id);
    setPfTitle(item.title || '');
    setPfCategory(item.category || 'Wisuda');
    setPfCaption(item.caption || '');
    setPfImage(item.image || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddPortfolio = async (e) => {
    e.preventDefault();
    setPfError('');
    setPfNotice('');
    if (!pfTitle.trim()) {
      setPfError('Judul foto portofolio wajib diisi.');
      return;
    }
    if (!pfImage.trim()) {
      setPfError('Pilih foto dari perangkat atau masukkan URL gambar.');
      return;
    }
    setPfSubmitting(true);
    try {
      if (editingPfId) {
        await updatePortfolioItem(editingPfId, {
          title: pfTitle.trim(),
          category: pfCategory,
          image: pfImage.trim(),
          caption: pfCaption.trim(),
        });
        resetPortfolioForm();
        setPfNotice('Perubahan foto portofolio berhasil disimpan.');
      } else {
        await addPortfolioItem({
          title: pfTitle.trim(),
          category: pfCategory,
          image: pfImage.trim(),
          caption: pfCaption.trim(),
        });
        resetPortfolioForm();
        setPfNotice('Foto portofolio berhasil ditambahkan ke halaman depan.');
      }
      setTimeout(() => setPfNotice(''), 2800);
    } catch (err) {
      setPfError(
        err?.message ||
          (editingPfId
            ? 'Gagal memperbarui foto portofolio.'
            : 'Gagal menambahkan foto portofolio.')
      );
    } finally {
      setPfSubmitting(false);
    }
  };

  const handleDeletePortfolio = async (id) => {
    setPfError('');
    try {
      await deletePortfolioItem(id);
      if (editingPfId === id) {
        resetPortfolioForm();
      }
    } catch (err) {
      setPfError(err?.message || 'Gagal menghapus foto portofolio.');
    }
  };

  const dateTabs = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => addDaysDateString(today, i));
  }, [today]);

  const activeMenuTitle =
    activeMenu === 'profil'
      ? 'Edit Profil & Kata Sandi'
      : menuItems.find((m) => m.id === activeMenu)?.label || 'Panel Studio';

  return (
    <div className="min-h-screen bg-[#FAF6F0] flex flex-col lg:flex-row font-sans text-[#261A12]">
      {/* SIDEBAR KIRI 240px (fixed di desktop agar selalu diam saat konten kanan di-scroll) */}
      <aside className="bg-[#4A3222] text-[#FFFFFF] w-full lg:w-[240px] lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:overflow-y-auto shrink-0 flex flex-col justify-between no-print">
        <div>
          {/* Nama Studio + Lencana Panel Studio */}
          <div className="px-6 py-6 border-b border-white/15 space-y-2">
            <span className="font-brand text-2xl font-bold tracking-tight block leading-none">
              Etherna Story
            </span>
            <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded bg-[#B67E3B] text-[#261A12]">
              Panel Studio
            </span>
          </div>

          {/* Menu Navigasi: horizontal scroll di HP/tablet, sidebar vertikal di desktop */}
          <nav className="px-3 py-2.5 lg:px-0 lg:py-4 flex lg:block items-center gap-1.5 lg:space-y-1 overflow-x-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeMenu === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveMenu(item.id);
                    if (item.id === 'akun') {
                      refreshUsersList();
                    }
                  }}
                  className={`shrink-0 lg:w-full flex items-center gap-2.5 lg:gap-3 px-3.5 py-2 lg:px-5 lg:py-3 text-xs sm:text-sm transition-colors text-left rounded-lg lg:rounded-none border-b-2 lg:border-b-0 lg:border-l-4 whitespace-nowrap lg:whitespace-normal ${
                    isActive
                      ? 'bg-[#5D402D] border-[#E4D7C8] text-[#FFFFFF] font-semibold'
                      : 'border-transparent text-white/80 hover:bg-white/10 hover:text-[#FFFFFF] font-medium'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bagian Bawah Sidebar: Profil User + Tombol Keluar */}
        <div className="p-4 lg:p-5 border-t border-white/15 flex flex-col sm:flex-row lg:flex-col sm:items-center lg:items-stretch justify-between gap-2.5">
          <div className="space-y-0.5 pb-0.5 min-w-0">
            <p className="text-xs font-semibold text-[#FFFFFF] truncate">
              {user?.name || 'Pengguna'} / {user?.role || 'Staff'}
            </p>
            <p className="text-[11px] text-white/70 truncate">
              {user?.email || '-'}
            </p>
          </div>

          <div className="flex sm:flex-row lg:flex-col gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveMenu('profil')}
              className={`flex-1 lg:w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                activeMenu === 'profil'
                  ? 'bg-[#E4D7C8] text-[#261A12]'
                  : 'bg-white/10 hover:bg-white/20 text-[#FFFFFF]'
              }`}
            >
              <User className="w-3.5 h-3.5" strokeWidth={1.75} />
              Edit Profil &amp; Sandi
            </button>

            <button
              type="button"
              onClick={() => {
                logout();
                if (onLogout) onLogout();
                else if (onBackToCustomer) onBackToCustomer();
              }}
              className="flex-1 lg:w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-white/25 text-xs font-semibold text-[#FFFFFF] hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* KANAN: TOP HEADER + KONTEN UTAMA */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[240px]">
        {/* Top Header */}
        <header className="bg-[#FFFFFF] border-b border-[#E4D7C8] px-4 sm:px-6 lg:px-10 min-h-16 py-2.5 flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm min-w-0">
            <span className="text-[#6E5A4C] truncate">Workspace Studio</span>
            <span className="text-[#E4D7C8]">/</span>
            <span className="font-semibold text-[#261A12] truncate">{activeMenuTitle}</span>
          </div>

          {onBackToCustomer ? (
            <button
              type="button"
              onClick={onBackToCustomer}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E4D7C8] bg-[#FFFFFF] hover:bg-[#FAF6F0] text-xs font-semibold text-[#261A12] transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Lihat Tampilan Pelanggan
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActiveMenu('profil')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E4D7C8] bg-[#FFFFFF] hover:bg-[#FAF6F0] text-xs font-semibold text-[#261A12] transition-colors shrink-0"
            >
              <User className="w-3.5 h-3.5" />
              <span className="truncate max-w-[160px] sm:max-w-none">{user?.email || 'Profil Saya'}</span>
            </button>
          )}
        </header>

        {/* Konten Halaman */}
        <main className="flex-1 p-4 sm:p-6 lg:p-10 w-full min-w-0 space-y-6 sm:space-y-8">
          {activeMenu === 'profil' && (
            <Profile
              key={user?.id || 'studio-profile'}
              onBack={() => setActiveMenu('jadwal')}
            />
          )}

          {/* =========================================================
              TAMPILAN 1: JADWAL FOTO HARI INI & PENYELESAIAN SESI HARI-H
          ========================================================= */}
          {activeMenu === 'jadwal' && (
            <div className="space-y-8">
              {/* Judul Halaman + Pemilih Tanggal Sederhana */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1">
                  <h1 className="font-serif text-3xl font-bold text-[#261A12]">
                    {isAdminOnly ? 'Jadwal & Pembagian Job FG' : 'Tugas Pemotretan Saya'}
                  </h1>
                  <p className="text-sm text-[#6E5A4C]">
                    {isAdminOnly
                      ? 'Bagikan jadwal pemotretan ke masing-masing fotografer agar lokasi dan waktu lebih tertata.'
                      : 'Daftar job pemotretan yang ditugaskan Admin kepada Anda. Tempel link Google Drive setelah sesi selesai.'}
                  </p>
                </div>

                <label className="inline-flex items-center gap-2.5 bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg px-4 py-2.5 text-sm">
                  <Calendar className="w-4 h-4 text-[#261A12]" />
                  <span className="font-medium text-[#261A12]">
                    {formatIndonesianDate(selectedScheduleDate)}
                  </span>
                  <input
                    type="date"
                    aria-label="Pilih tanggal jadwal pemotretan"
                    value={selectedScheduleDate}
                    onChange={(e) => {
                      if (e.target.value) setSelectedScheduleDate(e.target.value);
                    }}
                    className="text-xs text-[#6E5A4C] border-l border-[#E4D7C8] pl-2.5 focus:outline-none bg-transparent cursor-pointer"
                  />
                </label>
              </div>

              {/* 3 Kartu Ringkasan Atas */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-1.5">
                  <p className="text-xs font-medium text-[#6E5A4C]">
                    Jadwal Foto Hari Ini
                  </p>
                  <p className="font-serif text-3xl font-bold text-[#261A12] tabular-nums">
                    {dailySummary.totalSesi} Sesi ({dailySummary.totalJam} Jam)
                  </p>
                </div>

                <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-1.5">
                  <p className="text-xs font-medium text-[#6E5A4C]">
                    Sudah Selesai Difoto
                  </p>
                  <p className="font-serif text-3xl font-bold text-[#261A12] tabular-nums">
                    {dailySummary.selesaiCount} Sesi
                  </p>
                </div>

                <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-1.5">
                  <p className="text-xs font-medium text-[#6E5A4C]">
                    Menunggu Giliran Foto
                  </p>
                  <p className="font-serif text-3xl font-bold text-[#E4D7C8] tabular-nums">
                    {dailySummary.menungguCount} Sesi
                  </p>
                </div>
              </div>

              {/* Rekap Total Job Bulanan per Fotografer (Khusus Admin) / Bulanan Saya (FG) */}
              {isAdminOnly ? (
                fgJobStats.length > 0 && (
                  <Card className="bg-[#FFFFFF] border-[#E4D7C8] rounded-xl shadow-none py-0">
                    <CardContent className="p-5 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="text-sm font-bold text-[#261A12]">
                            Total Job Fotografer — {fgStatsMonthLabel}
                          </h2>
                          <p className="text-xs text-[#6E5A4C]">
                            Rekap bulanan berapa kali setiap fotografer menangani job pada bulan terpilih.
                          </p>
                        </div>

                        <label className="inline-flex items-center gap-2 bg-[#FAF6F0] border border-[#E4D7C8] rounded-lg px-3 py-1.5 text-xs font-semibold text-[#261A12]">
                          <span>Bulan:</span>
                          <input
                            type="month"
                            aria-label="Pilih bulan rekap job fotografer"
                            value={fgStatsMonth}
                            onChange={(e) => {
                              if (e.target.value) setFgStatsMonth(e.target.value);
                            }}
                            className="bg-transparent focus:outline-none text-[#261A12] cursor-pointer"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {fgJobStats.map((fg) => (
                          <div
                            key={fg.photographerId}
                            className="rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] p-4 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <p className="text-sm font-bold text-[#261A12] truncate">
                                {fg.name}
                              </p>
                              <p className="text-[11px] text-[#6E5A4C] truncate">
                                Selesai: {fg.completedJobs} • Aktif: {fg.activeJobs}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-lg font-bold text-[#4A3222] tabular-nums leading-tight">
                                {fg.totalJobs} Job
                              </p>
                              <p className="text-[11px] text-[#6E5A4C] tabular-nums">
                                {fg.totalHours} Jam
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )
              ) : (
                (() => {
                  const myStats = fgJobStats.find((fg) => fg.userId === user?.id);
                  if (!myStats) return null;
                  return (
                    <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#261A12]">
                          Total Job Anda ({fgStatsMonthLabel}):
                        </span>
                        <input
                          type="month"
                          aria-label="Pilih bulan rekap job saya"
                          value={fgStatsMonth}
                          onChange={(e) => {
                            if (e.target.value) setFgStatsMonth(e.target.value);
                          }}
                          className="bg-[#FAF6F0] border border-[#E4D7C8] rounded px-2 py-1 text-xs font-semibold text-[#261A12] focus:outline-none cursor-pointer"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-3 tabular-nums">
                        <Badge variant="outline" className="bg-[#EFE6DA] border-[#D4BEAA] text-[#261A12] font-bold px-3 py-1">
                          {myStats.totalJobs} Job ({myStats.totalHours} Jam)
                        </Badge>
                        <span className="text-xs text-[#6E5A4C]">
                          Selesai: {myStats.completedJobs} • Siap Foto: {myStats.activeJobs}
                        </span>
                      </div>
                    </div>
                  );
                })()
              )}

              {/* Filter Pembagian Job Fotografer */}
              <div className="flex flex-wrap items-center gap-2 bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-3">
                {isAdminOnly ? (
                  <>
                    <span className="text-xs font-semibold text-[#6E5A4C] px-1">
                      Filter Job FG:
                    </span>
                    <button
                      type="button"
                      onClick={() => setFgFilter('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        effectiveFgFilter === 'all'
                          ? 'bg-[#4A3222] text-[#FFFFFF]'
                          : 'bg-[#FAF6F0] text-[#261A12] hover:bg-[#EFE6DA]'
                      }`}
                    >
                      Semua ({dailyQueueAll.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFgFilter('unassigned')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        effectiveFgFilter === 'unassigned'
                          ? 'bg-[#4A3222] text-[#FFFFFF]'
                          : 'bg-[#FAF6F0] text-[#261A12] hover:bg-[#EFE6DA]'
                      }`}
                    >
                      Belum Dibagi ({dailyQueueAll.filter((o) => !o.photographerId).length})
                    </button>
                    {photographers.map((fg) => {
                      const count = dailyQueueAll.filter(
                        (o) => Number(o.photographerId) === fg.photographerId
                      ).length;
                      const isActive =
                        String(effectiveFgFilter) === String(fg.photographerId);
                      return (
                        <button
                          key={fg.photographerId}
                          type="button"
                          onClick={() => setFgFilter(String(fg.photographerId))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                            isActive
                              ? 'bg-[#4A3222] text-[#FFFFFF]'
                              : 'bg-[#FAF6F0] text-[#261A12] hover:bg-[#EFE6DA]'
                          }`}
                        >
                          {fg.name} ({count})
                        </button>
                      );
                    })}
                  </>
                ) : (
                  <>
                    <span className="text-xs font-semibold text-[#6E5A4C] px-1">
                      Tampilkan:
                    </span>
                    <button
                      type="button"
                      onClick={() => setFgFilter('mine')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        effectiveFgFilter === 'mine'
                          ? 'bg-[#4A3222] text-[#FFFFFF]'
                          : 'bg-[#FAF6F0] text-[#261A12] hover:bg-[#EFE6DA]'
                      }`}
                    >
                      Job Saya ({dailyQueueAll.filter((o) => o.photographerUserId === user?.id).length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFgFilter('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        effectiveFgFilter === 'all'
                          ? 'bg-[#4A3222] text-[#FFFFFF]'
                          : 'bg-[#FAF6F0] text-[#261A12] hover:bg-[#EFE6DA]'
                      }`}
                    >
                      Semua Jadwal Hari Ini ({dailyQueueAll.length})
                    </button>
                  </>
                )}
              </div>

              {/* Daftar Kartu Antrean Pemotretan Hari-H */}
              {scheduleActionError && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
                >
                  {scheduleActionError}
                </div>
              )}

              <div className="space-y-4">
                {dailyQueue.length === 0 ? (
                  <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-10 text-center space-y-2">
                    <p className="font-serif text-lg font-bold text-[#261A12]">
                      Belum ada jadwal foto di tanggal ini
                    </p>
                    <p className="text-sm text-[#6E5A4C]">
                      Pilih tanggal lain di kanan atas untuk melihat antrean sesi.
                    </p>
                  </div>
                ) : (
                  dailyQueue.map((order) => {
                    const isCompleted = order.status === 'completed';
                    const shortPackage = order.packageName.includes('Wisuda')
                      ? 'Paket Wisuda'
                      : order.packageName.includes('Sidang')
                        ? 'Paket Sidang'
                        : order.packageName;
                    const inputVal =
                      driveDrafts[order.id] !== undefined
                        ? driveDrafts[order.id]
                        : order.driveLink || '';

                    return (
                      <div
                        key={order.id}
                        className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-xl p-5 sm:p-6 space-y-4"
                      >
                        {/* Baris Atas: Info Klien, Jam Pemotretan, Status, & Pilihan FG */}
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                          <div className="space-y-2.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h2 className="text-base sm:text-lg font-bold text-[#261A12]">
                                {order.customerName}{' '}
                                <span className="font-medium text-[#6E5A4C]">
                                  • {shortPackage}
                                </span>
                              </h2>
                              {isCompleted ? (
                                <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  Selesai &amp; Foto Terkirim
                                </span>
                              ) : (
                                <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#4A3222]/10 text-[#261A12] border border-[#4A3222]/25">
                                  Siap Foto
                                </span>
                              )}
                              {order.photographerName ? (
                                <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EFE6DA] text-[#4A3222] border border-[#D4BEAA]">
                                  {order.photographerUserId === user?.id
                                    ? `Job Anda (${order.photographerName})`
                                    : `FG: ${order.photographerName}`}
                                </span>
                              ) : (
                                <span className="inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#FAF6F0] text-[#6E5A4C] border border-[#E4D7C8]">
                                  Belum ditugaskan ke FG
                                </span>
                              )}
                            </div>

                            <div className="inline-flex flex-wrap items-center gap-2 bg-[#FAF6F0] border border-[#E4D7C8] rounded-lg px-3.5 py-2 text-xs sm:text-sm">
                              <Clock className="w-4 h-4 text-[#4A3222] shrink-0" />
                              <span className="font-bold text-[#261A12] tabular-nums">
                                {formatSlotRange(order.slotIds)} WIB
                              </span>
                              <span className="text-[#6E5A4C] tabular-nums">
                                ({order.totalHours} Jam)
                              </span>
                            </div>
                          </div>

                          {/* Kontrol Admin untuk membagi job ke FG */}
                          {isAdminOnly && (
                            <div className="flex flex-col sm:items-end gap-1 shrink-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <label
                                  htmlFor={`assign-fg-${order.id}`}
                                  className="text-xs font-semibold text-[#4A3222]"
                                >
                                  Tugaskan FG:
                                </label>
                                <select
                                  id={`assign-fg-${order.id}`}
                                  disabled={assigningOrderId === order.id}
                                  value={order.photographerId ? String(order.photographerId) : ''}
                                  onChange={(e) =>
                                    handleAssignPhotographer(order.id, e.target.value)
                                  }
                                  className="rounded-lg border border-[#D4BEAA] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3 py-2 text-xs font-semibold text-[#261A12]"
                                >
                                  <option value="">-- Belum Ditugaskan --</option>
                                  {photographers.map((fg) => {
                                    const unavailable = isFgUnavailableForOrder(
                                      fg.photographerId,
                                      order
                                    );
                                    return (
                                      <option
                                        key={fg.photographerId}
                                        value={String(fg.photographerId)}
                                      >
                                        {fg.name}
                                        {unavailable ? ' (Berhalangan di jam ini)' : ''}
                                      </option>
                                    );
                                  })}
                                </select>
                                {assigningOrderId === order.id && (
                                  <span className="text-[11px] text-[#6E5A4C]">
                                    Menyimpan...
                                  </span>
                                )}
                              </div>
                              {order.photographerId &&
                                isFgUnavailableForOrder(order.photographerId, order) && (
                                  <p className="text-[11px] font-medium text-amber-700">
                                    Catatan: {order.photographerName} menandai tidak bisa di jam ini.
                                  </p>
                                )}
                            </div>
                          )}
                        </div>

                        {/* Baris Bawah: Catatan Klien + Input Link Google Drive Lega */}
                        <div className="pt-4 border-t border-[#E4D7C8] space-y-3">
                          <p className="text-xs sm:text-sm text-[#6E5A4C] leading-relaxed">
                            <span className="font-semibold text-[#261A12]">Catatan klien:</span>{' '}
                            {order.notes || 'Tidak ada catatan khusus'}
                          </p>

                          {isCompleted ? (
                            <div className="space-y-2.5">
                              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                                <div className="relative flex-1">
                                  <LinkIcon className="w-4 h-4 text-[#6E5A4C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                  <input
                                    type="url"
                                    value={inputVal}
                                    onChange={(e) =>
                                      setDriveDrafts((prev) => ({
                                        ...prev,
                                        [order.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Tempel / ubah link Google Drive pelanggan ini..."
                                    className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none text-sm text-[#261A12]"
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleSaveDriveLink(order)}
                                  className="px-4 py-2.5 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                                >
                                  {driveSavedId === order.id
                                    ? 'Tersimpan ✓'
                                    : 'Simpan Link Drive'}
                                </button>
                                {sanitizeExternalHref(order.driveLink) && (
                                  <a
                                    href={sanitizeExternalHref(order.driveLink)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] hover:bg-[#EFE6DA] text-xs sm:text-sm font-semibold text-[#261A12] whitespace-nowrap"
                                  >
                                    <ExternalLink className="w-4 h-4" />
                                    Buka Drive
                                  </a>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                              <div className="relative flex-1">
                                <LinkIcon className="w-4 h-4 text-[#6E5A4C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                  type="url"
                                  value={inputVal}
                                  onChange={(e) =>
                                    setDriveDrafts((prev) => ({
                                      ...prev,
                                      [order.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Tempel link Google Drive hasil foto di sini..."
                                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none text-sm text-[#261A12]"
                                />
                              </div>

                              <button
                                type="button"
                                onClick={() => handleMarkDone(order)}
                                className="px-5 py-2.5 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap flex items-center justify-center gap-1.5"
                              >
                                <span>Tandai Sesi Foto Selesai</span>
                                <Check className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* =========================================================
              TAMPILAN 2: ATUR JAM BUKA STUDIO (KHUSUS ADMIN)
          ========================================================= */}
          {activeMenu === 'slot' && isAdminOnly && (
            <div className="space-y-8">
              <div className="space-y-1">
                <h1 className="font-serif text-3xl font-bold text-[#261A12]">
                  Atur Ketersediaan Jam Foto
                </h1>
                <p className="text-sm text-[#6E5A4C]">
                  Kelola 16 pilihan jam studio per hari. Jam yang sudah dipesan pelanggan otomatis terkunci.
                </p>
              </div>

              {/* Panel Kontrol Atas */}
              <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                  <div className="flex flex-wrap items-end gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#261A12]">
                        Dari Tanggal
                      </label>
                      <input
                        type="date"
                        value={rangeFrom}
                        onChange={(e) => setRangeFrom(e.target.value)}
                        className="rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] px-3 py-2 text-sm text-[#261A12] focus:border-[#4A3222] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#261A12]">
                        Sampai Tanggal
                      </label>
                      <input
                        type="date"
                        value={rangeTo}
                        onChange={(e) => setRangeTo(e.target.value)}
                        className="rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] px-3 py-2 text-sm text-[#261A12] focus:border-[#4A3222] focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleAutoOpenSchedule}
                    className="px-5 py-2.5 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-sm font-semibold transition-colors shrink-0"
                  >
                    Buka Jadwal Otomatis (08.00 - 24.00 WIB)
                  </button>
                </div>

                <p className="text-xs text-[#6E5A4C]">
                  Otomatis membuat 16 pilihan jam (1 jam per sesi) tanpa menimpa jadwal yang sudah dipesan.
                </p>

                {autoOpenNotice && (
                  <div className="rounded-lg border border-[#4A3222]/30 bg-[#EFE6DA] px-4 py-2.5 text-xs font-medium text-[#261A12]">
                    {autoOpenNotice}
                  </div>
                )}
              </div>

              {/* Pemilih Tanggal + Grid 16 Kotak Jam (4x4) */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {dateTabs.map((d) => {
                    const isSelected = slotDate === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSlotDate(d)}
                        className={`px-4 py-2 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors ${
                          isSelected
                            ? 'bg-[#4A3222] border-[#4A3222] text-[#FFFFFF]'
                            : 'bg-[#FFFFFF] border-[#E4D7C8] text-[#261A12] hover:border-[#4A3222]'
                        }`}
                      >
                        {d === today ? 'Hari Ini' : formatIndonesianDate(d).split(',')[0]}{' '}
                        ({d.slice(8)}/{d.slice(5, 7)})
                      </button>
                    );
                  })}
                </div>

                <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#261A12]">
                      Daftar 16 Jam Studio — {formatIndonesianDate(slotDate)}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {TIME_SLOTS.map((slot) => {
                      const bookedOrder = orders.find(
                        (o) =>
                          o.date === slotDate &&
                          o.status !== 'cancelled' &&
                          o.slotIds.includes(slot.id)
                      );
                      const isBlocked = (
                        blockedSlotsByDate[slotDate] || []
                      ).includes(slot.id);

                      // 1. Kotak Sudah Dipesan Klien (#EFE6DA, terkunci)
                      if (bookedOrder) {
                        return (
                          <div
                            key={slot.id}
                            className="p-4 rounded-lg border border-[#D4BEAA] bg-[#EFE6DA] flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-[#261A12] tabular-nums">
                                {slot.label}
                              </p>
                              <p className="text-xs font-semibold text-[#261A12] truncate">
                                Dipesan: {bookedOrder.customerName}
                              </p>
                            </div>
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#261A12]">
                              <Lock className="w-3 h-3" />
                              Terkunci
                            </span>
                          </div>
                        );
                      }

                      // 2. Kotak Ditutup Admin
                      if (isBlocked) {
                        return (
                          <div
                            key={slot.id}
                            className="p-4 rounded-lg border border-[#E4D7C8] bg-[#EFE6DA] flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-1.5">
                              <p className="text-sm font-semibold text-[#6E5A4C] tabular-nums">
                                {slot.label}
                              </p>
                              <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                                Ditutup / Istirahat
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleToggleSlot(slotDate, slot.id)}
                              className="self-start px-3 py-1 rounded bg-[#4A3222] hover:bg-[#362317] text-xs font-semibold text-[#FFFFFF]"
                            >
                              Buka Jam Ini
                            </button>
                          </div>
                        );
                      }

                      // 3. Kotak Tersedia (Sudah Dibuka)
                      return (
                        <div
                          key={slot.id}
                          className="p-4 rounded-lg border border-[#E4D7C8] bg-[#FFFFFF] flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <p className="text-sm font-bold text-[#261A12] tabular-nums">
                              {slot.label}
                            </p>
                            <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Dibuka / Tersedia
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleSlot(slotDate, slot.id)}
                            className="self-start px-3 py-1 rounded border border-[#E4D7C8] bg-[#FAF6F0] hover:bg-[#EFE6DA] text-xs font-medium text-[#6E5A4C]"
                          >
                            Tutup Jam Ini
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              TAMPILAN 2B: JADWAL TIDAK BISA SAYA (KHUSUS FOTOGRAFER)
          ========================================================= */}
          {activeMenu === 'fg-off' && !isAdminOnly && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1">
                  <h1 className="font-serif text-3xl font-bold text-[#261A12]">
                    Jadwal Tidak Bisa Ambil Job
                  </h1>
                  <p className="text-sm text-[#6E5A4C]">
                    Tandai hari dan jam ketika Anda berhalangan. Pengaturan ini hanya berlaku untuk diri Anda sendiri dan menjadi penanda bagi Admin saat membagi job.
                  </p>
                </div>

                <label className="inline-flex items-center gap-2 bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg px-3.5 py-2 text-xs font-semibold text-[#261A12] shrink-0">
                  <Calendar className="w-4 h-4 text-[#4A3222]" />
                  <span>Pilih Tanggal:</span>
                  <input
                    type="date"
                    min={today}
                    value={slotDate}
                    onChange={(e) => {
                      if (e.target.value) setSlotDate(e.target.value);
                    }}
                    className="bg-transparent focus:outline-none text-[#261A12]"
                  />
                </label>
              </div>

              {scheduleActionError && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
                >
                  {scheduleActionError}
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {dateTabs.map((d) => {
                    const isSelected = slotDate === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSlotDate(d)}
                        className={`px-4 py-2 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors ${
                          isSelected
                            ? 'bg-[#4A3222] border-[#4A3222] text-[#FFFFFF]'
                            : 'bg-[#FFFFFF] border-[#E4D7C8] text-[#261A12] hover:border-[#4A3222]'
                        }`}
                      >
                        {d === today ? 'Hari Ini' : formatIndonesianDate(d).split(',')[0]}{' '}
                        ({d.slice(8)}/{d.slice(5, 7)})
                      </button>
                    );
                  })}
                </div>

                <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-5">
                  <h2 className="text-base font-bold text-[#261A12]">
                    Ketersediaan Anda — {formatIndonesianDate(slotDate)}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {TIME_SLOTS.map((slot) => {
                      const myJob = orders.find(
                        (o) =>
                          o.date === slotDate &&
                          o.status !== 'cancelled' &&
                          o.photographerUserId === user?.id &&
                          o.slotIds.includes(slot.id)
                      );
                      const myOffList = myPhotographerProfile
                        ? fgUnavailableByPhotographer[
                            String(myPhotographerProfile.photographerId)
                          ]?.[slotDate] || []
                        : [];
                      const isUnavailable = myOffList.includes(slot.id);

                      if (myJob) {
                        return (
                          <div
                            key={slot.id}
                            className="p-4 rounded-lg border border-[#D4BEAA] bg-[#EFE6DA] flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-[#261A12] tabular-nums">
                                {slot.label}
                              </p>
                              <p className="text-xs font-semibold text-[#261A12] truncate">
                                Job Anda: {myJob.customerName}
                              </p>
                            </div>
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#261A12]">
                              <Lock className="w-3 h-3" />
                              Sudah Terjadwal
                            </span>
                          </div>
                        );
                      }

                      if (isUnavailable) {
                        return (
                          <div
                            key={slot.id}
                            className="p-4 rounded-lg border border-[#E4D7C8] bg-[#EFE6DA] flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-1.5">
                              <p className="text-sm font-semibold text-[#6E5A4C] tabular-nums">
                                {slot.label}
                              </p>
                              <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                                Tidak Bisa Ambil Job
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleToggleMyUnavailable(slotDate, slot.id)}
                              className="self-start px-3 py-1 rounded bg-[#4A3222] hover:bg-[#362317] text-xs font-semibold text-[#FFFFFF]"
                            >
                              Tersedia Kembali
                            </button>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={slot.id}
                          className="p-4 rounded-lg border border-[#E4D7C8] bg-[#FFFFFF] flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <p className="text-sm font-bold text-[#261A12] tabular-nums">
                              {slot.label}
                            </p>
                            <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Siap Ambil Job
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleMyUnavailable(slotDate, slot.id)}
                            className="self-start px-3 py-1 rounded border border-[#E4D7C8] bg-[#FAF6F0] hover:bg-[#EFE6DA] text-xs font-medium text-[#6E5A4C]"
                          >
                            Tandai Tidak Bisa
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              TAMPILAN 3: LAPORAN PEMASUKAN STUDIO
          ========================================================= */}
          {activeMenu === 'laporan' && isAdminOnly && (
            <div className="space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1">
                  <h1 className="font-serif text-3xl font-bold text-[#261A12]">
                    Catatan Uang Masuk &amp; Laporan
                  </h1>
                  <p className="text-sm text-[#6E5A4C]">
                    Rekap pembayaran lunas dari QRIS dan transfer bank pelanggan.
                  </p>
                </div>

                {/* Filter Periode & Tombol Unduh Laporan */}
                <div className="flex flex-wrap items-center gap-2.5 no-print">
                  <button
                    type="button"
                    onClick={() => setReportPeriod('bulan-ini')}
                    className={`px-3.5 py-2 rounded-lg border text-xs font-semibold ${
                      reportPeriod === 'bulan-ini'
                        ? 'bg-[#4A3222] border-[#4A3222] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] border-[#E4D7C8] text-[#261A12]'
                    }`}
                  >
                    Bulan Ini
                  </button>

                  <div
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs ${
                      reportPeriod === 'tanggal'
                        ? 'border-[#4A3222] bg-[#FFFFFF]'
                        : 'border-[#E4D7C8] bg-[#FFFFFF]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setReportPeriod('tanggal')}
                      className="font-semibold text-[#261A12]"
                    >
                      Pilih Tanggal:
                    </button>
                    <input
                      type="date"
                      value={reportDateFilter}
                      onChange={(e) => {
                        setReportDateFilter(e.target.value);
                        setReportPeriod('tanggal');
                      }}
                      className="text-xs text-[#6E5A4C] focus:outline-none bg-transparent"
                    />
                  </div>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowExportMenu((prev) => !prev)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E4D7C8] bg-[#FFFFFF] hover:bg-[#FAF6F0] text-xs font-semibold text-[#261A12]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Unduh Laporan (Excel / PDF)
                    </button>

                    {showExportMenu && (
                      <div className="absolute right-0 mt-1.5 w-48 bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg py-1 z-20">
                        <button
                          type="button"
                          onClick={handleDownloadExcel}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-[#261A12] hover:bg-[#FAF6F0] flex items-center gap-2"
                        >
                          <Download className="w-3.5 h-3.5 text-[#261A12]" />
                          Unduh Excel (.xls)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowExportMenu(false);
                            window.print();
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-[#261A12] hover:bg-[#FAF6F0] flex items-center gap-2"
                        >
                          <Printer className="w-3.5 h-3.5 text-[#6E5A4C]" />
                          Cetak / Simpan PDF
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 3 Kartu Angka Keuangan */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-1.5">
                  <p className="text-xs font-medium text-[#6E5A4C]">
                    Total Uang Masuk (Lunas)
                  </p>
                  <p className="font-serif text-3xl font-bold text-[#261A12] tabular-nums">
                    Rp {totalRevenue.toLocaleString('id-ID')}
                  </p>
                </div>

                <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-1.5">
                  <p className="text-xs font-medium text-[#6E5A4C]">
                    Total Sesi Terbayar
                  </p>
                  <p className="font-serif text-3xl font-bold text-[#261A12] tabular-nums">
                    {paidOrders.length} Sesi ({totalPaidHours} Jam)
                  </p>
                </div>

                <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-1.5">
                  <p className="text-xs font-medium text-[#6E5A4C]">
                    Pesanan Belum Dibayar
                  </p>
                  <p className="font-serif text-3xl font-bold text-[#E4D7C8] tabular-nums">
                    {unpaidOrders.length} Pesanan
                  </p>
                </div>
              </div>

              {/* Tabel Catatan Pembayaran Masuk */}
              <Card className="bg-[#FFFFFF] border-[#E4D7C8] rounded-xl shadow-none py-0 overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E4D7C8]">
                  <h2 className="text-base font-bold text-[#261A12]">
                    Catatan Pembayaran Masuk
                  </h2>
                </div>

                <CardContent className="p-0">
                  <Table>
                    <TableHeader className="bg-[#FAF6F0]">
                      <TableRow className="border-[#E4D7C8] hover:bg-transparent">
                        <TableHead className="py-3.5 px-5 text-xs font-semibold text-[#6E5A4C]">Kode Pesanan</TableHead>
                        <TableHead className="py-3.5 px-5 text-xs font-semibold text-[#6E5A4C]">Nama Pelanggan</TableHead>
                        <TableHead className="py-3.5 px-5 text-xs font-semibold text-[#6E5A4C]">Paket &amp; Durasi</TableHead>
                        <TableHead className="py-3.5 px-5 text-xs font-semibold text-[#6E5A4C]">Tanggal Bayar</TableHead>
                        <TableHead className="py-3.5 px-5 text-xs font-semibold text-[#6E5A4C]">Metode</TableHead>
                        <TableHead className="py-3.5 px-5 text-xs font-semibold text-[#6E5A4C] text-right">
                          Jumlah Masuk
                        </TableHead>
                        <TableHead className="py-3.5 px-5 text-xs font-semibold text-[#6E5A4C] text-right">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paidOrders.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={7}
                            className="py-8 text-center text-sm text-[#6E5A4C]"
                          >
                            Belum ada transaksi lunas pada periode yang dipilih.
                          </TableCell>
                        </TableRow>
                      ) : (
                        paidOrders.map((order) => (
                          <TableRow key={order.id} className="border-[#E4D7C8] hover:bg-[#FAF6F0]">
                            <TableCell className="py-4 px-5 font-semibold text-[#261A12] tabular-nums whitespace-nowrap">
                              {order.id}
                            </TableCell>
                            <TableCell className="py-4 px-5 text-[#261A12]">
                              {order.customerName}
                            </TableCell>
                            <TableCell className="py-4 px-5 text-[#6E5A4C]">
                              {order.packageName} ({order.totalHours} Jam)
                            </TableCell>
                            <TableCell className="py-4 px-5 text-[#6E5A4C] whitespace-nowrap">
                              {order.paidAt || formatIndonesianDate(order.date)}
                            </TableCell>
                            <TableCell className="py-4 px-5 text-[#261A12]">
                              {order.paymentMethod || 'QRIS'}
                            </TableCell>
                            <TableCell className="py-4 px-5 text-right font-semibold text-[#261A12] tabular-nums whitespace-nowrap">
                              Rp {order.totalPrice.toLocaleString('id-ID')}
                            </TableCell>
                            <TableCell className="py-4 px-5 text-right">
                              <Badge variant="outline" className="text-xs font-semibold px-2.5 py-0.5 rounded bg-[#EFE6DA] text-[#261A12] border-[#D4BEAA]">
                                Lunas
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {/* =========================================================
              TAMPILAN 4: PAKET & FOTO TAMPILAN
          ========================================================= */}
          {activeMenu === 'paket' && (
            <div className="space-y-8">
              <section className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <h1 className="font-serif text-3xl font-bold text-[#261A12]">
                      Paket &amp; Foto Tampilan
                    </h1>
                    <p className="text-sm text-[#6E5A4C]">
                      Atur foto tampilan beranda dan tarif per jam paket foto studio.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetAllPhotos}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E4D7C8] bg-[#FFFFFF] hover:bg-[#FAF6F0] text-xs font-semibold text-[#261A12] shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {photoSavedKey === 'reset'
                      ? 'Foto Dikembalikan ✓'
                      : 'Kembalikan Foto Awal'}
                  </button>
                </div>

                {photoError && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
                    {photoError}
                  </div>
                )}

                {/* 2 Kartu Paket Terpadu (Foto + Tarif) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {packages.map((pkg) => {
                    const currentPrice =
                      priceDrafts[pkg.id] !== undefined
                        ? priceDrafts[pkg.id]
                        : pkg.pricePerHour;
                    const previewSrc = packageImageDrafts[pkg.id] ?? pkg.image;

                    return (
                      <div
                        key={pkg.id}
                        className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-4 flex flex-col justify-between"
                      >
                        <div className="space-y-4">
                          <div className="overflow-hidden rounded-lg border border-[#E4D7C8] bg-[#EFE6DA]">
                            <img
                              src={previewSrc}
                              alt={pkg.name}
                              onError={(e) => {
                                const fallback =
                                  pkg.id === 'sidang'
                                    ? '/images/paket-sidang.jpg'
                                    : '/images/paket-wisuda.jpg';
                                if (!e.currentTarget.src.endsWith(fallback)) {
                                  e.currentTarget.src = fallback;
                                }
                              }}
                              className="w-full aspect-[16/10] object-cover"
                            />
                          </div>

                          <div className="space-y-1">
                            <h2 className="font-serif text-xl font-bold text-[#261A12]">
                              {pkg.name.split(' (')[0]}
                            </h2>
                            <p className="text-xs text-[#6E5A4C] leading-relaxed">
                              {pkg.shortDesc}
                            </p>
                          </div>

                          {/* Ubah Foto Paket */}
                          <div className="space-y-2 pt-2 border-t border-[#E4D7C8]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#261A12]">
                                Foto Kartu Paket
                              </span>
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setGalleryTarget({ type: 'package', id: pkg.id })}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4BEAA] bg-[#EFE6DA] hover:bg-[#E4D7C8] text-xs font-semibold text-[#261A12]"
                                >
                                  <Images className="w-3.5 h-3.5 text-[#261A12]" />
                                  <span>Pilih dari Galeri</span>
                                </button>
                                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] hover:bg-[#EFE6DA] text-xs font-semibold text-[#261A12] cursor-pointer">
                                  <Upload className="w-3.5 h-3.5 text-[#261A12]" />
                                  <span>Pilih File Foto</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handlePackageFileSelect(pkg.id, e)}
                                    className="sr-only"
                                  />
                                </label>
                              </div>
                            </div>
                            <input
                              id={`pkg-img-${pkg.id}`}
                              type="text"
                              aria-label={`Link foto ${pkg.name}`}
                              value={previewSrc}
                              onChange={(e) =>
                                setPackageImageDrafts((prev) => ({
                                  ...prev,
                                  [pkg.id]: e.target.value,
                                }))
                              }
                              placeholder="https://... atau /images/..."
                              className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2 text-xs sm:text-sm text-[#261A12]"
                            />
                          </div>

                          {/* Ubah Harga Paket */}
                          <div className="space-y-1.5">
                            <label
                              htmlFor={`price-${pkg.id}`}
                              className="block text-xs font-semibold text-[#261A12]"
                            >
                              Harga per Jam (Rupiah)
                            </label>
                            <div className="relative">
                              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#6E5A4C]">
                                Rp
                              </span>
                              <input
                                id={`price-${pkg.id}`}
                                type="number"
                                min={0}
                                step={10000}
                                value={currentPrice}
                                onChange={(e) =>
                                  setPriceDrafts((prev) => ({
                                    ...prev,
                                    [pkg.id]: e.target.value,
                                  }))
                                }
                                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none text-sm font-bold text-[#261A12] tabular-nums"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3 pt-2">
                          <button
                            type="button"
                            onClick={() => handleSavePackageUnified(pkg)}
                            className="w-full py-2.5 px-4 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-xs font-semibold transition-colors"
                          >
                            {photoSavedKey === pkg.id
                              ? 'Foto & Harga Paket Tersimpan ✓'
                              : `Simpan Foto & Harga ${pkg.name.split(' (')[0]}`}
                          </button>

                          <p className="text-xs text-[#6E5A4C] pt-2 border-t border-[#E4D7C8]">
                            Harga pesanan lama pelanggan tidak akan ikut berubah.
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Foto Utama Beranda (Hero) */}
                <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-5">
                  <div className="space-y-1 border-b border-[#E4D7C8] pb-3.5">
                    <h2 className="font-serif text-xl font-bold text-[#261A12]">
                      Foto Utama Beranda (Hero)
                    </h2>
                    <p className="text-xs text-[#6E5A4C]">
                      Foto utama yang langsung dilihat pengunjung saat pertama kali membuka halaman Paket Foto.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    <div className="md:col-span-3">
                      <div className="overflow-hidden rounded-lg border border-[#E4D7C8] bg-[#EFE6DA]">
                        <img
                          src={
                            heroImageDraft ??
                            sitePhotos?.heroImage ??
                            '/images/hero-graduation.jpg'
                          }
                          alt="Pratinjau foto utama beranda"
                          onError={(e) => {
                            if (!e.currentTarget.src.endsWith('/images/hero-graduation.jpg')) {
                              e.currentTarget.src = '/images/hero-graduation.jpg';
                            }
                          }}
                          className="w-full aspect-[3/4] object-cover"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-9 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#261A12]">
                          Unggah Foto dari Perangkat, Galeri Website, atau Tempel Link URL
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setGalleryTarget({ type: 'hero' })}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D4BEAA] bg-[#EFE6DA] hover:bg-[#E4D7C8] text-xs font-semibold text-[#261A12]"
                          >
                            <Images className="w-3.5 h-3.5 text-[#261A12]" />
                            <span>Pilih dari Galeri</span>
                          </button>
                          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] hover:bg-[#EFE6DA] text-xs font-semibold text-[#261A12] cursor-pointer">
                            <Upload className="w-3.5 h-3.5 text-[#261A12]" />
                            <span>Pilih File Foto (JPG / PNG)</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleHeroFileSelect}
                              className="sr-only"
                            />
                          </label>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="hero-image-url"
                          className="block text-xs font-semibold text-[#261A12]"
                        >
                          Link Foto Beranda
                        </label>
                        <input
                          id="hero-image-url"
                          type="text"
                          value={
                            heroImageDraft ??
                            sitePhotos?.heroImage ??
                            '/images/hero-graduation.jpg'
                          }
                          onChange={(e) => setHeroImageDraft(e.target.value)}
                          placeholder="https://... atau /images/hero-graduation.jpg"
                          className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2.5 text-sm text-[#261A12]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="hero-caption-input"
                          className="block text-xs font-semibold text-[#261A12]"
                        >
                          Keterangan Singkat di Bawah Foto
                        </label>
                        <input
                          id="hero-caption-input"
                          type="text"
                          value={
                            heroCaptionDraft ??
                            sitePhotos?.heroCaption ??
                            'Etherna Story Studio • Senopati & Area Kampus'
                          }
                          onChange={(e) => setHeroCaptionDraft(e.target.value)}
                          placeholder="Contoh: Etherna Story Studio • Senopati & Area Kampus"
                          className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2.5 text-sm text-[#261A12]"
                        />
                      </div>

                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={handleSaveHeroPhoto}
                          className="px-5 py-2.5 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-xs font-semibold transition-colors"
                        >
                          {photoSavedKey === 'hero'
                            ? 'Foto Beranda Tersimpan ✓'
                            : 'Simpan Foto Beranda'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* =========================================================
              TAMPILAN 4C: INFORMASI WEBSITE & KONTAK (KHUSUS ADMIN)
          ========================================================= */}
          {activeMenu === 'informasi' && isAdminOnly && (
            <div className="space-y-8">
              <div className="space-y-1 border-b border-[#E4D7C8] pb-5">
                <h1 className="font-serif text-3xl font-bold text-[#261A12]">
                  Informasi Website &amp; Kontak
                </h1>
                <p className="text-sm text-[#6E5A4C]">
                  Kelola nama brand, deskripsi singkat, area layanan, jam operasional, dan link WhatsApp yang tampil di bagian footer website.
                </p>
              </div>

              {photoError && (
                <div className="p-3.5 rounded-lg bg-[#FDF2F0] border border-[#E5B8B2] text-xs font-medium text-[#A63A2B]">
                  {photoError}
                </div>
              )}

              <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-5">

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="ft-brand-title" className="block text-xs font-semibold text-[#261A12]">
                        Nama Brand / Judul
                      </label>
                      <input
                        id="ft-brand-title"
                        type="text"
                        value={footerDraft.brandTitle ?? sitePhotos?.brandTitle ?? ''}
                        onChange={(e) =>
                          setFooterDraft((p) => ({ ...p, brandTitle: e.target.value }))
                        }
                        className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2 text-sm text-[#261A12]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ft-address" className="block text-xs font-semibold text-[#261A12]">
                        Area Layanan / Alamat
                      </label>
                      <input
                        id="ft-address"
                        type="text"
                        value={footerDraft.address ?? sitePhotos?.address ?? ''}
                        onChange={(e) =>
                          setFooterDraft((p) => ({ ...p, address: e.target.value }))
                        }
                        className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2 text-sm text-[#261A12]"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1.5">
                      <label htmlFor="ft-brand-desc" className="block text-xs font-semibold text-[#261A12]">
                        Deskripsi Singkat
                      </label>
                      <textarea
                        id="ft-brand-desc"
                        rows={2}
                        value={footerDraft.brandDescription ?? sitePhotos?.brandDescription ?? ''}
                        onChange={(e) =>
                          setFooterDraft((p) => ({ ...p, brandDescription: e.target.value }))
                        }
                        className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2 text-sm text-[#261A12]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ft-sched-title" className="block text-xs font-semibold text-[#261A12]">
                        Judul Jam Operasional
                      </label>
                      <input
                        id="ft-sched-title"
                        type="text"
                        value={footerDraft.scheduleTitle ?? sitePhotos?.scheduleTitle ?? ''}
                        onChange={(e) =>
                          setFooterDraft((p) => ({ ...p, scheduleTitle: e.target.value }))
                        }
                        className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2 text-sm text-[#261A12]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ft-sched-hours" className="block text-xs font-semibold text-[#261A12]">
                        Jam Operasional
                      </label>
                      <input
                        id="ft-sched-hours"
                        type="text"
                        value={footerDraft.scheduleHours ?? sitePhotos?.scheduleHours ?? ''}
                        onChange={(e) =>
                          setFooterDraft((p) => ({ ...p, scheduleHours: e.target.value }))
                        }
                        className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2 text-sm text-[#261A12]"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1.5">
                      <label htmlFor="ft-sched-note" className="block text-xs font-semibold text-[#261A12]">
                        Keterangan Jam Operasional
                      </label>
                      <input
                        id="ft-sched-note"
                        type="text"
                        value={footerDraft.scheduleNote ?? sitePhotos?.scheduleNote ?? ''}
                        onChange={(e) =>
                          setFooterDraft((p) => ({ ...p, scheduleNote: e.target.value }))
                        }
                        className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2 text-sm text-[#261A12]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ft-wa" className="block text-xs font-semibold text-[#261A12]">
                        Link WhatsApp (contoh: https://wa.me/62812...)
                      </label>
                      <input
                        id="ft-wa"
                        type="text"
                        value={footerDraft.whatsappUrl ?? sitePhotos?.whatsappUrl ?? ''}
                        onChange={(e) =>
                          setFooterDraft((p) => ({ ...p, whatsappUrl: e.target.value }))
                        }
                        placeholder="https://wa.me/6281234567890"
                        className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2 text-sm text-[#261A12]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ft-ig" className="block text-xs font-semibold text-[#261A12]">
                        Link Instagram (contoh: https://instagram.com/ethernastory)
                      </label>
                      <input
                        id="ft-ig"
                        type="text"
                        value={footerDraft.instagramUrl ?? sitePhotos?.instagramUrl ?? ''}
                        onChange={(e) =>
                          setFooterDraft((p) => ({ ...p, instagramUrl: e.target.value }))
                        }
                        placeholder="https://instagram.com/ethernastory"
                        className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2 text-sm text-[#261A12]"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1.5">
                      <label htmlFor="ft-note" className="block text-xs font-semibold text-[#261A12]">
                        Teks Catatan Bawah Kanan Footer
                      </label>
                      <input
                        id="ft-note"
                        type="text"
                        value={footerDraft.footerNote ?? sitePhotos?.footerNote ?? ''}
                        onChange={(e) =>
                          setFooterDraft((p) => ({ ...p, footerNote: e.target.value }))
                        }
                        className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2 text-sm text-[#261A12]"
                      />
                    </div>
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={handleSaveFooterInfo}
                      className="px-5 py-2.5 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-xs font-semibold transition-colors"
                    >
                      {photoSavedKey === 'footer'
                        ? 'Informasi Footer Tersimpan ✓'
                        : 'Simpan Informasi Website'}
                    </button>
                  </div>
                </div>
            </div>
          )}

          {/* =========================================================
              TAMPILAN 4B: PORTOFOLIO FOTO (ADMIN & FOTOGRAFER)
          ========================================================= */}
          {activeMenu === 'portofolio' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4D7C8] pb-5">
                <div className="space-y-1">
                  <h1 className="font-serif text-3xl font-bold text-[#261A12]">
                    Portofolio Foto Studio
                  </h1>
                  <p className="text-sm text-[#6E5A4C]">
                    Tambahkan atau kelola contoh hasil foto Etherna Story yang ditampilkan di halaman depan.
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#261A12] bg-[#EFE6DA] border border-[#D4BEAA] px-3 py-1.5 rounded-lg shrink-0">
                  {portfolio.length} foto portofolio
                </span>
              </div>

              {pfError && (
                <div className="p-3.5 rounded-lg bg-[#FDF2F0] border border-[#E5B8B2] text-xs font-medium text-[#A63A2B]">
                  {pfError}
                </div>
              )}
              {pfNotice && (
                <div className="p-3.5 rounded-lg bg-[#EEF4EB] border border-[#C6D8BE] text-xs font-medium text-[#2F5233]">
                  {pfNotice}
                </div>
              )}

              {/* Form Input Portofolio Baru */}
              <form
                onSubmit={handleAddPortfolio}
                className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-5"
              >
                <div className="space-y-1 border-b border-[#E4D7C8] pb-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-[#261A12]">
                      {editingPfId ? 'Edit Foto Portofolio' : 'Tambah Foto Portofolio Baru'}
                    </h2>
                    <p className="text-xs text-[#6E5A4C]">
                      {editingPfId
                        ? 'Perbarui foto, judul, kategori, atau keterangan pada portofolio terpilih.'
                        : 'Admin maupun Fotografer dapat mengunggah hasil pemotretan terbaik untuk ditampilkan ke calon pelanggan.'}
                    </p>
                  </div>
                  {editingPfId && (
                    <button
                      type="button"
                      onClick={resetPortfolioForm}
                      className="self-start px-3 py-1.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] hover:bg-[#EFE6DA] text-xs font-semibold text-[#261A12]"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-4 space-y-2.5">
                    <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#EFE6DA] border border-[#E4D7C8] flex items-center justify-center">
                      {pfImage ? (
                        <img
                          src={pfImage}
                          alt="Pratinjau portofolio"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center p-4 space-y-1.5 text-[#6E5A4C]">
                          <Images className="w-7 h-7 mx-auto opacity-60" />
                          <p className="text-xs">Belum ada foto dipilih</p>
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="w-full cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#EFE6DA] hover:bg-[#E4D7C8] border border-[#D4BEAA] text-xs font-semibold text-[#261A12] transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        Upload dari Galeri HP / Perangkat
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePortfolioFileSelect}
                          className="sr-only"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setGalleryTarget({ type: 'portfolio' })}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#FFFFFF] hover:bg-[#FAF6F0] border border-[#E4D7C8] text-xs font-semibold text-[#261A12] transition-colors"
                      >
                        <Images className="w-3.5 h-3.5" />
                        Pilih dari Galeri Foto yang Sudah Ada
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-8 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="pf-title"
                          className="block text-xs font-semibold text-[#261A12]"
                        >
                          Judul Foto
                        </label>
                        <input
                          id="pf-title"
                          type="text"
                          value={pfTitle}
                          onChange={(e) => setPfTitle(e.target.value)}
                          placeholder="Contoh: Potret Wisuda UI Depok"
                          className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2.5 text-sm text-[#261A12]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="pf-category"
                          className="block text-xs font-semibold text-[#261A12]"
                        >
                          Kategori
                        </label>
                        <select
                          id="pf-category"
                          value={pfCategory}
                          onChange={(e) => setPfCategory(e.target.value)}
                          className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2.5 text-sm text-[#261A12]"
                        >
                          <option value="Wisuda">Wisuda</option>
                          <option value="Sidang Skripsi">Sidang Skripsi</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="pf-image-url"
                        className="block text-xs font-semibold text-[#261A12]"
                      >
                        Atau Link URL Gambar (opsional jika tidak upload file)
                      </label>
                      <input
                        id="pf-image-url"
                        type="text"
                        value={pfImage}
                        onChange={(e) => setPfImage(e.target.value)}
                        placeholder="https://... atau /images/..."
                        className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2 text-xs sm:text-sm text-[#261A12]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="pf-caption"
                        className="block text-xs font-semibold text-[#261A12]"
                      >
                        Keterangan Singkat (Opsional)
                      </label>
                      <input
                        id="pf-caption"
                        type="text"
                        value={pfCaption}
                        onChange={(e) => setPfCaption(e.target.value)}
                        placeholder="Contoh: Sesi golden hour bersama keluarga di taman kampus."
                        className="w-full rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2.5 text-sm text-[#261A12]"
                      />
                    </div>

                    <div className="pt-1 flex flex-wrap items-center gap-2.5">
                      <button
                        type="submit"
                        disabled={pfSubmitting}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#4A3222] hover:bg-[#362317] disabled:opacity-60 text-[#FFFFFF] text-xs font-semibold transition-colors"
                      >
                        {editingPfId ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                        {pfSubmitting
                          ? 'Menyimpan...'
                          : editingPfId
                            ? 'Simpan Perubahan'
                            : 'Tambahkan ke Portofolio'}
                      </button>
                      {editingPfId && (
                        <button
                          type="button"
                          onClick={resetPortfolioForm}
                          className="px-4 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] hover:bg-[#EFE6DA] text-xs font-semibold text-[#261A12]"
                        >
                          Batal
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </form>

              {/* Daftar Foto Portofolio Saat Ini */}
              <div className="space-y-4">
                <h2 className="font-serif text-xl font-bold text-[#261A12]">
                  Daftar Foto yang Ditampilkan
                </h2>
                {portfolio.length === 0 ? (
                  <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-8 text-center text-sm text-[#6E5A4C]">
                    Belum ada foto portofolio. Silakan tambahkan foto pertama di form atas.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {portfolio.map((item) => (
                      <div
                        key={item.id}
                        className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          <div className="aspect-[4/3] bg-[#EFE6DA] overflow-hidden relative">
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded bg-[#FFFFFF]/95 text-[#261A12] border border-[#E4D7C8]">
                              {item.category || 'Wisuda'}
                            </span>
                          </div>
                          <div className="p-4 space-y-1.5">
                            <h3 className="font-serif text-base font-bold text-[#261A12]">
                              {item.title}
                            </h3>
                            {item.caption && (
                              <p className="text-xs text-[#6E5A4C] leading-relaxed">
                                {item.caption}
                              </p>
                            )}
                            {item.createdBy && (
                              <p className="text-[11px] text-[#9A8577]">
                                Diunggah oleh: {item.createdBy}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="px-4 pb-4 pt-2 border-t border-[#E4D7C8] flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleStartEditPortfolio(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4BEAA] bg-[#FAF6F0] text-xs font-semibold text-[#261A12] hover:bg-[#EFE6DA] transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePortfolio(item.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5B8B2] text-xs font-semibold text-[#A63A2B] hover:bg-[#FDF2F0] transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Hapus Foto
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =========================================================
              TAMPILAN 5: KELOLA AKUN PENGGUNA & TIM
          ========================================================= */}
          {activeMenu === 'akun' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4D7C8] pb-5">
                <div className="space-y-1">
                  <h1 className="font-serif text-3xl font-bold text-[#261A12]">
                    Kelola Akun Pengguna &amp; Tim
                  </h1>
                  <p className="text-sm text-[#6E5A4C]">
                    Atur peran akun pelanggan dan staf studio, atau hapus akun yang sudah tidak digunakan.
                  </p>
                </div>
                <p className="text-xs font-semibold text-[#261A12] bg-[#EFE6DA] border border-[#D4BEAA] px-3 py-1.5 rounded-lg shrink-0">
                  Total {teamUsers.length} akun terdaftar
                </p>
              </div>

              {/* Filter Peran & Pencarian */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {['Semua', 'Pelanggan', 'Admin', 'Fotografer'].map((roleLabel) => {
                    const isActive = accountRoleFilter === roleLabel;
                    return (
                      <button
                        key={roleLabel}
                        type="button"
                        onClick={() => setAccountRoleFilter(roleLabel)}
                        className={`px-3.5 py-2 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors ${
                          isActive
                            ? 'bg-[#4A3222] border-[#4A3222] text-[#FFFFFF]'
                            : 'bg-[#FFFFFF] border-[#E4D7C8] text-[#6E5A4C] hover:text-[#261A12]'
                        }`}
                      >
                        {roleLabel}
                      </button>
                    );
                  })}
                </div>

                <input
                  type="search"
                  value={accountSearch}
                  onChange={(e) => setAccountSearch(e.target.value)}
                  placeholder="Cari nama atau email..."
                  className="w-full sm:w-64 rounded-lg border border-[#E4D7C8] bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none px-3.5 py-2 text-xs sm:text-sm text-[#261A12]"
                />
              </div>

              {userActionNotice.text && (
                <div
                  role={userActionNotice.type === 'error' ? 'alert' : 'status'}
                  className={`rounded-lg border px-4 py-3 text-xs font-medium ${
                    userActionNotice.type === 'error'
                      ? 'border-rose-200 bg-rose-50 text-rose-800'
                      : 'border-[#D4BEAA] bg-[#EFE6DA] text-[#261A12]'
                  }`}
                >
                  {userActionNotice.text}
                </div>
              )}

              <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#FAF6F0] border-b border-[#E4D7C8] text-xs text-[#6E5A4C]">
                      <tr>
                        <th className="py-3.5 px-5 font-semibold">Nama</th>
                        <th className="py-3.5 px-5 font-semibold">Email</th>
                        <th className="py-3.5 px-5 font-semibold">No. WhatsApp</th>
                        <th className="py-3.5 px-5 font-semibold">Peran Saat Ini</th>
                        <th className="py-3.5 px-5 font-semibold text-right">
                          Ubah Peran
                        </th>
                        <th className="py-3.5 px-5 font-semibold text-right">
                          Hapus Akun
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4D7C8]">
                      {(() => {
                        const q = accountSearch.trim().toLowerCase();
                        const filteredAccounts = teamUsers.filter((account) => {
                          const normalizedRole =
                            account.role === 'Customer'
                              ? 'Pelanggan'
                              : account.role || 'Pelanggan';
                          const matchesRole =
                            accountRoleFilter === 'Semua' ||
                            normalizedRole === accountRoleFilter;
                          const matchesSearch =
                            !q ||
                            account.name.toLowerCase().includes(q) ||
                            account.email.toLowerCase().includes(q);
                          return matchesRole && matchesSearch;
                        });

                        if (filteredAccounts.length === 0) {
                          return (
                            <tr>
                              <td
                                colSpan={6}
                                className="py-8 text-center text-sm text-[#6E5A4C]"
                              >
                                Tidak ada akun yang cocok dengan filter atau pencarian.
                              </td>
                            </tr>
                          );
                        }

                        return filteredAccounts.map((account) => {
                          const normalizedRole =
                            account.role === 'Customer'
                              ? 'Pelanggan'
                              : account.role || 'Pelanggan';
                          const isCurrentUser = account.id === user?.id;
                          const isConfirming = confirmDeleteUserId === account.id;

                          return (
                            <tr key={account.id} className="hover:bg-[#FAF6F0]">
                              <td className="py-4 px-5 font-semibold text-[#261A12]">
                                {account.name}
                              </td>
                              <td className="py-4 px-5 text-[#6E5A4C]">
                                {account.email}
                              </td>
                              <td className="py-4 px-5 text-[#6E5A4C] tabular-nums">
                                {account.phone || '-'}
                              </td>
                              <td className="py-4 px-5">
                                <span
                                  className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded ${
                                    normalizedRole === 'Admin'
                                      ? 'bg-[#4A3222]/10 text-[#261A12]'
                                      : normalizedRole === 'Fotografer'
                                        ? 'bg-[#E4D7C8]/15 text-[#261A12]'
                                        : 'bg-[#EFE6DA] text-[#6E5A4C]'
                                  }`}
                                >
                                  {normalizedRole}
                                </span>
                              </td>
                              <td className="py-4 px-5 text-right">
                                <select
                                  aria-label={`Ubah peran untuk ${account.name}`}
                                  value={normalizedRole}
                                  onChange={(e) =>
                                    handleRoleChange(account.id, e.target.value)
                                  }
                                  className="rounded-lg border border-[#E4D7C8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#261A12] focus:border-[#4A3222] focus:outline-none"
                                >
                                  <option value="Pelanggan">Pelanggan</option>
                                  <option value="Admin">Admin</option>
                                  <option value="Fotografer">Fotografer</option>
                                </select>
                              </td>
                              <td className="py-4 px-5 text-right whitespace-nowrap">
                                {isCurrentUser ? (
                                  <span className="text-[11px] font-medium text-[#6E5A4C]">
                                    Akun Aktif
                                  </span>
                                ) : isConfirming ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleConfirmDeleteUser(account)}
                                      className="px-2.5 py-1 rounded bg-rose-700 hover:bg-rose-800 text-[#FFFFFF] text-xs font-semibold"
                                    >
                                      Ya, Hapus
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteUserId(null)}
                                      className="px-2.5 py-1 rounded border border-[#E4D7C8] bg-[#FFFFFF] text-xs font-medium text-[#6E5A4C]"
                                    >
                                      Batal
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setUserActionNotice({ type: '', text: '' });
                                      setConfirmDeleteUserId(account.id);
                                    }}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    Hapus
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODAL PILIH FOTO DARI GALERI YANG SUDAH ADA */}
      <Dialog
        open={Boolean(galleryTarget)}
        onOpenChange={(open) => !open && setGalleryTarget(null)}
      >
        <DialogContent className="bg-[#FFFFFF] border-[#E4D7C8] max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl font-bold text-[#261A12]">
              Pilih dari Galeri Foto yang Sudah Ada
            </DialogTitle>
          </DialogHeader>
          <p className="text-xs text-[#6E5A4C]">
            Klik salah satu foto di bawah ini untuk langsung menggunakannya tanpa perlu mengunggah ulang.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 pt-2">
            {galleryCandidates.map((item) => (
              <button
                key={item.image}
                type="button"
                onClick={() => handlePickFromGallery(item)}
                className="group text-left rounded-lg border border-[#E4D7C8] hover:border-[#4A3222] bg-[#FAF6F0] overflow-hidden transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] w-full bg-[#EFE6DA] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-2.5 space-y-0.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9E692B]">
                    {item.category}
                  </span>
                  <p className="text-xs font-semibold text-[#261A12] line-clamp-1">
                    {item.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
