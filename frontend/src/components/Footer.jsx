import { useBooking } from '../context/BookingContext';

export default function Footer() {
  const { sitePhotos } = useBooking();
  const brandTitle = sitePhotos?.brandTitle || 'Etherna Story';
  const footerNote =
    sitePhotos?.footerNote ||
    'Paket Sendiri & Grup • Tanpa biaya tambahan tersembunyi';

  return (
    <footer className="bg-[#FFFFFF] border-t border-[#E4D7C8] text-[#6E5A4C] py-6 mt-16 text-xs no-print">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p>
          &copy; {new Date().getFullYear()} {brandTitle}. Semua hak dilindungi.
        </p>
        {footerNote && <p>{footerNote}</p>}
      </div>
    </footer>
  );
}
