import { useState } from 'react';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Upload,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { compressImageFileToDataUrl } from '../../utils/imageUtils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

function getInitials(name) {
  if (!name) return 'ES';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function Profile({ onBack = () => {}, onOpenAuth = () => {} }) {
  const { user, updateProfile, changePassword } = useAuth();

  // State Edit Profil
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  // State Ganti Kata Sandi
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  if (!user) {
    return (
      <div className="max-w-lg mx-auto py-12">
        <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-8 text-center space-y-4">
          <h1 className="font-serif text-2xl font-bold text-[#261A12]">
            Masuk untuk Mengelola Profil
          </h1>
          <p className="text-sm text-[#6E5A4C]">
            Silakan masuk terlebih dahulu untuk melihat email akun, memperbarui data diri, atau mengganti kata sandi.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-sm font-semibold"
          >
            Masuk ke Akun
          </button>
        </div>
      </div>
    );
  }

  const passwordScore = (() => {
    if (!newPassword) return 0;
    let score = 0;
    if (newPassword.length >= 6) score += 1;
    if (newPassword.length >= 8) score += 1;
    if (/[A-Z]/.test(newPassword) || /[0-9]/.test(newPassword)) score += 1;
    if (/[^A-Za-z0-9]/.test(newPassword)) score += 1;
    return score;
  })();

  const handleAvatarFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setProfileError('');
    try {
      const dataUrl = await compressImageFileToDataUrl(file, {
        maxSize: 512,
        quality: 0.82,
      });
      setAvatar(dataUrl);
    } catch (err) {
      setProfileError(err?.message || 'Gagal memuat foto profil dari galeri.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    setProfileSaving(true);
    try {
      await updateProfile({ name, email, phone, avatar });
      setProfileSuccess('Perubahan profil berhasil disimpan.');
    } catch (err) {
      setProfileError(err?.message || 'Gagal menyimpan perubahan profil.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');

    if (newPassword !== confirmPassword) {
      setPwError('Konfirmasi kata sandi baru tidak sama.');
      return;
    }

    setPwSaving(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwSuccess(
        'Kata sandi berhasil diperbarui. Gunakan kata sandi baru saat masuk berikutnya.'
      );
    } catch (err) {
      setPwError(err?.message || 'Gagal mengganti kata sandi.');
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12 pt-2">
      {/* Header */}
      <div className="space-y-3 border-b border-[#E4D7C8] pb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E5A4C] hover:text-[#261A12]"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#261A12]">
              Edit Profil &amp; Kata Sandi
            </h1>
            <p className="text-sm text-[#6E5A4C]">
              Kelola informasi akun, alamat email, dan keamanan kata sandi Anda.
            </p>
          </div>
        </div>
      </div>

      {/* Ringkasan Akun Aktif (Menampilkan Email User Secara Jelas) */}
      <div className="bg-[#FFFFFF] border border-[#E4D7C8] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {avatar ? (
            <img
              src={avatar}
              alt={name || user.name}
              className="w-16 h-16 rounded-full object-cover border border-[#E4D7C8] shrink-0"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[#4A3222] text-[#FFFFFF] flex items-center justify-center text-lg font-bold shrink-0">
              {getInitials(user.name)}
            </div>
          )}

          <div className="space-y-1 min-w-0">
            <h2 className="font-serif text-xl font-bold text-[#261A12] truncate">
              {user.name}
            </h2>
            <p className="text-sm text-[#6E5A4C] flex items-center gap-1.5 truncate">
              <Mail className="w-4 h-4 text-[#261A12] shrink-0" />
              <span>{user.email}</span>
            </p>
          </div>
        </div>

        <Badge
          variant="outline"
          className="self-start sm:self-center text-xs font-semibold px-3 py-1 rounded-md bg-[#EFE6DA] border-[#D4BEAA] text-[#261A12]"
        >
          Peran: {user.role || 'Pelanggan'}
        </Badge>
      </div>

      {/* 2 Kolom Form: Informasi Profil & Ganti Kata Sandi */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* FORM 1: EDIT PROFIL */}
        <Card className="bg-[#FFFFFF] border-[#E4D7C8] rounded-xl shadow-none py-0">
          <CardContent className="p-6 space-y-5">
          <div className="space-y-1 border-b border-[#E4D7C8] pb-3.5">
            <h3 className="font-serif text-xl font-bold text-[#261A12]">
              Informasi Profil
            </h3>
            <p className="text-xs text-[#6E5A4C]">
              Nama dan nomor WhatsApp digunakan untuk konfirmasi jadwal foto.
            </p>
          </div>

          {profileError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{profileError}</span>
            </div>
          )}

          {profileSuccess && (
            <div className="flex items-start gap-2 rounded-lg border border-[#D4BEAA] bg-[#EFE6DA] p-3 text-xs text-[#261A12] font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{profileSuccess}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="profile-email"
                className="block text-xs font-semibold text-[#261A12]"
              >
                Alamat Email Akun
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6E5A4C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="profile-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none text-sm text-[#261A12]"
                />
              </div>
              <p className="text-[11px] text-[#6E5A4C]">
                Email ini dipakai untuk masuk dan menerima info pesanan.
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-name"
                className="block text-xs font-semibold text-[#261A12]"
              >
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#6E5A4C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masukkan nama lengkap"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none text-sm text-[#261A12]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-phone"
                className="block text-xs font-semibold text-[#261A12]"
              >
                Nomor WhatsApp
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#6E5A4C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="081234567890"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none text-sm text-[#261A12]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label
                  htmlFor="profile-avatar"
                  className="text-xs font-semibold text-[#261A12]"
                >
                  Foto Profil (Opsional)
                </Label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4BEAA] bg-[#EFE6DA] hover:bg-[#E4D7C8] text-xs font-semibold text-[#261A12] cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Pilih dari Galeri</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarFileSelect}
                      className="sr-only"
                    />
                  </label>
                  {avatar && (
                    <button
                      type="button"
                      onClick={() => setAvatar('')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5B8B2] text-xs font-semibold text-[#A63A2B] hover:bg-[#FDF2F0] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>
              <div className="relative">
                <ImageIcon className="w-4 h-4 text-[#6E5A4C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="profile-avatar"
                  type="text"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="Pilih dari galeri atau tempel link https://..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none text-sm text-[#261A12]"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={profileSaving}
              className="w-full h-11 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-sm font-semibold"
            >
              {profileSaving ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
            </Button>
          </form>
          </CardContent>
        </Card>

        {/* FORM 2: GANTI KATA SANDI */}
        <Card className="bg-[#FFFFFF] border-[#E4D7C8] rounded-xl shadow-none py-0">
          <CardContent className="p-6 space-y-5">
          <div className="space-y-1 border-b border-[#E4D7C8] pb-3.5">
            <h3 className="font-serif text-xl font-bold text-[#261A12]">
              Ganti Kata Sandi
            </h3>
            <p className="text-xs text-[#6E5A4C]">
              Gunakan kata sandi minimal 6 karakter yang mudah Anda ingat tapi aman.
            </p>
          </div>

          {pwError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{pwError}</span>
            </div>
          )}

          {pwSuccess && (
            <div className="flex items-start gap-2 rounded-lg border border-[#D4BEAA] bg-[#EFE6DA] p-3 text-xs text-[#261A12] font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{pwSuccess}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="current-password"
                className="text-xs font-semibold text-[#261A12]"
              >
                Kata Sandi Saat Ini
              </Label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6E5A4C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="current-password"
                  type={showCurrentPw ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Masukkan kata sandi saat ini"
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none text-sm text-[#261A12]"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPw((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E5A4C] hover:text-[#261A12]"
                  aria-label="Tampilkan atau sembunyikan kata sandi saat ini"
                >
                  {showCurrentPw ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="new-password"
                className="block text-xs font-semibold text-[#261A12]"
              >
                Kata Sandi Baru
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6E5A4C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="new-password"
                  type={showNewPw ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none text-sm text-[#261A12]"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPw((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E5A4C] hover:text-[#261A12]"
                  aria-label="Tampilkan atau sembunyikan kata sandi baru"
                >
                  {showNewPw ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              {newPassword.length > 0 && (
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

            <div className="space-y-1.5">
              <label
                htmlFor="confirm-password"
                className="block text-xs font-semibold text-[#261A12]"
              >
                Konfirmasi Kata Sandi Baru
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6E5A4C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="confirm-password"
                  type={showConfirmPw ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ketik ulang kata sandi baru"
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-[#E4D7C8] bg-[#FAF6F0] focus:bg-[#FFFFFF] focus:border-[#4A3222] focus:outline-none text-sm text-[#261A12]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E5A4C] hover:text-[#261A12]"
                  aria-label="Tampilkan atau sembunyikan konfirmasi kata sandi"
                >
                  {showConfirmPw ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={pwSaving}
              className="w-full h-11 rounded-lg bg-[#4A3222] hover:bg-[#362317] text-[#FFFFFF] text-sm font-semibold"
            >
              {pwSaving ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}
            </Button>
          </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
