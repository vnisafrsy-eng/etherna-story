import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';

export default function Home() {
  const [apiStatus, setApiStatus] = useState({
    loading: true,
    connected: false,
    message: '',
    database: '',
  });

  const checkConnection = async () => {
    setApiStatus(prev => ({ ...prev, loading: true }));
    try {
      const data = await apiService.checkHealth();
      setApiStatus({
        loading: false,
        connected: true,
        message: data.message || 'Backend terhubung!',
        database: data.database || 'Status DB tidak diketahui',
      });
    } catch {
      setApiStatus({
        loading: false,
        connected: false,
        message: 'Tidak dapat terhubung ke Backend (pastikan backend aktif di port 5000)',
        database: 'Offline',
      });
    }
  };

  useEffect(() => {
    checkConnection();
  }, []);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Hero Section */}
      <section className="text-center space-y-4">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          Etherna Story Fullstack App
        </h1>
        <p className="max-w-2xl mx-auto text-lg text-slate-600">
          Struktur modern fullstack dengan <span className="font-semibold text-indigo-600">React + Vite</span>,{' '}
          <span className="font-semibold text-cyan-600">TailwindCSS</span>,{' '}
          <span className="font-semibold text-emerald-600">Node.js Express</span>, dan{' '}
          <span className="font-semibold text-amber-600">MySQL</span>.
        </p>
      </section>

      {/* Backend & Database Status Card */}
      <section id="backend-status" className="max-w-xl mx-auto">
        <div className="bg-white rounded-xl shadow-md border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">Status Koneksi API & DB</h2>
            <button
              onClick={checkConnection}
              disabled={apiStatus.loading}
              className="text-xs px-3 py-1.5 rounded bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-medium transition disabled:opacity-50"
            >
              {apiStatus.loading ? 'Memeriksa...' : 'Cek Ulang'}
            </button>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
              <span className="text-slate-600 font-medium">Backend (Express):</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                  apiStatus.connected
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    apiStatus.connected ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
                {apiStatus.connected ? 'Terhubung' : 'Terputus'}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
              <span className="text-slate-600 font-medium">Database (MySQL):</span>
              <span className="font-semibold text-slate-700">
                {apiStatus.database || '-'}
              </span>
            </div>

            <p className="text-xs text-slate-500 italic pt-1">
              Catatan: {apiStatus.message}
            </p>
          </div>
        </div>
      </section>

      {/* Architecture Overview */}
      <section id="features" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-lg bg-cyan-100 text-cyan-700 flex items-center justify-center font-bold">
            UI
          </div>
          <h3 className="text-lg font-bold text-slate-800">Frontend (Vite + React)</h3>
          <p className="text-sm text-slate-600">
            Terletak di folder <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">frontend/</code>. Dilengkapi komponen modular, hooks, router/page, dan styling cepat via TailwindCSS.
          </p>
        </div>

        <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            API
          </div>
          <h3 className="text-lg font-bold text-slate-800">Backend (Express.js)</h3>
          <p className="text-sm text-slate-600">
            Terletak di folder <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">backend/</code>. Mengikuti arsitektur MVC (Controllers, Models, Routes, Middlewares).
          </p>
        </div>

        <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
            DB
          </div>
          <h3 className="text-lg font-bold text-slate-800">MySQL Connection</h3>
          <p className="text-sm text-slate-600">
            Menggunakan <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">mysql2/promise</code> pool connection untuk performa tinggi dan query async/await yang rapi.
          </p>
        </div>
      </section>
    </main>
  );
}
