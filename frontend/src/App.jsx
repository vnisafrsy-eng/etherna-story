import { useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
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

  // Halaman aktif: 'katalog' | 'pilih-jadwal' | 'reservasi' | 'admin' | 'login'
  const [currentPage, setCurrentPage] = useState('katalog');
  const [authInitialMode, setAuthInitialMode] = useState('login');
  const [selectedPackageId, setSelectedPackageId] = useState(''); // Kosong di awal
  const [pendingPaymentOrderId, setPendingPaymentOrderId] = useState(null);
  const [pendingBookingDraft, setPendingBookingDraft] = useState(null);

  const userIsAdmin = isAdminRole(user);

  // Tentukan halaman efektif secara langsung sesuai peran user (tanpa cascading render)
  const effectivePage = (() => {
    if (user && userIsAdmin) {
      return currentPage === 'profil' ? 'profil' : 'admin';
    }
    if (!userIsAdmin && currentPage === 'admin') {
      return user ? 'reservasi' : 'katalog';
    }
    return currentPage;
  })();

  // Fungsi navigasi terpusat dengan proteksi role
  const navigateTo = (targetPage) => {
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
    setCurrentPage('login');
  };

  const handleSelectPackageFromLanding = (packageId) => {
    setSelectedPackageId(packageId);
    navigateTo('pilih-jadwal');
  };

  const handleConfirmBooking = (draft) => {
    if (!user) {
      setPendingBookingDraft(draft);
      setAuthInitialMode('register');
      setCurrentPage('login');
      return;
    }

    const created = createBooking({ ...draft, user });
    setPendingPaymentOrderId(created.id);
    navigateTo('reservasi');
  };

  const handleAuthSuccess = (authenticatedUser) => {
    // Jika yang baru login adalah Admin/Fotografer -> langsung kunci di halaman Admin
    if (isAdminRole(authenticatedUser)) {
      setPendingBookingDraft(null);
      setCurrentPage('admin');
      return;
    }

    // Jika Pelanggan yang login dan punya draf pesanan tertunda
    if (pendingBookingDraft) {
      const created = createBooking({
        ...pendingBookingDraft,
        user: authenticatedUser,
      });
      setPendingBookingDraft(null);
      setPendingPaymentOrderId(created.id);
      setCurrentPage('reservasi');
      return;
    }

    setCurrentPage('reservasi');
  };

  // 1. Tampilan Login / Register
  if (effectivePage === 'login') {
    return (
      <Login
        initialMode={authInitialMode}
        onAuthSuccess={handleAuthSuccess}
        onBack={() => {
          setPendingBookingDraft(null);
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

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {effectivePage === 'katalog' && (
          <LandingPage
            onSelectPackage={handleSelectPackageFromLanding}
            onGoToBooking={() => {
              setSelectedPackageId('');
              navigateTo('pilih-jadwal');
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
      </BookingProvider>
    </AuthProvider>
  );
} 