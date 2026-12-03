import { useState, useEffect } from 'react';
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
    let ignore = false;
    const fetchHealth = async () => {
      try {
        const data = await apiService.checkHealth();
        if (!ignore) {
          setApiStatus({
            loading: false,
            connected: true,
            message: data.message || 'Backend terhubung!',
            database: data.database || 'Status DB tidak diketahui',
          });
        }
      } catch {
        if (!ignore) {
          setApiStatus({
            loading: false,
            connected: false,
            message: 'Tidak dapat terhubung ke Backend (pastikan backend aktif di port 5000)',
            database: 'Offline',
          });
        }
      }
    };
    fetchHealth();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-stone-800">Status Koneksi API & Database MySQL</h2>
            <p className="text-xs text-stone-500">Pemeriksaan koneksi otomatis ke backend Express dan MySQL</p>
          </div>
          <button
            type="button"
            onClick={checkConnection}
            disabled={apiStatus.loading}
            className="text-xs px-3.5 py-2 rounded-xl bg-amber-50 text-amber-800 hover:bg-amber-100 font-semibold transition disabled:opacity-50 border border-amber-200"
          >
            {apiStatus.loading ? 'Memeriksa...' : 'Cek Ulang'}
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200">
            <span className="text-stone-600 font-medium">Backend (Node.js Express):</span>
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

          <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200">
            <span className="text-stone-600 font-medium">Database (MySQL ethernastory):</span>
            <span className="font-semibold text-stone-700">
              {apiStatus.database || '-'}
            </span>
          </div>

          <p className="text-xs text-stone-500 italic pt-1">
            Catatan: {apiStatus.message}
          </p>
        </div>
      </div>
    </div>
  );
}
