import { useState } from 'react';
import {
  Calendar,
  Clock,
  ExternalLink,
  Printer,
  QrCode,
  Building2,
  X,
  CheckCircle2,
  Plus,
  Copy,
  Check,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  formatIndonesianDate,
  formatSlotRange,
} from '../../utils/bookingUtils';
import { sanitizeExternalHref } from '../../utils/imageUtils';
import { useBooking } from '../../context/BookingContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

function loadMidtransSnapScript(clientKey, isProduction) {
  return new Promise((resolve, reject) => {
    if (window.snap && typeof window.snap.pay === 'function') {
      resolve(window.snap);
      return;
    }

    const existing = document.getElementById('midtrans-snap-script');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.snap));
      existing.addEventListener('error', () =>
        reject(new Error('Gagal memuat skrip Midtrans Snap.'))
      );
      return;
    }

    const script = document.createElement('script');
    script.id = 'midtrans-snap-script';
    script.src = isProduction
      ? 'https://app.midtrans.com/snap/snap.js'
      : 'https://app.sandbox.midtrans.com/snap/snap.js';
    script.setAttribute('data-client-key', clientKey);
    script.async = true;
    script.onload = () => resolve(window.snap);
    script.onerror = () => reject(new Error('Gagal memuat skrip Midtrans Snap.'));
    document.body.appendChild(script);
  });
}

export default function DashboardPelanggan({
  onOpenPilihJadwal,
  initialPaymentOrderId = null,
  onClearInitialPayment = () => {},
}) {
  const { user } = useAuth();
  const {
    orders,
    midtransConfig,
    payOrder,
    createMidtransSnap,
    syncMidtransPayment,
    cancelOrder,
  } = useBooking();

  const [activeFilter, setActiveFilter] = useState('all');
  const [payingOrderId, setPayingOrderId] = useState(initialPaymentOrderId);
  const [paymentMethod, setPaymentMethod] = useState('QRIS');
  const [copiedBank, setCopiedBank] = useState('');
  const [receiptOrder, setReceiptOrder] = useState(null);
  const [actionError, setActionError] = useState('');
  const [actionBusyId, setActionBusyId] = useState('');

  // Hanya tampilkan pesanan milik akun yang sedang login (defense-in-depth)
  const visibleOrders = orders.filter((o) => {
    if (o.status === 'cancelled') return false;
    if (!user) return false;
    const matchById = o.userId && user.id && o.userId === user.id;
    const matchByEmail =
      o.customerEmail &&
      user.email &&
      o.customerEmail.toLowerCase() === user.email.toLowerCase();
    return matchById || matchByEmail;
  });

  const filteredOrders = visibleOrders.filter((order) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'unpaid') {
      return order.status === 'unpaid' || order.status === 'expired';
    }
    if (activeFilter === 'confirmed') return order.status === 'confirmed';
    if (activeFilter === 'completed') return order.status === 'completed';
    return true;
  });

  const activePayingOrder = visibleOrders.find((o) => o.id === payingOrderId);

  const closePaymentModal = () => {
    setPayingOrderId(null);
    onClearInitialPayment();
  };

  const handleConfirmPayment = async () => {
    if (!activePayingOrder) return;
    setActionError('');
    setActionBusyId(activePayingOrder.id);
    try {
      await payOrder(activePayingOrder.id, paymentMethod);
      closePaymentModal();
    } catch (err) {
      setActionError(err?.message || 'Gagal memproses pembayaran.');
    } finally {
      setActionBusyId('');
    }
  };

  const handleMidtransSnapPay = async () => {
    if (!activePayingOrder) return;
    setActionError('');
    setActionBusyId(activePayingOrder.id);
    try {
      const snapRes = await createMidtransSnap(activePayingOrder.id);
      if (!snapRes.midtransEnabled || !snapRes.snapToken) {
        setActionError('Kunci Midtrans belum dikonfigurasi di server.');
        setActionBusyId('');
        return;
      }

      const snap = await loadMidtransSnapScript(
        snapRes.clientKey,
        snapRes.isProduction
      );
      const targetOrderId = activePayingOrder.id;
      closePaymentModal();

      snap.pay(snapRes.snapToken, {
        onSuccess: async () => {
          await syncMidtransPayment(targetOrderId);
        },
        onPending: async () => {
          await syncMidtransPayment(targetOrderId);
        },
        onError: () => {
          setActionError('Pembayaran Midtrans gagal atau dibatalkan.');
        },
        onClose: async () => {
          await syncMidtransPayment(targetOrderId);
        },
      });
    } catch (err) {
      setActionError(err?.message || 'Gagal membuka pembayaran Midtrans.');
    } finally {
      setActionBusyId('');
    }
  };

  const handleCheckPaymentStatus = async (orderId) => {
    setActionError('');
    setActionBusyId(orderId);
    try {
      await syncMidtransPayment(orderId);
    } catch (err) {
      setActionError(err?.message || 'Gagal memeriksa status pembayaran.');
    } finally {
      setActionBusyId('');
    }
  };

  const handleCancelOrder = async (orderId) => {
    setActionError('');
    setActionBusyId(orderId);
    try {
      await cancelOrder(orderId);
    } catch (err) {
      setActionError(err?.message || 'Gagal membatalkan pesanan.');
    } finally {
      setActionBusyId('');
    }
  };

  const handleCopy = (label, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedBank(label);
    setTimeout(() => setCopiedBank(''), 1500);
  };

  const filterTabs = [
    { id: 'all', label: 'Semua Pesanan' },
    { id: 'unpaid', label: 'Belum Dibayar' },
    { id: 'confirmed', label: 'Jadwal Terkonfirmasi' },
    { id: 'completed', label: 'Selesai' },
  ];

  return (
    <div className="space-y-8 pb-12 pt-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E4D7C8] pb-6">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#261A12]">
            Pesanan Saya
          </h1>
          <p className="text-sm text-[#6E5A4C]">
            {user
              ? `Halo, ${user.name}. Pantau pembayaran, jadwal foto, dan unduh hasil fotomu di sini.`
              : 'Pantau status pembayaran, jadwal foto, dan unduh hasil fotomu di sini.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenPilihJadwal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-sm font-semibold transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          Pesan Jadwal Baru
        </button>
      </div>

      {/* Tab Filter Sederhana */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {filterTabs.map((tab) => {
          const isActive = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap border transition-colors ${
                isActive
                  ? 'bg-[#4A3222] border-[#4A3222] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] border-[#E4D7C8] text-[#6E5A4C] hover:text-[#261A12]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Daftar Kartu Pesanan */}
      {actionError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
        >
          {actionError}
        </div>
      )}

      {filteredOrders.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-10 text-center space-y-4">
          <p className="font-serif text-xl font-bold text-[#261A12]">
            Belum ada pesanan di kategori ini
          </p>
          <p className="text-sm text-[#6E5A4C] max-w-md mx-auto">
            Kamu bisa memilih tanggal dan jam foto langsung melalui halaman Cek Jadwal.
          </p>
          <button
            type="button"
            onClick={onOpenPilihJadwal}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-sm font-semibold"
          >
            Lihat Jadwal Kosong
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const isUnpaidOrExpired =
              order.status === 'unpaid' || order.status === 'expired';
            const isConfirmed = order.status === 'confirmed';
            const isCompleted = order.status === 'completed';

            return (
              <article
                key={order.id}
                className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 space-y-5"
              >
                {/* Top Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E4D7C8] pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-serif text-xl font-bold text-[#261A12]">
                        {order.packageName}
                      </h2>
                      <span className="text-xs text-[#6E5A4C] bg-[#FAF6F0] border border-[#E4D7C8] px-2.5 py-0.5 rounded-md tabular-nums">
                        No. Pesanan: {order.id}
                      </span>
                    </div>
                    <p className="text-xs text-[#6E5A4C]">
                      Dipesan {order.createdAt} • Atas nama{' '}
                      <strong className="text-[#261A12]">{order.customerName}</strong>
                    </p>
                  </div>

                  {/* Status Badge */}
                  <div>
                    {isUnpaidOrExpired && (
                      <Badge variant="outline" className="text-xs font-semibold px-3 py-1 rounded-md bg-amber-50 text-amber-800 border-amber-200">
                        Belum Dibayar
                      </Badge>
                    )}
                    {isConfirmed && (
                      <Badge variant="outline" className="text-xs font-semibold px-3 py-1 rounded-md bg-[#4A3222]/10 text-[#261A12] border-[#4A3222]/30">
                        Jadwal Terkonfirmasi
                      </Badge>
                    )}
                    {isCompleted && (
                      <Badge variant="outline" className="text-xs font-semibold px-3 py-1 rounded-md bg-emerald-50 text-emerald-700 border-emerald-200">
                        Selesai Difoto
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#FAF6F0] border border-[#E4D7C8] rounded-lg p-4 text-sm">
                  <div className="space-y-1">
                    <span className="text-xs text-[#6E5A4C] block">
                      Tanggal Pemotretan
                    </span>
                    <p className="font-semibold text-[#261A12] flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#261A12] shrink-0" />
                      {formatIndonesianDate(order.date)}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs text-[#6E5A4C] block">
                      Jam &amp; Durasi ({order.totalHours} Jam)
                    </span>
                    <p className="font-semibold text-[#261A12] flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-4 h-4 text-[#261A12] shrink-0" />
                      {formatSlotRange(order.slotIds)} WIB
                    </p>
                  </div>

                  <div className="space-y-1 md:text-right">
                    <span className="text-xs text-[#6E5A4C] block">
                      Total Pembayaran
                    </span>
                    <p className="font-serif text-xl font-bold text-[#261A12] tabular-nums">
                      Rp {order.totalPrice.toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>

                {order.notes && (
                  <p className="text-xs text-[#6E5A4C]">
                    Catatan untuk fotografer:{' '}
                    <span className="text-[#261A12] font-medium">{order.notes}</span>
                  </p>
                )}

                {/* State 1: Belum Dibayar / Kedaluwarsa */}
                {isUnpaidOrExpired && (
                  <div className="space-y-4">
                    <div className="bg-[#FAF6F0] border border-[#E4D7C8] rounded-lg p-4 text-sm text-[#261A12]">
                      {order.status === 'expired'
                        ? 'Waktu pembayaran habis, tapi jadwal jam kamu masih kami simpan sementara.'
                        : 'Pesanan kamu sudah tercatat. Selesaikan pembayaran agar jadwal jam fotomu langsung terkunci.'}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={actionBusyId === order.id}
                        onClick={() => handleCancelOrder(order.id)}
                        className="text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50 px-4 py-2.5 rounded-lg transition-colors text-center"
                      >
                        Batalkan Pesanan
                      </button>

                      <div className="flex flex-wrap items-center gap-2.5">
                        {midtransConfig?.enabled && (
                          <button
                            type="button"
                            disabled={actionBusyId === order.id}
                            onClick={() => handleCheckPaymentStatus(order.id)}
                            className="px-4 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FFFFFF] hover:bg-[#FAF6F0] text-xs font-semibold text-[#261A12]"
                          >
                            Cek Status Bayar
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setPayingOrderId(order.id)}
                          className="px-6 py-2.5 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-sm font-semibold transition-colors"
                        >
                          {order.status === 'expired'
                            ? 'Bayar Ulang Sekarang'
                            : 'Bayar Sekarang'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* State 2: Jadwal Terkonfirmasi */}
                {isConfirmed && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E4D7C8]">
                    <p className="text-xs sm:text-sm text-[#6E5A4C] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#261A12] shrink-0" />
                      Pembayaran lunas ({order.paymentMethod || 'QRIS'}). Datang 10 menit sebelum jam foto ya.
                    </p>
                    <button
                      type="button"
                      onClick={() => setReceiptOrder(order)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#E4D7C8] bg-[#FFFFFF] hover:bg-[#FAF6F0] text-xs font-semibold text-[#261A12] shrink-0"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Cetak Bukti Lunas
                    </button>
                  </div>
                )}

                {/* State 3: Selesai Difoto */}
                {isCompleted && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E4D7C8]">
                    {sanitizeExternalHref(order.driveLink) ? (
                      <a
                        href={sanitizeExternalHref(order.driveLink)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#9E692B] hover:bg-[#855520] text-[#FFFFFF] text-sm font-semibold transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Buka &amp; Unduh Hasil Foto (Google Drive)
                      </a>
                    ) : (
                      <span className="inline-flex items-center px-3.5 py-2 rounded-lg bg-[#FAF6F0] border border-[#E4D7C8] text-xs font-medium text-[#6E5A4C]">
                        Sesi selesai — link Google Drive sedang disiapkan oleh fotografer
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => setReceiptOrder(order)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FFFFFF] hover:bg-[#FAF6F0] text-sm font-medium text-[#261A12] transition-colors"
                    >
                      <Printer className="w-4 h-4 text-[#6E5A4C]" />
                      Cetak Bukti Lunas
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* MODAL PEMBAYARAN SEDERHANA (QRIS / TRANSFER BANK) */}
      {activePayingOrder && (
        <div className="fixed inset-0 z-50 bg-[#4A3222]/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg max-w-md w-full p-6 space-y-5 my-8">
            <div className="flex items-start justify-between gap-4 border-b border-[#E4D7C8] pb-4">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#261A12]">
                  Pembayaran Pesanan
                </h3>
                <p className="text-xs text-[#6E5A4C] mt-1">
                  {activePayingOrder.packageName} • {activePayingOrder.totalHours} Jam
                </p>
              </div>
              <button
                type="button"
                onClick={closePaymentModal}
                className="p-1.5 rounded-lg border border-[#E4D7C8] text-[#6E5A4C] hover:text-[#261A12]"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <Card className="bg-[#FAF6F0] border-[#E4D7C8] shadow-none py-0">
              <CardContent className="p-4 flex items-center justify-between">
                <span className="text-sm text-[#6E5A4C]">Total Dibayar</span>
                <span className="font-serif text-2xl font-bold text-[#261A12] tabular-nums">
                  Rp {activePayingOrder.totalPrice.toLocaleString('id-ID')}
                </span>
              </CardContent>
            </Card>

            {midtransConfig?.enabled ? (
              <div className="space-y-4">
                <div className="rounded-lg border border-[#D4BEAA] bg-[#EFE6DA] p-4 space-y-1.5 text-xs text-[#261A12]">
                  <p className="font-semibold text-[#261A12]">
                    Pembayaran Digital Midtrans ({midtransConfig.isProduction ? 'Produksi' : 'Sandbox'})
                  </p>
                  <p className="text-[#6E5A4C] leading-relaxed">
                    Anda dapat membayar melalui QRIS (GoPay, OVO, Dana, BCA Mobile) atau Virtual Account Bank langsung melalui jendela pembayaran resmi Midtrans.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E4D7C8]">
                  <button
                    type="button"
                    onClick={closePaymentModal}
                    className="px-4 py-2.5 rounded-lg border border-[#E4D7C8] text-sm font-medium text-[#6E5A4C] hover:text-[#261A12]"
                  >
                    Nanti Saja
                  </button>
                  <Button
                    type="button"
                    disabled={actionBusyId === activePayingOrder.id}
                    onClick={handleMidtransSnapPay}
                    className="px-5 py-2.5 h-10 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-sm font-semibold"
                  >
                    {actionBusyId === activePayingOrder.id
                      ? 'Membuka Midtrans...'
                      : 'Lanjut Bayar via Midtrans'}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                {/* Pilihan Metode (Simulasi Lokal saat kunci Midtrans belum diisi) */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('QRIS')}
                    className={`py-2.5 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                      paymentMethod === 'QRIS'
                        ? 'bg-[#4A3222] border-[#4A3222] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] border-[#E4D7C8] text-[#261A12]'
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    Bayar pakai QRIS
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Transfer BCA')}
                    className={`py-2.5 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                      paymentMethod !== 'QRIS'
                        ? 'bg-[#4A3222] border-[#4A3222] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] border-[#E4D7C8] text-[#261A12]'
                    }`}
                  >
                    <Building2 className="w-4 h-4" />
                    Transfer Bank
                  </button>
                </div>

                {paymentMethod === 'QRIS' ? (
                  <div className="text-center space-y-3 bg-[#FAF6F0] border border-[#E4D7C8] rounded-lg p-4">
                    <p className="text-xs text-[#6E5A4C]">
                      Scan kode QR di bawah lewat BCA Mobile, Livin&apos;, GoPay, OVO, atau Dana.
                    </p>
                    <div className="w-40 h-40 mx-auto bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg flex flex-col items-center justify-center gap-2">
                      <QrCode className="w-24 h-24 text-[#261A12]" strokeWidth={1.5} />
                      <span className="text-[10px] font-semibold text-[#6E5A4C]">
                        ETHERNA STORY QRIS
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {[
                      { bank: 'BCA Virtual Account', norek: '8077708129876543' },
                      { bank: 'BNI Virtual Account', norek: '9880108129876543' },
                      { bank: 'Mandiri Virtual Account', norek: '8890808129876543' },
                    ].map((item) => (
                      <div
                        key={item.bank}
                        className="flex items-center justify-between p-3 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0]"
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#261A12]">
                            {item.bank}
                          </p>
                          <p className="text-sm font-bold text-[#261A12] tabular-nums mt-0.5">
                            {item.norek}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(item.bank, item.norek)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#E4D7C8] bg-[#FFFFFF] text-xs font-medium text-[#261A12]"
                        >
                          {copiedBank === item.bank ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#261A12]" />
                              Tersalin
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Salin
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E4D7C8]">
                  <button
                    type="button"
                    onClick={closePaymentModal}
                    className="px-4 py-2.5 rounded-lg border border-[#E4D7C8] text-sm font-medium text-[#6E5A4C] hover:text-[#261A12]"
                  >
                    Nanti Saja
                  </button>
                  <button
                    type="button"
                    disabled={actionBusyId === activePayingOrder.id}
                    onClick={handleConfirmPayment}
                    className="px-5 py-2.5 rounded-lg bg-[#4A3222] hover:bg-[#362317] disabled:opacity-60 text-[#FFFFFF] text-sm font-semibold"
                  >
                    {actionBusyId === activePayingOrder.id
                      ? 'Memproses...'
                      : 'Saya Sudah Bayar'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* MODAL BUKTI LUNAS SEDERHANA */}
      {receiptOrder && (
        <div className="fixed inset-0 z-50 bg-[#4A3222]/50 flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg max-w-md w-full p-6 space-y-5">
            <div className="flex items-start justify-between border-b border-[#E4D7C8] pb-4">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#261A12]">
                  Bukti Pembayaran Lunas
                </h3>
                <p className="text-xs text-[#6E5A4C]">
                  Etherna Story Studio • No. {receiptOrder.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                className="p-1.5 rounded-lg border border-[#E4D7C8] text-[#6E5A4C] no-print"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#6E5A4C]">Nama Pemesan</span>
                <span className="font-semibold text-[#261A12]">
                  {receiptOrder.customerName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E5A4C]">Paket</span>
                <span className="font-semibold text-[#261A12]">
                  {receiptOrder.packageName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E5A4C]">Tanggal</span>
                <span className="font-semibold text-[#261A12]">
                  {formatIndonesianDate(receiptOrder.date)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E5A4C]">Jam Foto</span>
                <span className="font-semibold text-[#261A12] tabular-nums">
                  {formatSlotRange(receiptOrder.slotIds)} WIB
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E5A4C]">Metode Bayar</span>
                <span className="font-semibold text-[#261A12]">
                  {receiptOrder.paymentMethod || 'QRIS'}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#E4D7C8]">
                <span className="font-semibold text-[#261A12]">Status</span>
                <span className="font-bold text-[#261A12]">LUNAS</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-[#261A12]">Total Bayar</span>
                <span className="font-serif text-lg font-bold text-[#261A12] tabular-nums">
                  Rp {receiptOrder.totalPrice.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#E4D7C8] no-print">
              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                className="px-4 py-2 rounded-lg border border-[#E4D7C8] text-sm font-medium text-[#6E5A4C]"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-sm font-semibold"
              >
                <Printer className="w-4 h-4" />
                Cetak Bukti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
