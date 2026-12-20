// ==============================================================================
// Layanan Komunikasi API Dasbor Pengelola / Admin SD Qita
// Seluruh request melewati Express.js API Gateway (/api -> http://127.0.0.1:5000)
// ==============================================================================

const EXPRESS_BASE = (import.meta.env?.VITE_EXPRESS_URL || '').replace(/\/+$/, '');
const BASIS_URL = `${EXPRESS_BASE}/api/admin`;

function dapatkanHeaderOtorisasi() {
  const token = localStorage.getItem('sd_qita_token');
  const headers = {
    'Content-Type': 'application/json',
    'X-Admin-Role': 'admin',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function mintaDataAdmin(alamat, opsi = {}) {
  try {
    const isFormData = typeof FormData !== 'undefined' && opsi.body instanceof FormData;
    const baseHeaders = dapatkanHeaderOtorisasi();
    if (isFormData) {
      delete baseHeaders['Content-Type'];
    }

    const respon = await fetch(`${BASIS_URL}${alamat}`, {
      ...opsi,
      headers: {
        ...baseHeaders,
        ...(opsi.headers || {}),
      },
    });

    const dataJson = await respon.json();
    return dataJson;
  } catch (galat) {
    console.error(`Kendala saat menghubungi endpoint admin ${alamat}:`, galat);
    return {
      sukses: false,
      pesan: 'Tidak dapat terhubung ke server backend SD Qita. Silakan periksa jaringan Anda.',
    };
  }
}

// 1. STATISTIK DASHBOARD UTAMA
export async function ambilStatistikDasborApi() {
  return mintaDataAdmin('/statistik-dasbor');
}

// 2. PENDAFTARAN SISWA BARU (PPDB)
export async function ambilDaftarPendaftaranApi(filter = {}) {
  const q = new URLSearchParams();
  if (filter.cari) q.append('cari', filter.cari);
  if (filter.status) q.append('status', filter.status);
  if (filter.program) q.append('program', filter.program);
  const qs = q.toString() ? `?${q.toString()}` : '';
  return mintaDataAdmin(`/pendaftaran${qs}`);
}

export async function tambahPendaftaranApi(data) {
  return mintaDataAdmin('/pendaftaran', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function perbaruiPendaftaranApi(id, data) {
  return mintaDataAdmin(`/pendaftaran/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function perbaruiStatusPendaftaranApi(id, status_pendaftaran, catatan_admin) {
  return mintaDataAdmin(`/pendaftaran/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status_pendaftaran, catatan_admin }),
  });
}

export async function hapusPendaftaranApi(id) {
  return mintaDataAdmin(`/pendaftaran/${id}`, {
    method: 'DELETE',
  });
}

export async function ambilBlobDokumenPendaftaranApi(id, jenis) {
  try {
    const token = localStorage.getItem('sd_qita_token');
    const res = await fetch(`${BASIS_URL}/pendaftaran/${id}/dokumen/${encodeURIComponent(jenis)}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) {
      return { sukses: false, pesan: 'Berkas dokumen tidak tersedia atau tidak dapat diakses.' };
    }
    const blob = await res.blob();
    return { sukses: true, url: URL.createObjectURL(blob), mime: blob.type };
  } catch (e) {
    return { sukses: false, pesan: 'Gagal memuat dokumen pendaftar.' };
  }
}

// 3. WAWANCARA & OBSERVASI
export async function ambilDaftarWawancaraApi(filter = {}) {
  const q = new URLSearchParams();
  if (filter.cari) q.append('cari', filter.cari);
  if (filter.status) q.append('status', filter.status);
  if (filter.hasil) q.append('hasil', filter.hasil);
  if (filter.tanggal) q.append('tanggal', filter.tanggal);
  const qs = q.toString() ? `?${q.toString()}` : '';
  return mintaDataAdmin(`/wawancara${qs}`);
}

export async function tambahJadwalWawancaraApi(data) {
  return mintaDataAdmin('/wawancara', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function perbaruiJadwalWawancaraApi(id, data) {
  return mintaDataAdmin(`/wawancara/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function hapusJadwalWawancaraApi(id) {
  return mintaDataAdmin(`/wawancara/${id}`, {
    method: 'DELETE',
  });
}

// 4. DATA SISWA
export async function ambilDaftarSiswaApi(filter = {}) {
  const q = new URLSearchParams();
  if (filter.cari) q.append('cari', filter.cari);
  if (filter.kelas) q.append('kelas', filter.kelas);
  if (filter.status) q.append('status', filter.status);
  const qs = q.toString() ? `?${q.toString()}` : '';
  return mintaDataAdmin(`/siswa${qs}`);
}

export async function tambahSiswaApi(data) {
  return mintaDataAdmin('/siswa', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function perbaruiSiswaApi(id, data) {
  return mintaDataAdmin(`/siswa/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function hapusSiswaApi(id) {
  return mintaDataAdmin(`/siswa/${id}`, {
    method: 'DELETE',
  });
}

// 5. PENGGUNA
export async function ambilDaftarPenggunaApi(filter = {}) {
  const q = new URLSearchParams();
  if (filter.cari) q.append('cari', filter.cari);
  if (filter.peran) q.append('peran', filter.peran);
  const qs = q.toString() ? `?${q.toString()}` : '';
  return mintaDataAdmin(`/pengguna${qs}`);
}

export async function tambahPenggunaApi(data) {
  return mintaDataAdmin('/pengguna', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function perbaruiKataSandiPenggunaApi(id, kata_sandi_baru, peran) {
  return mintaDataAdmin(`/pengguna/${id}/kata-sandi`, {
    method: 'PUT',
    body: JSON.stringify({ kata_sandi_baru, peran }),
  });
}

export async function ubahStatusPenggunaApi(id, status_aktif) {
  return mintaDataAdmin(`/pengguna/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status_aktif }),
  });
}

export async function hapusPenggunaApi(id, peran) {
  return mintaDataAdmin(`/pengguna/${id}?peran=${peran || 'admin'}`, {
    method: 'DELETE',
  });
}

// 6. TAGIHAN SISWA
export async function ambilDaftarTagihanApi(filter = {}) {
  const q = new URLSearchParams();
  if (filter.cari) q.append('cari', filter.cari);
  if (filter.kategori) q.append('kategori', filter.kategori);
  if (filter.status) q.append('status', filter.status);
  if (filter.tahun) q.append('tahun', filter.tahun);
  if (filter.bulan) q.append('bulan', filter.bulan);
  if (filter.tanggal_mulai) q.append('tanggal_mulai', filter.tanggal_mulai);
  if (filter.tanggal_akhir) q.append('tanggal_akhir', filter.tanggal_akhir);
  if (filter.tipe_tanggal) q.append('tipe_tanggal', filter.tipe_tanggal);
  const qs = q.toString() ? `?${q.toString()}` : '';
  return mintaDataAdmin(`/tagihan${qs}`);
}

export async function tambahTagihanApi(data) {
  return mintaDataAdmin('/tagihan', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function perbaruiTagihanApi(id, data) {
  return mintaDataAdmin(`/tagihan/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function hapusTagihanApi(id) {
  return mintaDataAdmin(`/tagihan/${id}`, {
    method: 'DELETE',
  });
}

// 7. TRANSAKSI PEMBAYARAN MIDTRANS
export async function ambilDaftarTransaksiApi(filter = {}) {
  const q = new URLSearchParams();
  if (filter.cari) q.append('cari', filter.cari);
  if (filter.status) q.append('status', filter.status);
  if (filter.metode) q.append('metode', filter.metode);
  if (filter.tanggal) q.append('tanggal', filter.tanggal);
  const qs = q.toString() ? `?${q.toString()}` : '';
  return mintaDataAdmin(`/transaksi${qs}`);
}

// 8. LAPORAN ADMIN
export async function ambilLaporanAdministrasiApi(filter = {}) {
  const q = new URLSearchParams();
  if (filter.tipe_periode) q.append('tipe_periode', filter.tipe_periode);
  if (filter.tanggal) q.append('tanggal', filter.tanggal);
  if (filter.tanggal_mulai) q.append('tanggal_mulai', filter.tanggal_mulai);
  if (filter.tanggal_akhir) q.append('tanggal_akhir', filter.tanggal_akhir);
  if (filter.bulan) q.append('bulan', filter.bulan);
  if (filter.tahun) q.append('tahun', filter.tahun);
  if (filter.siswa) q.append('siswa', filter.siswa);
  if (filter.jenis_tagihan) q.append('jenis_tagihan', filter.jenis_tagihan);
  if (filter.status) q.append('status', filter.status);
  const qs = q.toString() ? `?${q.toString()}` : '';
  return mintaDataAdmin(`/laporan${qs}`);
}

// 9. TABUNGAN SISWA
export async function ambilDataTabunganApi(filter = {}) {
  const q = new URLSearchParams();
  if (filter.cari) q.append('cari', filter.cari);
  const qs = q.toString() ? `?${q.toString()}` : '';
  return mintaDataAdmin(`/tabungan${qs}`);
}

// 10. PROFIL SEKOLAH
export async function ambilProfilSekolahAdminApi() {
  return mintaDataAdmin('/profil-sekolah');
}

export async function perbaruiProfilSekolahAdminApi(data) {
  return mintaDataAdmin('/profil-sekolah', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// 11. MASTER TARIF SEKOLAH
export async function ambilMasterTarifApi(filter = {}) {
  const q = new URLSearchParams();
  if (filter.tahun_ajaran) q.append('tahun_ajaran', filter.tahun_ajaran);
  if (filter.jalur_pendaftaran) q.append('jalur_pendaftaran', filter.jalur_pendaftaran);
  if (filter.gelombang_pendaftaran) q.append('gelombang_pendaftaran', filter.gelombang_pendaftaran);
  if (filter.kategori_pendampingan) q.append('kategori_pendampingan', filter.kategori_pendampingan);
  const qs = q.toString() ? `?${q.toString()}` : '';
  return mintaDataAdmin(`/master-tarif${qs}`);
}

export async function simpanMasterTarifApi(data) {
  return mintaDataAdmin('/master-tarif', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// 12. RESOLUSI TARIF OTOMATIS UNTUK SISWA
export async function resolusiTarifSiswaApi(nomorRegistrasi, tahunAjaran = '') {
  const qs = tahunAjaran ? `?tahun_ajaran=${encodeURIComponent(tahunAjaran)}` : '';
  return mintaDataAdmin(`/tarif-siswa/${encodeURIComponent(nomorRegistrasi)}${qs}`);
}

// 13. DAFTAR SISWA + DATA INKLUSI
export async function ambilDaftarSiswaInklusiApi(filter = {}) {
  const q = new URLSearchParams();
  if (filter.cari) q.append('cari', filter.cari);
  if (filter.jalur_pendaftaran) q.append('jalur_pendaftaran', filter.jalur_pendaftaran);
  const qs = q.toString() ? `?${q.toString()}` : '';
  return mintaDataAdmin(`/siswa-inklusi${qs}`);
}

// 14. PENETAPAN KATEGORI PENDAMPINGAN INKLUSI
export async function tetapkanKategoriInklusiApi(data) {
  return mintaDataAdmin('/kategori-inklusi', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// 15. NOTIFIKASI ADMIN REAL-TIME
export async function ambilNotifikasiAdminApi() {
  return mintaDataAdmin('/notifikasi');
}

export async function tandaiNotifikasiAdminDibacaApi(id) {
  return mintaDataAdmin(`/notifikasi/${id}/baca`, {
    method: 'POST',
  });
}

export async function tandaiSemuaNotifikasiAdminDibacaApi() {
  return mintaDataAdmin('/notifikasi/baca-semua', {
    method: 'POST',
  });
}

// 16. LAPORAN PENGELUARAN & KATEGORI PENGELUARAN
export async function ambilRingkasanPengeluaranApi(filter = {}) {
  const q = new URLSearchParams();
  if (filter.tahun_grafik) q.append('tahun_grafik', filter.tahun_grafik);
  if (filter.kategori_id && filter.kategori_id !== 'semua') q.append('kategori_id', filter.kategori_id);
  if (filter.bulan && filter.bulan !== 'semua') q.append('bulan', filter.bulan);
  if (filter.tahun && filter.tahun !== 'semua') q.append('tahun', filter.tahun);
  if (filter.tanggal_mulai) q.append('tanggal_mulai', filter.tanggal_mulai);
  if (filter.tanggal_akhir) q.append('tanggal_akhir', filter.tanggal_akhir);
  if (filter.cari) q.append('cari', filter.cari);
  const qs = q.toString() ? `?${q.toString()}` : '';
  return mintaDataAdmin(`/pengeluaran/ringkasan${qs}`);
}

export async function ambilDaftarPengeluaranApi(filter = {}) {
  const q = new URLSearchParams();
  if (filter.cari) q.append('cari', filter.cari);
  if (filter.kategori_id && filter.kategori_id !== 'semua') q.append('kategori_id', filter.kategori_id);
  if (filter.bulan && filter.bulan !== 'semua') q.append('bulan', filter.bulan);
  if (filter.tahun && filter.tahun !== 'semua') q.append('tahun', filter.tahun);
  if (filter.tanggal_mulai) q.append('tanggal_mulai', filter.tanggal_mulai);
  if (filter.tanggal_akhir) q.append('tanggal_akhir', filter.tanggal_akhir);
  if (filter.urutan) q.append('urutan', filter.urutan);
  if (filter.page) q.append('page', filter.page);
  if (filter.per_page) q.append('per_page', filter.per_page);
  const qs = q.toString() ? `?${q.toString()}` : '';
  return mintaDataAdmin(`/pengeluaran${qs}`);
}

export async function ambilDetailPengeluaranApi(id) {
  return mintaDataAdmin(`/pengeluaran/${id}`);
}

export async function tambahPengeluaranApi(formData) {
  return mintaDataAdmin('/pengeluaran', {
    method: 'POST',
    body: formData,
  });
}

export async function perbaruiPengeluaranApi(id, formData) {
  return mintaDataAdmin(`/pengeluaran/${id}`, {
    method: 'POST',
    body: formData,
  });
}

export async function hapusPengeluaranApi(id) {
  return mintaDataAdmin(`/pengeluaran/${id}`, {
    method: 'DELETE',
  });
}

export async function ambilBlobBuktiPengeluaranApi(id) {
  try {
    const token = localStorage.getItem('sd_qita_token');
    const res = await fetch(`${BASIS_URL}/pengeluaran/${id}/bukti`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) return { sukses: false, pesan: 'Bukti tidak dapat diakses.' };
    const blob = await res.blob();
    return { sukses: true, url: URL.createObjectURL(blob), mime: blob.type };
  } catch (e) {
    return { sukses: false, pesan: 'Gagal memuat bukti pengeluaran.' };
  }
}

export async function ambilDaftarKategoriPengeluaranApi() {
  return mintaDataAdmin('/pengeluaran-kategori');
}

export async function tambahKategoriPengeluaranApi(data) {
  return mintaDataAdmin('/pengeluaran-kategori', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function perbaruiKategoriPengeluaranApi(id, data) {
  return mintaDataAdmin(`/pengeluaran-kategori/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function ambilLaporanPengeluaranPeriodeApi(filter = {}) {
  const q = new URLSearchParams();
  if (filter.tipe_periode) q.append('tipe_periode', filter.tipe_periode);
  if (filter.tanggal) q.append('tanggal', filter.tanggal);
  if (filter.bulan) q.append('bulan', filter.bulan);
  if (filter.tahun) q.append('tahun', filter.tahun);
  if (filter.tanggal_mulai) q.append('tanggal_mulai', filter.tanggal_mulai);
  if (filter.tanggal_akhir) q.append('tanggal_akhir', filter.tanggal_akhir);
  if (filter.kategori_id && filter.kategori_id !== 'semua') q.append('kategori_id', filter.kategori_id);
  const qs = q.toString() ? `?${q.toString()}` : '';
  return mintaDataAdmin(`/pengeluaran-laporan${qs}`);
}
