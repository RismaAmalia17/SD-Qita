// Layanan komunikasi data dengan Backend API Utama Express.js Website SD Qita
// Seluruh endpoint diteruskan oleh Express.js ke layanan logika PHP/Laravel
// Default menggunakan proxy /api -> http://127.0.0.1:5000 (atau VITE_EXPRESS_URL jika disetel)

const EXPRESS_BASE = (import.meta.env?.VITE_EXPRESS_URL || '').replace(/\/+$/, '');
const BASIS_URL = `${EXPRESS_BASE}/api`;

// Fungsi pembantu untuk melakukan pemanggilan fetch dengan penanganan galat
async function mintaData(alamat, opsi = {}) {
  try {
    const respon = await fetch(`${BASIS_URL}${alamat}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(opsi.headers || {}),
      },
      ...opsi,
    });

    const contentType = (respon.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('application/json')) {
      return await respon.json();
    }

    if (respon.status === 413) {
      return {
        sukses: false,
        pesan: 'Total ukuran berkas yang diunggah terlalu besar. Pastikan setiap dokumen maksimal 3 MB.',
      };
    }

    return {
      sukses: respon.ok,
      pesan: respon.ok
        ? 'Permintaan berhasil diproses.'
        : 'Terjadi kendala pada layanan server SD Qita. Silakan coba kembali.',
    };
  } catch (galat) {
    console.error(`Kendala saat menghubungi endpoint ${alamat}:`, galat);
    return {
      sukses: false,
      pesan: 'Tidak dapat terhubung ke server backend SD Qita. Silakan periksa jaringan Anda.',
    };
  }
}

// 1. Mengambil data profil sekolah
export async function ambilProfilSekolah() {
  return mintaData('/umum/profil-sekolah');
}

// 2. Mengambil daftar program unggulan sekolah
export async function ambilProgramUnggulan() {
  return mintaData('/umum/program-unggulan');
}

// 3. Mengambil persyaratan pendaftaran
export async function ambilPersyaratanPendaftaran() {
  return mintaData('/umum/persyaratan-pendaftaran');
}

// 4. Mengambil alur informasi wawancara dan observasi
export async function ambilInformasiWawancara() {
  return mintaData('/umum/informasi-wawancara');
}

// 5. Mengirimkan formulir pendaftaran siswa baru (PPDB)
export async function kirimPendaftaranSiswa(dataFormulir) {
  return mintaData('/umum/pendaftaran-siswa-baru', {
    method: 'POST',
    body: JSON.stringify(dataFormulir),
  });
}

// 6. Memeriksa status pendaftaran dengan nomor registrasi
export async function cekStatusPendaftaran(nomorRegistrasi) {
  return mintaData(`/umum/cek-status-pendaftaran/${encodeURIComponent(nomorRegistrasi)}`);
}

// 7. Mengirimkan pesan atau pertanyaan umum dari formulir kontak
export async function kirimPesanKontak(dataPesan) {
  return mintaData('/umum/pesan-kontak', {
    method: 'POST',
    body: JSON.stringify(dataPesan),
  });
}

// 8. Khusus Admin: Mengambil daftar pendaftaran masuk
export async function ambilSemuaPendaftaranAdmin() {
  return mintaData('/admin/pendaftaran-siswa-baru');
}

// 9. Khusus Admin: Mengambil seluruh pesan kontak masuk
export async function ambilSemuaPesanAdmin() {
  return mintaData('/admin/pesan-kontak');
}

// 9b. Autentikasi Terpadu (Satu Pintu untuk Admin maupun Siswa/Orang Tua)
export async function loginTerpaduApi(identitas, kata_sandi) {
  return mintaData('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identitas, kata_sandi }),
  });
}

// 10. Autentikasi Pengelola / Admin
export async function loginAdminApi(nama_pengguna, kata_sandi) {
  return mintaData('/auth/login-admin', {
    method: 'POST',
    body: JSON.stringify({ nama_pengguna, kata_sandi }),
  });
}

// 11. Autentikasi Siswa / Calon Siswa
export async function loginSiswaApi(nomor_registrasi, kata_sandi) {
  return mintaData('/auth/login-siswa', {
    method: 'POST',
    body: JSON.stringify({ nomor_registrasi, kata_sandi }),
  });
}

// 12. Verifikasi Token Sesi
export async function verifikasiSesiApi(token) {
  return mintaData('/profil', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

// 13. Mengambil tagihan pembayaran PPDB (Rp250.000) & Snap Token
export async function ambilTagihanPpdb(nomorRegistrasi) {
  return mintaData(`/umum/tagihan-pembayaran/${encodeURIComponent(nomorRegistrasi)}`);
}

// 13b. Proses charge direct Core API (Custom UI CikalTas)
export async function prosesChargeMetodeApi(nomorRegistrasi, metode) {
  return mintaData(`/umum/bayar-charge/${encodeURIComponent(nomorRegistrasi)}`, {
    method: 'POST',
    body: JSON.stringify({ metode }),
  });
}

// 14. Mengambil bukti pembayaran resmi PPDB (hanya jika lunas)
export async function ambilBuktiPembayaran(nomorRegistrasi) {
  return mintaData(`/umum/bukti-pembayaran/${encodeURIComponent(nomorRegistrasi)}`);
}

// 15. Mengambil riwayat transaksi calon siswa
export async function ambilRiwayatTransaksi(nomorRegistrasi) {
  return mintaData(`/umum/riwayat-transaksi/${encodeURIComponent(nomorRegistrasi)}`);
}

// 16. Khusus Admin: Mengambil riwayat transaksi dan rekap pendapatan
export async function ambilSemuaTransaksiAdmin() {
  return mintaData('/admin/riwayat-transaksi');
}

// 17. Simulasi pembayaran Midtrans untuk pengujian sandbox
export async function simulasiPembayaranSandbox(nomorRegistrasi, metode = 'qris') {
  return mintaData(`/umum/simulasi-pembayaran/${encodeURIComponent(nomorRegistrasi)}`, {
    method: 'POST',
    body: JSON.stringify({ metode }),
  });
}

// 18. Mengambil testimoni publik terverifikasi (maks 3)
export async function ambilTestimoniPublik() {
  return mintaData('/umum/testimoni');
}

// 19. Mengirim pengajuan testimoni publik
export async function kirimTestimoni(data) {
  return mintaData('/umum/testimoni', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// 20. Khusus Admin: Mengambil semua testimoni untuk moderasi
export async function ambilSemuaTestimoniAdmin() {
  return mintaData('/admin/testimoni');
}

// 21. Khusus Admin: Mengubah status publikasi testimoni
export async function ubahStatusTestimoniAdmin(id, status_publikasi) {
  return mintaData(`/admin/testimoni/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status_publikasi }),
  });
}

// 22. Khusus Admin: Menghapus testimoni
export async function hapusTestimoniAdmin(id) {
  return mintaData(`/admin/testimoni/${id}`, {
    method: 'DELETE',
  });
}

// 23. Khusus Admin: Memperbarui kata sandi akun siswa / orang tua
export async function perbaruiKataSandiSiswaApi(idPendaftaran, kataSandiBaru) {
  return mintaData(`/admin/pendaftaran/${idPendaftaran}/kata-sandi`, {
    method: 'PUT',
    body: JSON.stringify({ kata_sandi: kataSandiBaru }),
  });
}
