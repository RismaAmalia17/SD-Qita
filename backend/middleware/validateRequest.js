/**
 * Middleware validasi input pada lapisan Express.js sebelum diteruskan ke Laravel/PHP.
 */

export function validateLoginInput(req, res, next) {
  const identitas = String(
    req.body?.identitas ??
      req.body?.email ??
      req.body?.nama_pengguna ??
      req.body?.nomor_registrasi ??
      ''
  ).trim();
  const kataSandi = String(req.body?.kata_sandi ?? req.body?.password ?? '').trim();

  if (!identitas || !kataSandi) {
    return res.status(400).json({
      sukses: false,
      pesan: 'Email / Nama Pengguna / No. Registrasi dan Kata Sandi wajib diisi.',
    });
  }

  return next();
}

export function validateTestimoniInput(req, res, next) {
  const nama = String(req.body?.nama_pengirim ?? '').trim();
  const kategori = String(req.body?.kategori_pengirim ?? '').trim();
  const isi = String(req.body?.isi_testimoni ?? '').trim();
  const allowedKategori = ['Orang Tua/Wali', 'Alumni', 'Pengunjung'];

  if (nama.length < 2) {
    return res.status(422).json({
      sukses: false,
      pesan: nama.length === 0 ? 'Nama pengirim testimoni wajib diisi.' : 'Nama pengirim minimal 2 karakter.',
    });
  }

  if (!allowedKategori.includes(kategori)) {
    return res.status(422).json({
      sukses: false,
      pesan: 'Kategori pengirim harus berupa Orang Tua/Wali, Alumni, atau Pengunjung.',
    });
  }

  if (isi.length < 10) {
    return res.status(422).json({
      sukses: false,
      pesan: isi.length === 0 ? 'Isi testimoni wajib diisi.' : 'Isi testimoni minimal 10 karakter.',
    });
  }

  return next();
}

export function validatePendaftaranInput(req, res, next) {
  const namaAnak = String(req.body?.nama_lengkap_anak ?? '').trim();
  const namaOrtu = String(req.body?.nama_orang_tua_wali ?? '').trim();

  if (!namaAnak || !namaOrtu) {
    return res.status(422).json({
      sukses: false,
      pesan: 'Nama lengkap anak dan nama orang tua/wali wajib diisi.',
    });
  }

  const batasDokumenByte = 3 * 1024 * 1024;
  const daftarDokumen = [
    { key: 'dokumen_kk', label: 'Kartu Keluarga (KK)' },
    { key: 'dokumen_akta', label: 'Akta Kelahiran' },
    { key: 'dokumen_foto', label: 'Pasfoto Calon Siswa' },
    { key: 'dokumen_ijazah_tk', label: 'Ijazah / Surat Keterangan TK' },
  ];

  for (const dok of daftarDokumen) {
    const rawVal = req.body?.[dok.key];
    if (rawVal === undefined || rawVal === null || rawVal === '') {
      continue;
    }

    const teks = String(rawVal).trim();
    const match = teks.match(/^data:(image\/(?:jpeg|jpg|png|webp)|application\/pdf);base64,([A-Za-z0-9+/=\s]+)$/i);
    if (!match) {
      return res.status(422).json({
        sukses: false,
        pesan: `Format berkas ${dok.label} tidak didukung. Gunakan gambar JPG, PNG, WEBP, atau PDF.`,
      });
    }

    const base64Bersih = match[2].replace(/\s+/g, '');
    const ukuranByte = Buffer.from(base64Bersih, 'base64').length;
    if (ukuranByte === 0) {
      return res.status(422).json({
        sukses: false,
        pesan: `Berkas ${dok.label} kosong atau rusak. Silakan pilih berkas lain.`,
      });
    }
    if (ukuranByte > batasDokumenByte) {
      return res.status(422).json({
        sukses: false,
        pesan: `Ukuran berkas ${dok.label} melebihi batas maksimal 3 MB. Silakan gunakan berkas yang lebih ringkas.`,
      });
    }
  }

  return next();
}

export function validatePesanKontakInput(req, res, next) {
  const nama = String(req.body?.nama_pengirim ?? '').trim();
  const isi = String(req.body?.isi_pesan ?? '').trim();
  const email = String(req.body?.email ?? '').trim();

  if (!nama || !isi) {
    return res.status(422).json({
      sukses: false,
      pesan: 'Nama pengirim dan isi pesan wajib diisi.',
    });
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(422).json({
      sukses: false,
      pesan: 'Format alamat email tidak valid.',
    });
  }

  return next();
}

export function validateStatusPendaftaranInput(req, res, next) {
  const status = String(req.body?.status_pendaftaran ?? '').trim();
  const allowedStatus = [
    'Menunggu Pembayaran',
    'Menunggu Verifikasi',
    'Diverifikasi',
    'Jadwal Wawancara',
    'Diterima',
    'Ditolak',
  ];

  if (!status || !allowedStatus.includes(status)) {
    return res.status(422).json({
      sukses: false,
      pesan:
        status.length === 0
          ? 'Status pendaftaran wajib diisi.'
          : 'Status pendaftaran tidak valid.',
    });
  }

  return next();
}
