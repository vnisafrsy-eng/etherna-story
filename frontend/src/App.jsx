import { useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import PilihJadwal from './pages/pelanggan/PilihJadwal';
import DashboardPelanggan from './pages/pelanggan/Dashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import Login from './pages/pelanggan/Login';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BookingProvider, useBooking } from './context/BookingContext';

function AppShell() {
  const { user } = useAuth();
  const { createBooking } = useBooking();

  // Halaman aktif: 'katalog' | 'pilih-jadwal' | 'reservasi' | 'admin' | 'login'
  const [currentPage, setCurrentPage] = useState('katalog');
  const [authInitialMode, setAuthInitialMode] = useState('login');
  const [selectedPackageId, setSelectedPackageId] = useState('wisuda');
  const [pendingPaymentOrderId, setPendingPaymentOrderId] = useState(null);
  const [pendingBookingDraft, setPendingBookingDraft] = useState(null);

  const handleOpenAuth = (mode = 'login') => {
    setAuthInitialMode(mode);
    setCurrentPage('login');
  };

  const handleSelectPackageFromLanding = (packageId) => {
    setSelectedPackageId(packageId);
    setCurrentPage('pilih-jadwal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmBooking = (draft) => {
    if (!user) {
      // Simpan pilihan jadwal lalu arahkan ke Login/Daftar agar pesanan tercatat ke akun baru
      setPendingBookingDraft(draft);
      setAuthInitialMode('register');
      setCurrentPage('login');
      return;
    }

    const created = createBooking({ ...draft, user });
    setPendingPaymentOrderId(created.id);
    setCurrentPage('reservasi');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (authenticatedUser) => {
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

    if (
      authenticatedUser?.role === 'Admin' ||
      authenticatedUser?.role === 'Fotografer' ||
      authenticatedUser?.role === 'Admin & Fotografer'
    ) {
      setCurrentPage('admin');
    } else {
      setCurrentPage('reservasi');
    }
  };

  if (currentPage === 'login') {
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

  if (currentPage === 'admin') {
    return (
      <AdminDashboard
        onBackToCustomer={() => {
          setCurrentPage('katalog');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#261A12] flex flex-col font-sans">
      <Navbar
        activeTab={currentPage}
        setActiveTab={(tab) => {
          setCurrentPage(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAuth={handleOpenAuth}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {currentPage === 'katalog' && (
          <LandingPage
            onSelectPackage={handleSelectPackageFromLanding}
            onGoToBooking={() => {
              setCurrentPage('pilih-jadwal');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {currentPage === 'pilih-jadwal' && (
          <PilihJadwal
            key={selectedPackageId}
            initialPackageId={selectedPackageId}
            onConfirmBooking={handleConfirmBooking}
          />
        )}

        {currentPage === 'reservasi' && (
          <DashboardPelanggan
            onOpenPilihJadwal={() => {
              setCurrentPage('pilih-jadwal');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            initialPaymentOrderId={pendingPaymentOrderId}
            onClearInitialPayment={() => setPendingPaymentOrderId(null)}
          />
        )}
      </main>

      <Footer
        onNavigate={(tab) => {
          setCurrentPage(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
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
