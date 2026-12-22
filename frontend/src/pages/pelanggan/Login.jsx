import { useState } from 'react';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Phone,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Login({
  initialMode = 'login',
  notice = '',
  onAuthSuccess = () => {},
  onBack = () => {},
}) {
  const { register, login, authError, clearAuthError } = useAuth();

  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  // Form states dimulai kosong agar tidak pernah masuk ke akun statis/lama
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(true);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setLocalError('');
    clearAuthError();
  };

  const passwordScore = (() => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) || /[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    clearAuthError();

    if (mode === 'register' && !agreed) {
      setLocalError('Silakan setujui syarat dan ketentuan pemesanan terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      let authenticatedUser;
      if (mode === 'register') {
        authenticatedUser = await register({
          name: fullName,
          email,
          phone,
          password,
        });
      } else {
        authenticatedUser = await login({ email, password });
      }
      onAuthSuccess(authenticatedUser);
    } catch (err) {
      setLocalError(err?.message || 'Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen bg-[#FAF6F0] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full mx-auto space-y-6">
        {/* Back link */}
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E5A4C] hover:text-[#261A12]"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </button>
        </div>

        {/* Main Card */}
        <Card className="bg-[#FFFFFF] border-[#E4D7C8] rounded-xl shadow-none py-0">
          <CardContent className="p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <span className="font-brand text-xl font-bold text-[#261A12] block">
              Etherna Story
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#261A12]">
              {mode === 'register' ? 'Buat Akun Baru' : 'Masuk ke Akunmu'}
            </h1>
            <p className="text-sm text-[#6E5A4C]">
              {mode === 'register'
                ? 'Daftar sekali untuk menyimpan jadwal foto dan mengunduh hasil foto.'
                : 'Lihat pesanan, bayar tagihan, atau cek link hasil fotomu.'}
            </p>
          </div>

          {/* Mode Switcher */}
          <Tabs value={mode} onValueChange={switchMode} className="w-full">
            <TabsList className="grid grid-cols-2 w-full bg-[#FAF6F0] border border-[#E4D7C8] p-1 h-auto">
              <TabsTrigger
                value="login"
                className="py-2 text-xs font-semibold data-[state=active]:bg-[#FFFFFF] data-[state=active]:text-[#261A12] data-[state=active]:shadow-none"
              >
                Masuk
              </TabsTrigger>
              <TabsTrigger
                value="register"
                className="py-2 text-xs font-semibold data-[state=active]:bg-[#FFFFFF] data-[state=active]:text-[#261A12] data-[state=active]:shadow-none"
              >
                Daftar Akun Baru
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {notice && !displayError && (
            <div className="rounded-lg border border-[#D4BEAA] bg-[#EFE6DA] p-3.5 text-xs text-[#261A12] font-medium">
              {notice}
            </div>
          )}

          {displayError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{displayError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="space-y-1.5">
                <Label
                  htmlFor="auth-fullname"
                  className="text-xs font-semibold text-[#261A12]"
                >
                  Nama Lengkap
                </Label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#6E5A4C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <Input
                    id="auth-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="pl-10 pr-4 py-2.5 h-10 border-[#E4D7C8] bg-[#FAF6F0] focus-visible:bg-[#FFFFFF] focus-visible:border-[#4A3222] text-sm text-[#261A12]"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label
                htmlFor="auth-email"
                className="text-xs font-semibold text-[#261A12]"
              >
                Alamat Email
              </Label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6E5A4C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="pl-10 pr-4 py-2.5 h-10 border-[#E4D7C8] bg-[#FAF6F0] focus-visible:bg-[#FFFFFF] focus-visible:border-[#4A3222] text-sm text-[#261A12]"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-phone"
                  className="block text-xs font-semibold text-[#261A12]"
                >
                  Nomor WhatsApp
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#6E5A4C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="081234567890"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none text-sm text-[#261A12]"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-[#261A12]"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6E5A4C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none text-sm text-[#261A12]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E5A4C] hover:text-[#261A12]"
                  aria-label="Tampilkan atau sembunyikan kata sandi"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              {mode === 'register' && password.length > 0 && (
                <div className="pt-1 space-y-1">
                  <div className="grid grid-cols-4 gap-1.5 h-1">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`rounded-full ${
                          passwordScore >= step ? 'bg-[#4A3222]' : 'bg-[#E4D7C8]'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-[#6E5A4C]">
                    {passwordScore >= 3
                      ? 'Kata sandi kuat'
                      : passwordScore >= 2
                        ? 'Kata sandi cukup'
                        : 'Tambahkan huruf besar atau angka agar lebih aman'}
                  </p>
                </div>
              )}
            </div>

            {mode === 'register' && (
              <label className="flex items-start gap-2.5 text-xs text-[#6E5A4C] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 accent-[#4A3222]"
                />
                <span>
                  Saya menyetujui ketentuan jadwal pemotretan dan pembatalan Etherna Story.
                </span>
              </label>
            )}

            <Button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-sm font-semibold"
            >
              {submitting
                ? 'Memproses...'
                : mode === 'register'
                  ? 'Daftar & Lanjutkan'
                  : 'Masuk'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
