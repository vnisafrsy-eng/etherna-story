import { useState } from 'react';
import {
  Calendar,
  Tag,
  ShieldCheck,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles
} from 'lucide-react';

export default function AuthPage({ onLoginSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);

  // Form states
  const [fullName, setFullName] = useState('Siti Rahayu, S.H.');
  const [email, setEmail] = useState('siti.rahayu@alumni.ui.ac.id');
  const [phone, setPhone] = useState('812-9876-5432');
  const [password, setPassword] = useState('WisudaTerbaik2025!');
  const [agreed, setAgreed] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onLoginSuccess) {
      onLoginSuccess({ name: fullName || 'Siti Rahayu', email, role: 'customer' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] flex flex-col justify-between py-8 px-4 sm:px-6 lg:px-8 selection:bg-amber-100 selection:text-amber-900">
      <div className="max-w-6xl w-full mx-auto my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* KOLOM KIRI: BRANDING & FITUR UNGGULAN */}
        <div className="lg:col-span-6 space-y-8 py-4">
          {/* Logo & FR Badges */}
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-2xl font-serif font-bold tracking-tight text-stone-900 leading-none">
                ETHERNA STORY
              </span>
              <span className="text-[10px] font-mono tracking-widest font-bold text-amber-700 uppercase mt-1">
                ATELIER PHOTOGRAPHIQUE
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold bg-stone-100 text-stone-600 px-2.5 py-1 rounded-full border border-stone-200">
                FR-01 • REGISTRASI
              </span>
              <span className="text-[10px] font-mono font-bold bg-stone-100 text-stone-600 px-2.5 py-1 rounded-full border border-stone-200">
                FR-02 • MULTI-ROLE
              </span>
            </div>
          </div>

          {/* Heading Hero */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-[11px] font-bold tracking-wider border border-amber-200 uppercase">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              ACADEMIC MILESTONE EDITION
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-extrabold text-stone-900 tracking-tight leading-[1.15]">
              Abadikan Momen Kelulusan Terbaikmu Bersama Etherna Story.
            </h1>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed max-w-lg">
              Platform pemesanan sesi foto wisuda & sidang akademik otomatis dengan kepastian slot 100% tanpa risiko <strong className="text-stone-900">double-booking</strong>.
            </p>
          </div>

          {/* 3 Fitur Unggulan Cards */}
          <div className="space-y-3.5">
            <div className="bg-white rounded-2xl border border-stone-200/90 p-4 shadow-sm flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-800 flex items-center justify-center shrink-0 mt-0.5">
                <Calendar className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-stone-900">Matriks 16 Slot Diskret Harian</h4>
                <p className="text-xs text-stone-500 leading-relaxed">
                  Operasional 08:00 – 24:00 WIB, jeda steril studio 15 menit setiap pergantian sesi toga.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200/90 p-4 shadow-sm flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
                <Tag className="w-5 h-5 text-amber-700" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-stone-900">Tarif Transparan & Flat Rp 350.000 / Jam</h4>
                <p className="text-xs text-stone-500 leading-relaxed">
                  Harga terkunci permanen, tanpa lonjakan harga musiman (zero surge pricing).
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200/90 p-4 shadow-sm flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-800 flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-stone-900">Pembayaran Digital Instan & Terverifikasi Otomatis</h4>
                <p className="text-xs text-stone-500 leading-relaxed">
                  QRIS dinamis & Virtual Account perbankan langsung terkonfirmasi otomatis via Midtrans.
                </p>
              </div>
            </div>
          </div>

          {/* Social Proof Footer */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 text-xs text-stone-500">
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Studio Ready • Slot Aktif Hari Ini
            </div>
          </div>
        </div>

        {/* KOLOM KANAN: CARD AUTENTIKASI (LOGIN & DAFTAR) */}
        <div className="lg:col-span-6 max-w-md w-full mx-auto">
          <div className="bg-white rounded-3xl border border-stone-200/90 shadow-xl p-6 sm:p-8 space-y-6">
            {/* Tab Switcher & Role Badge */}
            <div className="flex items-center justify-between">
              <div className="bg-stone-100 p-1 rounded-xl flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`text-xs font-bold px-4 py-2 rounded-lg transition ${mode === 'login'
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-500 hover:text-stone-900'
                    }`}
                >
                  Masuk
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={`text-xs font-bold px-4 py-2 rounded-lg transition ${mode === 'register'
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-500 hover:text-stone-900'
                    }`}
                >
                  Daftar Akun Baru
                </button>
              </div>

              <span className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full flex items-center gap-1">
                ✓ Role: Customer
              </span>
            </div>

            {/* Header Form */}
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
                {mode === 'login' ? 'Masuk ke Portal Wisudawan' : 'Buat Akun Wisudawan'}
              </h2>
              <p className="text-xs text-stone-500 leading-relaxed">
                {mode === 'login'
                  ? 'Akses reservasi jadwal, kelola konfirmasi pembayaran, dan unduh galeri foto Anda.'
                  : 'Daftarkan profil untuk memilih paket toga, studio suite, dan konfirmasi jadwal real-time.'}
              </p>
            </div>

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Field: Nama Lengkap (hanya untuk register) */}
              {mode === 'register' && (
                <div className="space-y-1.5">
                  <label className="font-semibold text-stone-700 block">Nama Lengkap & Gelar</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Siti Rahayu, S.H."
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-800 text-xs bg-stone-50/50"
                    />
                  </div>
                </div>
              )}

              {/* Field: Alamat Email */}
              <div className="space-y-1.5">
                <label className="font-semibold text-stone-700 block">Alamat Email Kampus / Pribadi</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="siti.rahayu@alumni.ui.ac.id"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-800 text-xs bg-stone-50/50"
                  />
                </div>
              </div>

              {/* Field: Nomor WhatsApp (hanya untuk register) */}
              {mode === 'register' && (
                <div className="space-y-1.5">
                  <label className="font-semibold text-stone-700 block">Nomor WhatsApp Aktif</label>
                  <div className="flex items-center rounded-xl border border-stone-200 bg-stone-50/50 overflow-hidden focus-within:ring-1 focus-within:ring-amber-500">
                    <span className="px-3 text-stone-500 font-semibold border-r border-stone-200 bg-stone-100/60 py-2.5 text-xs">
                      +62
                    </span>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="812-9876-5432"
                      required
                      className="w-full px-3 py-2.5 bg-transparent focus:outline-none text-stone-800 text-xs"
                    />
                  </div>
                  <p className="text-[10px] text-stone-400">
                    Pengingat jadwal studio & tautan galeri foto dikirimkan ke nomor ini.
                  </p>
                </div>
              )}

              {/* Field: Kata Sandi */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-stone-700">Kata Sandi</label>
                  {mode === 'login' && (
                    <a href="#lupa" className="text-[11px] text-amber-700 hover:text-amber-800 font-semibold">
                      Lupa Kata Sandi?
                    </a>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-800 text-xs bg-stone-50/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Indicator (Register) */}
                {mode === 'register' && (
                  <div className="space-y-1 pt-1">
                    <div className="grid grid-cols-4 gap-1.5 h-1.5">
                      <div className="bg-amber-500 rounded-full"></div>
                      <div className="bg-amber-500 rounded-full"></div>
                      <div className="bg-amber-500 rounded-full"></div>
                      <div className="bg-amber-500 rounded-full"></div>
                    </div>
                    <div className="flex justify-between text-[10px] text-stone-500 font-medium">
                      <span>Kekuatan Sandi</span>
                      <span className="text-amber-700 font-bold">Kuat (Bagus)</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Checkbox Ketentuan (Register) */}
              {mode === 'register' && (
                <div className="flex items-start gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-0.5 rounded border-stone-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                  />
                  <label htmlFor="terms" className="text-[11px] text-stone-600 leading-tight cursor-pointer">
                    Saya menyetujui <strong className="text-stone-900 underline">Syarat & Ketentuan Sesi Foto</strong> dan <strong className="text-stone-900 underline">Ketentuan Reschedule</strong> Etherna Story.
                  </label>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2 mt-2"
              >
                {mode === 'login' ? 'Masuk ke Akun Saya' : 'Daftar Akun & Mulai Reservasi'}
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Divider */}
              <div className="relative py-2 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-stone-200"></div>
                </div>
                <span className="relative bg-white px-3 text-[10px] font-bold text-stone-400 tracking-wider uppercase">
                  ATAU LANJUTKAN DENGAN
                </span>
              </div>

              {/* Google SSO Button */}
              <button
                type="button"
                onClick={handleSubmit}
                className="w-full py-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 font-semibold text-xs transition flex items-center justify-center gap-2.5 shadow-sm"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                Google Academic SSO / Gmail
              </button>

              {/* Bottom toggle */}
              <div className="text-center pt-2 text-[11px] text-stone-500">
                {mode === 'login' ? (
                  <p>
                    Belum memiliki akun?{' '}
                    <button
                      type="button"
                      onClick={() => setMode('register')}
                      className="font-bold text-stone-900 underline hover:text-amber-700"
                    >
                      Daftar Akun Baru
                    </button>
                  </p>
                ) : (
                  <p>
                    Sudah memiliki akun?{' '}
                    <button
                      type="button"
                      onClick={() => setMode('login')}
                      className="font-bold text-stone-900 underline hover:text-amber-700"
                    >
                      Masuk untuk melanjutkan draf booking Anda.
                    </button>
                  </p>
                )}
              </div>
            </form>

            {/* Card Security Footnote */}
            <div className="pt-3 border-t border-stone-100 text-center text-[10px] font-mono text-stone-400">
              🔒 ENKRIPSI 256-BIT • GARANSI SLOT TERJADWAL
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
