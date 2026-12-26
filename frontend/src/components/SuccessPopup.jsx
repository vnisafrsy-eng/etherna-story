import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { SUCCESS_POPUP_EVENT } from '../utils/successPopup';

export default function SuccessPopup() {
  const [popup, setPopup] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    const handleSuccess = (event) => {
      const detail = event?.detail || {};
      setPopup({
        id: detail.id || Date.now(),
        message: detail.message || 'Data berhasil disimpan.',
      });

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        setPopup(null);
        timerRef.current = null;
      }, 2000);
    };

    window.addEventListener(SUCCESS_POPUP_EVENT, handleSuccess);
    return () => {
      window.removeEventListener(SUCCESS_POPUP_EVENT, handleSuccess);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!popup) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center px-4 bg-[#261A12]/15 backdrop-blur-[1px]"
    >
      <div
        key={popup.id}
        className="bg-[#FFFFFF] border border-[#4A3222] shadow-2xl px-6 py-5 max-w-sm w-full flex items-center gap-4 animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="w-10 h-10 bg-[#4A3222] text-[#FFFFFF] flex items-center justify-center shrink-0">
          <Check className="w-5 h-5" />
        </div>
        <div className="space-y-0.5 text-left">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9E692B]">
            Berhasil
          </p>
          <p className="text-sm font-medium text-[#261A12] leading-snug">
            {popup.message}
          </p>
        </div>
      </div>
    </div>
  );
}
