import { useState, useRef, useEffect } from 'react';
import { ChevronDown, LogOut, LayoutDashboard, CalendarCheck, Menu, X, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '@/components/ui/button';

function getInitials(name) {
  if (!name) return 'ES';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function Navbar({
  activeTab = 'katalog',
  setActiveTab = () => { },
  onOpenAuth = () => { },
  user: propUser = null,
  onLogout: propLogout = null,
}) {
  const auth = useAuth();
  const user = propUser ?? auth.user;
  const handleLogout = propLogout ?? auth.logout;

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const isStudioStaff = ['admin', 'fotografer', 'photographer', 'admin & fotografer'].includes(
    String(user?.role || '').toLowerCase()
  );

  const [activeSection, setActiveSection] = useState('portofolio');

  const navItems = [
    { id: 'portofolio', label: 'Beranda' },
    { id: 'paket-foto', label: 'Paket Foto' },
    { id: 'faq', label: 'Tanya Jawab' },
    { id: 'kontak', label: 'Kontak' },
  ];

  const handleSelectNav = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  const handleSelectSection = (sectionId) => {
    setActiveSection(sectionId);
    setActiveTab('katalog');
    setMobileMenuOpen(false);
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const triggerLogout = () => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    handleLogout();
    setActiveTab('katalog');
  };

  return (
    <header className="bg-[#FFFFFF] border-b border-[#E4D7C8] sticky top-0 z-40 no-print">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 h-18 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleSelectNav('katalog')}
          className="text-left focus:outline-none group"
        >
          <span className="text-xl sm:text-2xl font-brand font-bold tracking-tight text-[#261A12] block leading-none">
            Etherna Story
          </span>
        </button>

        {/* Navigation Links (Desktop - Fokus ke Landing Page Showcase) */}
        <nav className="hidden md:flex items-center space-x-8 text-sm">
          {navItems.map((item) => {
            const isActive = activeTab === 'katalog' && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSection(item.id)}
                className={`py-2 transition-colors ${isActive
                    ? 'text-[#261A12] font-bold border-b-2 border-[#4A3222]'
                    : 'text-[#6E5A4C] font-medium hover:text-[#261A12] border-b-2 border-transparent'
                  }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Section: Actions & Profile */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {!user ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenAuth('login')}
                className="hidden sm:inline-flex border-[#E4D7C8] bg-[#FFFFFF] hover:bg-[#FAF6F0] text-[#261A12]"
              >
                Masuk
              </Button>
              <Button
                type="button"
                onClick={() => handleSelectNav('pilih-jadwal')}
                className="bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] font-semibold"
              >
                Pesan Sekarang
              </Button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleSelectNav('pilih-jadwal')}
                className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-sm font-semibold transition-colors"
              >
                Pesan Sekarang
              </button>

              {/* Profile Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2.5 pl-2 pr-2.5 py-1.5 rounded-lg border border-[#E4D7C8] bg-[#FFFFFF] hover:bg-[#FAF6F0] transition-colors"
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover border border-[#E4D7C8] shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#4A3222] text-[#FFFFFF] flex items-center justify-center text-xs font-bold shrink-0">
                      {getInitials(user.name)}
                    </div>
                  )}

                  <div className="hidden sm:block text-left leading-tight">
                    <p className="text-xs font-semibold text-[#261A12] max-w-[140px] truncate">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-[#6E5A4C]">
                      {user.role || 'Pelanggan'}
                    </p>
                  </div>

                  <ChevronDown className="w-3.5 h-3.5 text-[#6E5A4C]" />
                </button>

                {dropdownOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-60 bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg py-1.5 z-50"
                  >
                    <div className="px-4 py-2.5 border-b border-[#E4D7C8]">
                      <p className="text-xs font-semibold text-[#261A12] truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-[#6E5A4C] truncate">
                        {user.email}
                      </p>
                      <span className="inline-block mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded bg-[#FAF6F0] border border-[#E4D7C8] text-[#261A12]">
                        {user.role || 'Pelanggan'}
                      </span>
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setDropdownOpen(false);
                        handleSelectNav('profil');
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#261A12] hover:bg-[#FAF6F0] flex items-center gap-2.5"
                    >
                      <User className="w-4 h-4 text-[#6E5A4C]" />
                      Edit Profil &amp; Kata Sandi
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setDropdownOpen(false);
                        handleSelectNav('reservasi');
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#261A12] hover:bg-[#FAF6F0] flex items-center gap-2.5"
                    >
                      <CalendarCheck className="w-4 h-4 text-[#6E5A4C]" />
                      Pesanan Saya
                    </button>

                    {isStudioStaff && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setDropdownOpen(false);
                          handleSelectNav('admin');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#261A12] hover:bg-[#FAF6F0] flex items-center gap-2.5"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#6E5A4C]" />
                        Workspace Studio (Admin)
                      </button>
                    )}

                    <div className="border-t border-[#E4D7C8] mt-1 pt-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={triggerLogout}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 flex items-center gap-2.5"
                      >
                        <LogOut className="w-4 h-4" />
                        Keluar (Logout)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg border border-[#E4D7C8] text-[#261A12] hover:bg-[#FAF6F0]"
            aria-label="Buka menu navigasi"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FFFFFF] border-t border-[#E4D7C8] px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === 'katalog' && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSection(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm ${isActive
                    ? 'bg-[#FAF6F0] text-[#261A12] font-bold border-l-2 border-[#4A3222]'
                    : 'text-[#6E5A4C] font-medium hover:bg-[#FAF6F0]'
                  }`}
              >
                {item.label}
              </button>
            );
          })}
          {user && (
            <button
              type="button"
              onClick={() => handleSelectNav('reservasi')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm ${activeTab === 'reservasi'
                  ? 'bg-[#FAF6F0] text-[#261A12] font-bold border-l-2 border-[#4A3222]'
                  : 'text-[#6E5A4C] font-medium hover:bg-[#FAF6F0]'
                }`}
            >
              Pesanan Saya
            </button>
          )}
          {user && (
            <button
              type="button"
              onClick={() => handleSelectNav('profil')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm ${activeTab === 'profil'
                  ? 'bg-[#FAF6F0] text-[#261A12] font-bold border-l-2 border-[#4A3222]'
                  : 'text-[#6E5A4C] font-medium hover:bg-[#FAF6F0]'
                }`}
            >
              Edit Profil &amp; Kata Sandi
            </button>
          )}
          {isStudioStaff && (
            <button
              type="button"
              onClick={() => handleSelectNav('admin')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm ${activeTab === 'admin'
                  ? 'bg-[#FAF6F0] text-[#261A12] font-bold'
                  : 'text-[#6E5A4C] font-medium hover:bg-[#FAF6F0]'
                }`}
            >
              Workspace Studio (Admin)
            </button>
          )}
          {!user && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuth('login');
              }}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-[#261A12] hover:bg-[#FAF6F0]"
            >
              Masuk / Daftar Akun
            </button>
          )}
        </div>
      )}
    </header>
  );
}
