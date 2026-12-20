import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Komponen Pembantu: Otomatis menggulirkan halaman ke posisi paling atas saat rute berpindah
export default function GulirKeAtas() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    });
  }, [pathname]);

  return null;
}

