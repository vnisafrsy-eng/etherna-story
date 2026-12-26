import { useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SuccessPopup from './components/SuccessPopup';
import LandingPage from './pages/LandingPage';
import PricelistPage from './pages/PricelistPage';
import ContactPage from './pages/ContactPage';
import FaqPage from './pages/FaqPage';
import PortfolioPage from './pages/PortfolioPage';
import PilihJadwal from './pages/pelanggan/PilihJadwal';
import DashboardPelanggan from './pages/pelanggan/Dashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import Login from './pages/pelanggan/Login';
import Profile from './pages/pelanggan/Profile';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BookingProvider, useBooking } from './context/BookingContext';

// Helper untuk mengecek apakah user memiliki peran Admin/Fotografer
function isAdminRole(user) {
  if (!user || !user.role) return false;
  const role = String(user.role).toLowerCase();
  return (
    role === 'admin' ||
    role === 'photographer' ||
    role === 'fotografer' ||
    role === 'admin & fotografer'
  );
}

function AppShell() {
  const { user, logout } = useAuth();
  const { createBooking } = useBooking();

  // Halaman aktif: 'katalog' | 'pilih-jadwal' | 'reservasi' | 'admin' | 'login' | 'profil'
  const [currentPage, setCurrentPage] = useState('katalog');
  const [authInitialMode, setAuthInitialMode] = useState('login');
  const [authNotice, setAuthNotice] = useState('');
  const [intendedPage, setIntendedPage] = useState(null);
  const [selectedPackageId, setSelectedPackageId] = useState(''); // Kosong di awal
  const [pendingPaymentOrderId, setPendingPaymentOrderId] = useState(null);
  const [pendingBookingDraft, setPendingBookingDraft] = useState(null);

  const userIsAdmin = isAdminRole(user);

  // Tentukan halaman efektif secara langsung sesuai status login & peran user
  const effectivePage = (() => {
    if (!user) {
      if (currentPage === 'login') return 'login';
      if (currentPage === 'pricelist') return 'pricelist';
      if (currentPage === 'kontak') return 'kontak';
      if (currentPage === 'faq') return 'faq';
      if (currentPage === 'portofolio') return 'portofolio';
      return 'katalog';
    }
    if (userIsAdmin) {
      return currentPage === 'profil' ? 'profil' : 'admin';
    }
    if (currentPage === 'admin') {
      return 'reservasi';
    }
    return currentPage;
  })();

  // Fungsi navigasi terpusat dengan proteksi login & role
  const navigateTo = (targetPage) => {
    if (
      !user &&
      targetPage !== 'katalog' &&
      targetPage !== 'pricelist' &&
      targetPage !== 'kontak' &&
      targetPage !== 'faq' &&
      targetPage !== 'portofolio' &&
      targetPage !== 'login'
    ) {
      setIntendedPage(targetPage);
      setAuthInitialMode('login');
      setAuthNotice(
        targetPage === 'pilih-jadwal'
          ? 'Silakan masuk atau daftar akun terlebih dahulu untuk melakukan pemesanan jadwal foto.'
          : targetPage === 'reservasi'
            ? 'Silakan masuk atau daftar akun terlebih dahulu untuk melihat pesanan Anda.'
            : 'Silakan masuk ke akun Anda terlebih dahulu.'
      );
      setCurrentPage('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (user && userIsAdmin && targetPage !== 'admin' && targetPage !== 'profil') {
      setCurrentPage('admin');
      return;
    }

    if (targetPage === 'admin' && !userIsAdmin) {
      setCurrentPage(user ? 'reservasi' : 'login');
      return;
    }

    setCurrentPage(targetPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (mode = 'login') => {
    setAuthInitialMode(mode);
    setAuthNotice('');
    setIntendedPage(null);
    setCurrentPage('login');
  };

  const handleSelectPackageFromLanding = (packageId) => {
    setSelectedPackageId(packageId);
    navigateTo('pilih-jadwal');
  };

  const handleConfirmBooking = async (draft) => {
    if (!user) {
      setPendingBookingDraft(draft);
      setIntendedPage('reservasi');
      setAuthInitialMode('register');
      setAuthNotice(
        'Silakan masuk atau daftar akun terlebih dahulu untuk menyimpan pesanan Anda.'
      );
      setCurrentPage('login');
      return;
    }

    const created = await createBooking({ ...draft, user });
    setPendingPaymentOrderId(created.id);
    navigateTo('reservasi');
  };

  const handleAuthSuccess = async (authenticatedUser) => {
    setAuthNotice('');

    // Jika yang baru login adalah Admin/Fotografer -> langsung kunci di halaman Admin
    if (isAdminRole(authenticatedUser)) {
      setPendingBookingDraft(null);
      setIntendedPage(null);
      setCurrentPage('admin');
      return;
    }

    // Jika Pelanggan yang login dan punya draf pesanan tertunda
    if (pendingBookingDraft) {
      try {
        const created = await createBooking({
          ...pendingBookingDraft,
          user: authenticatedUser,
        });
        setPendingBookingDraft(null);
        setIntendedPage(null);
        setPendingPaymentOrderId(created.id);
        setCurrentPage('reservasi');
        return;
      } catch {
        setPendingBookingDraft(null);
        setIntendedPage(null);
        setCurrentPage('pilih-jadwal');
        return;
      }
    }

    // Arahkan kembali ke halaman tujuan awal sebelum diminta login (mis. pilih-jadwal atau reservasi)
    if (intendedPage && intendedPage !== 'admin' && intendedPage !== 'login') {
      const target = intendedPage;
      setIntendedPage(null);
      setCurrentPage(target);
      return;
    }

    setIntendedPage(null);
    setCurrentPage('reservasi');
  };

  // 1. Tampilan Login / Register
  if (effectivePage === 'login') {
    return (
      <Login
        initialMode={authInitialMode}
        notice={authNotice}
        onAuthSuccess={handleAuthSuccess}
        onBack={() => {
          setPendingBookingDraft(null);
          setIntendedPage(null);
          setAuthNotice('');
          setCurrentPage('katalog');
        }}
      />
    );
  }

  // 2. Tampilan Khusus Admin & Fotografer (Hanya render jika user memang Admin/Fotografer)
  if (user && userIsAdmin) {
    if (effectivePage === 'profil') {
      return (
        <div className="min-h-screen bg-[#FAF6F0] text-[#261A12] px-4 sm:px-6 lg:px-8 py-8 font-sans">
          <Profile
            key={user.id}
            onBack={() => setCurrentPage('admin')}
            onOpenAuth={() => handleOpenAuth('login')}
          />
        </div>
      );
    }

    return (
      <AdminDashboard
        onLogout={() => {
          if (logout) logout();
          setCurrentPage('katalog');
        }}
      />
    );
  }

  // 3. Tampilan Khusus Pelanggan & Pengunjung Umum
  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#261A12] flex flex-col font-sans">
      <Navbar
        activeTab={effectivePage}
        setActiveTab={(tab) => {
          if (tab === 'pilih-jadwal') {
            setSelectedPackageId(''); // Reset paket jika klik langsung dari menu Navbar
          }
          navigateTo(tab);
        }}
        onOpenAuth={handleOpenAuth}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 pt-6 sm:pt-8">
        {effectivePage === 'katalog' && (
          <LandingPage
            onGoToBooking={() => {
              setSelectedPackageId('');
              navigateTo('pilih-jadwal');
            }}
            onOpenPricelist={() => {
              navigateTo('pricelist');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {effectivePage === 'pricelist' && (
          <PricelistPage
            onSelectPackage={handleSelectPackageFromLanding}
            onGoToBooking={() => {
              setSelectedPackageId('');
              navigateTo('pilih-jadwal');
            }}
          />
        )}

        {effectivePage === 'kontak' && (
          <ContactPage onNavigate={navigateTo} />
        )}

        {effectivePage === 'portofolio' && (
          <PortfolioPage
            onGoToBooking={() => {
              setSelectedPackageId('');
              navigateTo('pilih-jadwal');
            }}
          />
        )}

        {effectivePage === 'faq' && (
          <FaqPage
            onGoToBooking={() => {
              setSelectedPackageId('');
              navigateTo('pilih-jadwal');
            }}
            onOpenContact={() => {
              navigateTo('kontak');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {effectivePage === 'pilih-jadwal' && (
          <PilihJadwal
            key={selectedPackageId || 'empty'}
            initialPackageId={selectedPackageId}
            onConfirmBooking={handleConfirmBooking}
          />
        )}

        {effectivePage === 'reservasi' && (
          <DashboardPelanggan
            onOpenPilihJadwal={() => {
              setSelectedPackageId('');
              navigateTo('pilih-jadwal');
            }}
            initialPaymentOrderId={pendingPaymentOrderId}
            onClearInitialPayment={() => setPendingPaymentOrderId(null)}
          />
        )}

        {effectivePage === 'profil' && (
          <Profile
            key={user?.id || 'guest'}
            onBack={() => navigateTo(user ? 'reservasi' : 'katalog')}
            onOpenAuth={() => handleOpenAuth('login')}
          />
        )}
      </main>

      <Footer
        onNavigate={(tab) => {
          navigateTo(tab);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <AppShell />
        <SuccessPopup />
      </BookingProvider>
    </AuthProvider>
  );
} 