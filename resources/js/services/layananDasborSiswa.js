// ==============================================================================
// Layanan Komunikasi API Dasbor Siswa / Orang Tua & Wali Murid SD Qita
// Seluruh request melewati Express.js API Gateway (/api -> http://127.0.0.1:5000)
// ==============================================================================

const EXPRESS_BASE = (import.meta.env?.VITE_EXPRESS_URL || '').replace(/\/+$/, '');
const BASIS_URL = `${EXPRESS_BASE}/api/siswa`;

async function mintaDataSiswa(alamat, opsi = {}) {
  try {
    const token = localStorage.getItem('sd_qita_token');
    const headers = {
      'Content-Type': 'application/json',
      ...(opsi.headers || {}),
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const respon = await fetch(`${BASIS_URL}${alamat}`, {
      ...opsi,
      headers,
    });

    const dataJson = await respon.json();
    return dataJson;
  } catch (galat) {
    console.error(`Kendala saat menghubungi endpoint ${alamat}:`, galat);
    return {
      sukses: false,
      pesan: 'Tidak dapat terhubung ke server backend SD Qita. Silakan periksa jaringan Anda.',
    };
  }
}

// 1. Mengambil data profil siswa & orang tua/wali (beserta daftar anak terhubung)
export async function ambilProfilSiswaApi(nomorRegistrasi) {
  return mintaDataSiswa(`/profil/${encodeURIComponent(nomorRegistrasi)}`);
}

// 2. Memperbarui profil orang tua / wali
export async function perbaruiProfilOrangTuaApi(nomorRegistrasi, dataProfil) {
  return mintaDataSiswa(`/profil/${encodeURIComponent(nomorRegistrasi)}`, {
    method: 'PUT',
    body: JSON.stringify(dataProfil),
  });
}

// 3. Mengambil ringkasan dashboard (4 kartu metrik, status tagihan, recent bills & trx)
export async function ambilRingkasanDasborSiswaApi(nomorRegistrasi, tahunAjaran = '') {
  const qs = tahunAjaran && tahunAjaran !== 'semua'
    ? `?tahun_ajaran=${encodeURIComponent(tahunAjaran)}`
    : '';
  return mintaDataSiswa(`/ringkasan/${encodeURIComponent(nomorRegistrasi)}${qs}`);
}

// 4. Mengambil daftar seluruh tagihan siswa dengan filter
export async function ambilDaftarTagihanSiswaApi(nomorRegistrasi, filter = {}) {
  const query = new URLSearchParams();
  if (filter.tahun_ajaran && filter.tahun_ajaran !== 'semua') query.append('tahun_ajaran', filter.tahun_ajaran);
  if (filter.bulan && filter.bulan !== 'semua') query.append('bulan', filter.bulan);
  if (filter.tahun && filter.tahun !== 'semua') query.append('tahun', filter.tahun);
  if (filter.kategori && filter.kategori !== 'semua') query.append('kategori', filter.kategori);
  if (filter.status && filter.status !== 'semua') query.append('status', filter.status);

  const qs = query.toString() ? `?${query.toString()}` : '';
  return mintaDataSiswa(`/tagihan/${encodeURIComponent(nomorRegistrasi)}${qs}`);
}

// 5. Mengambil rincian 1 tagihan tertentu
export async function ambilRincianTagihanSiswaApi(nomorTagihan) {
  return mintaDataSiswa(`/tagihan/rincian/${encodeURIComponent(nomorTagihan)}`);
}

// 6. Membuat sesi transaksi pembayaran tagihan via Midtrans (Core API VA / QRIS)
export async function buatTransaksiPembayaranTagihanApi(nomorTagihan, nomorRegistrasi, metodePembayaran, channel = 'bca') {
  return mintaDataSiswa('/pembayaran/buat-transaksi', {
    method: 'POST',
    body: JSON.stringify({
      nomorTagihan,
      nomorRegistrasi,
      metodePembayaran,
      channel,
    }),
  });
}

// 6b. Simulasi pembayaran tagihan Midtrans (Sandbox / Demo verification)
export async function simulasiBayarTagihanApi(nomorTransaksi) {
  return mintaDataSiswa('/pembayaran/simulasi-bayar', {
    method: 'POST',
    body: JSON.stringify({ nomorTransaksi }),
  });
}

// 6c. Cek status pembayaran tagihan
export async function cekStatusPembayaranTagihanApi(nomorTransaksi) {
  return mintaDataSiswa('/pembayaran/cek-status', {
    method: 'POST',
    body: JSON.stringify({ nomorTransaksi }),
  });
}

// 7. Melakukan pembayaran tagihan menggunakan saldo tabungan
export async function bayarTagihanDenganTabunganApi(nomorTagihan, nomorRegistrasi) {
  return mintaDataSiswa('/pembayaran/bayar-dengan-tabungan', {
    method: 'POST',
    body: JSON.stringify({
      nomorTagihan,
      nomorRegistrasi,
    }),
  });
}

// 8. Mengambil seluruh riwayat transaksi pembayaran tagihan
export async function ambilRiwayatTransaksiSiswaApi(nomorRegistrasi, filter = {}) {
  const query = new URLSearchParams();
  if (filter.cari) query.append('cari', filter.cari);
  if (filter.status) query.append('status', filter.status);
  if (filter.kategori) query.append('kategori', filter.kategori);
  if (filter.bulan) query.append('bulan', filter.bulan);
  if (filter.tahun) query.append('tahun', filter.tahun);

  const qs = query.toString() ? `?${query.toString()}` : '';
  return mintaDataSiswa(`/transaksi/${encodeURIComponent(nomorRegistrasi)}${qs}`);
}

// 9. Mengambil laporan rekapitulasi pembayaran siswa dan grafik
export async function ambilLaporanPembayaranSiswaApi(nomorRegistrasi, tahun = 2026) {
  return mintaDataSiswa(`/laporan/${encodeURIComponent(nomorRegistrasi)}?tahun=${tahun}`);
}

// 10. Mengambil data saldo & riwayat transaksi tabungan siswa
export async function ambilDataTabunganSiswaApi(nomorRegistrasi) {
  return mintaDataSiswa(`/tabungan/${encodeURIComponent(nomorRegistrasi)}`);
}

// 11. Menambahkan saldo tabungan siswa (Top Up manual/tunai jika ada)
export async function tambahSaldoTabunganSiswaApi(nomorRegistrasi, nominal, metode, keterangan) {
  return mintaDataSiswa('/tabungan/tambah-saldo', {
    method: 'POST',
    body: JSON.stringify({
      nomorRegistrasi,
      nominal,
      metode,
      keterangan,
    }),
  });
}

// 12. Membuat sesi Top Up Tabungan via Midtrans (Core API VA / QRIS)
export async function buatTopupTabunganMidtransApi(nomorRegistrasi, nominal, channel = 'bca') {
  return mintaDataSiswa('/tabungan/topup-midtrans', {
    method: 'POST',
    body: JSON.stringify({
      nomorRegistrasi,
      nominal,
      channel,
    }),
  });
}

// 13. Cek & verifikasi otomatis status Top Up Tabungan Midtrans
export async function cekStatusTopupTabunganMidtransApi(nomorTransaksi) {
  return mintaDataSiswa('/tabungan/cek-status-topup', {
    method: 'POST',
    body: JSON.stringify({ nomorTransaksi }),
  });
}


