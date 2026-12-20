import React from 'react';
import {
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';

// Komponen Kaki Halaman (Footer) SD Qita — Modern Clean Minimalist Design
export default function KakiHalaman({ profilSekolah }) {
  const tahunIni = new Date().getFullYear();
  const namaSekolah = profilSekolah?.nama_sekolah || 'SD Qaryah Thayyibah Purwokerto (SD Qita)';
  const alamat =
    profilSekolah?.alamat_lengkap ||
    'Gg. Kampus, Dusun III, Karangsalam Kidul, Kec. Kedungbanteng, Kab. Banyumas, Jawa Tengah 53152';
  const telepon = profilSekolah?.nomor_telepon || '083131555501';

  return (
    <footer className="kaki-halaman">
      <div className="wadah-halaman">
        {/* Baris Utama Footer: Identitas Sekolah & Kontak Medsos */}
        <div className="susunan-kaki-halaman-ringkas">
          {/* Sisi Kiri: Identitas Resmi Sekolah */}
          <div className="identitas-kaki-sekolah">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
              <img
                src="/aset/logo_sd_qita.png"
                alt="Logo SD Qita"
                style={{ width: '42px', height: '42px', objectFit: 'contain' }}
              />
              <div>
                <h4 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#FFFFFF' }}>
                  SD Qita Purwokerto
                </h4>
                <span style={{ fontSize: '0.8rem', color: '#86EFAC', fontWeight: 600 }}>
                  SD Qaryah Thayyibah • Sekolah Ramah Anak
                </span>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#94A3B8', maxWidth: '440px', lineHeight: 1.6 }}>
              Membina generasi berakhlak mulia, beradab qur'ani, cerdas, dan mandiri melalui kurikulum ramah anak di Karangsalam Kidul, Kedungbanteng, Banyumas.
            </p>
          </div>

          {/* Sisi Kanan: Kontak & Media Sosial Resmi */}
          <div className="kontak-medsos-kaki-sekolah">
            <h4 className="judul-kolom-kaki">Kontak &amp; Media Sosial</h4>
            <div className="rincian-kontak-kaki">
              <div className="baris-kontak-kaki">
                <MapPin size={16} className="ikon-kontak-kaki" />
                <span>{alamat}</span>
              </div>
              <div className="baris-kontak-kaki">
                <Phone size={16} className="ikon-kontak-kaki" />
                <span>Telepon: {telepon}</span>
              </div>
            </div>

            {/* Ikon Media Sosial Resmi */}
            <div style={{ display: 'flex', gap: '10px', marginTop: '14px', alignItems: 'center' }}>
              {/* Facebook */}
              <a
                href="https://www.facebook.com/sdqita/"
                target="_blank"
                rel="noopener noreferrer"
                title="Facebook SD Qita"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#93C5FD',
                  transition: 'all 0.2s',
                }}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/sd_qita"
                target="_blank"
                rel="noopener noreferrer"
                title="Instagram SD Qita"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#F472B6',
                  transition: 'all 0.2s',
                }}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://www.youtube.com/@mediasdqita6420"
                target="_blank"
                rel="noopener noreferrer"
                title="YouTube SD Qita"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#F87171',
                  transition: 'all 0.2s',
                }}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>

              {/* WhatsApp */}
              <a
                href="https://wa.me/+6283131555501"
                target="_blank"
                rel="noopener noreferrer"
                title="WhatsApp SD Qita"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4ADE80',
                  transition: 'all 0.2s',
                }}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Baris Bawah: Hak Cipta */}
        <div className="garis-bawah-kaki">
          <div>
            &copy; {tahunIni} {namaSekolah}. Seluruh hak cipta dilindungi.
          </div>
          <div className="lencana-legalitas-kaki">
            <ShieldCheck size={14} strokeWidth={2} />
            <span>SD Qaryah Thayyibah Purwokerto</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
