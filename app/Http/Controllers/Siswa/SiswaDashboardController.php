<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\DataSiswaAktif;
use App\Models\PendaftaranSiswaBaru;
use App\Models\TabunganSiswa;
use App\Models\TagihanSiswa;
use App\Models\TransaksiPembayaranTagihan;
use App\Models\TransaksiTabunganSiswa;
use App\Services\MidtransService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class SiswaDashboardController extends Controller
{
    /**
     * Mengambil daftar anak yang memiliki relasi sah dengan akun yang sedang login.
     */
    private function ambilDaftarAnakSah(Request $request, ?string $fallbackNoReg = null): array
    {
        $payload = $request->attributes->get('jwt_payload', []);
        $peran = strtolower((string) ($payload['peran'] ?? $request->attributes->get('jwt_role', '')));

        $noRegToken = $payload['nomor_registrasi'] ?? $fallbackNoReg;
        $namaOrtuToken = trim((string) ($payload['nama_orang_tua'] ?? ''));

        // Jika admin, izinkan akses ke nomor registrasi yang diminta
        if ($peran === 'admin' && $fallbackNoReg) {
            $noRegToken = $fallbackNoReg;
        }

        // Cari data rujukan siswa dari akun login
        $siswaUtamaAktif = $noRegToken ? DataSiswaAktif::where('nomor_registrasi', $noRegToken)->first() : null;
        $siswaUtamaPpdb = $noRegToken ? PendaftaranSiswaBaru::where('nomor_registrasi', $noRegToken)->first() : null;

        $namaOrtu = $namaOrtuToken
            ?: ($siswaUtamaAktif->nama_orang_tua_wali ?? $siswaUtamaPpdb->nama_orang_tua_wali ?? '');
        $noWa = $siswaUtamaAktif->nomor_whatsapp ?? $siswaUtamaPpdb->nomor_whatsapp ?? '';

        $anakMap = [];

        $tambahkanKeMap = function ($noReg, $namaAnak, $namaOrtuVal, $program, $kelas, $tahunAjaran, $jalur, $gelombang, $kategoriInklusi) use (&$anakMap) {
            if (!$noReg) {
                return;
            }
            $existing = $anakMap[$noReg] ?? [];
            $anakMap[$noReg] = [
                'nomor_registrasi' => $noReg,
                'nama_lengkap_anak' => $namaAnak ?: ($existing['nama_lengkap_anak'] ?? 'Siswa SD Qita'),
                'nama_lengkap' => $namaAnak ?: ($existing['nama_lengkap'] ?? 'Siswa SD Qita'),
                'nama_orang_tua_wali' => $namaOrtuVal ?: ($existing['nama_orang_tua_wali'] ?? ''),
                'pilihan_program' => $program ?: ($existing['pilihan_program'] ?? 'Reguler'),
                'kelas' => $kelas ?: ($existing['kelas'] ?? 'Calon Siswa (PPDB)'),
                'tahun_ajaran' => $tahunAjaran ?: ($existing['tahun_ajaran'] ?? '2026/2027'),
                'jalur_pendaftaran' => $jalur ?: ($existing['jalur_pendaftaran'] ?? 'Reguler'),
                'gelombang_pendaftaran' => $gelombang ?: ($existing['gelombang_pendaftaran'] ?? 'Gelombang 1'),
                'kategori_pendampingan' => $kategoriInklusi ?: ($existing['kategori_pendampingan'] ?? null),
            ];
        };

        // 1. Selalu masukkan siswa utama dari nomor registrasi akun login
        if ($siswaUtamaPpdb) {
            $tambahkanKeMap(
                $siswaUtamaPpdb->nomor_registrasi,
                $siswaUtamaPpdb->nama_lengkap_anak,
                $siswaUtamaPpdb->nama_orang_tua_wali,
                $siswaUtamaPpdb->pilihan_program,
                null,
                null,
                $siswaUtamaPpdb->jalur_pendaftaran,
                $siswaUtamaPpdb->gelombang_pendaftaran,
                $siswaUtamaPpdb->kategori_pendampingan
            );
        }
        if ($siswaUtamaAktif) {
            $tambahkanKeMap(
                $siswaUtamaAktif->nomor_registrasi,
                $siswaUtamaAktif->nama_lengkap,
                $siswaUtamaAktif->nama_orang_tua_wali,
                $siswaUtamaAktif->program,
                $siswaUtamaAktif->kelas,
                $siswaUtamaAktif->tahun_ajaran,
                $siswaUtamaAktif->jalur_pendaftaran,
                $siswaUtamaAktif->gelombang_pendaftaran,
                $siswaUtamaAktif->kategori_pendampingan
            );
        }

        // 2. Cari saudara kandung / anak lain dengan nama orang tua DAN nomor WA yang sama
        if ($namaOrtu !== '') {
            $qAktif = DataSiswaAktif::whereRaw('LOWER(TRIM(nama_orang_tua_wali)) = ?', [mb_strtolower($namaOrtu)]);
            if ($noWa !== '') {
                $qAktif->where('nomor_whatsapp', $noWa);
            }
            foreach ($qAktif->get() as $s) {
                $tambahkanKeMap(
                    $s->nomor_registrasi,
                    $s->nama_lengkap,
                    $s->nama_orang_tua_wali,
                    $s->program,
                    $s->kelas,
                    $s->tahun_ajaran,
                    $s->jalur_pendaftaran,
                    $s->gelombang_pendaftaran,
                    $s->kategori_pendampingan
                );
            }

            $qPpdb = PendaftaranSiswaBaru::whereRaw('LOWER(TRIM(nama_orang_tua_wali)) = ?', [mb_strtolower($namaOrtu)]);
            if ($noWa !== '') {
                $qPpdb->where('nomor_whatsapp', $noWa);
            }
            foreach ($qPpdb->get() as $p) {
                $tambahkanKeMap(
                    $p->nomor_registrasi,
                    $p->nama_lengkap_anak,
                    $p->nama_orang_tua_wali,
                    $p->pilihan_program,
                    null,
                    null,
                    $p->jalur_pendaftaran,
                    $p->gelombang_pendaftaran,
                    $p->kategori_pendampingan
                );
            }
        }

        return array_values($anakMap);
    }

    /**
     * Memastikan orang tua hanya mengakses data siswa yang memiliki relasi resmi dengan akunnya.
     */
    private function pastikanAksesSiswaSah(Request $request, string $nomorRegistrasi): array
    {
        $payload = $request->attributes->get('jwt_payload', []);
        $peran = strtolower((string) ($payload['peran'] ?? $request->attributes->get('jwt_role', '')));

        $daftarAnak = $this->ambilDaftarAnakSah($request, $nomorRegistrasi);
        $noRegSah = array_column($daftarAnak, 'nomor_registrasi');

        if ($peran !== 'admin' && !empty($payload['nomor_registrasi']) && !in_array($nomorRegistrasi, $noRegSah, true)) {
            return [false, $daftarAnak];
        }

        return [true, $daftarAnak];
    }

    /**
     * Menentukan tahun ajaran efektif dari sebuah record tagihan (termasuk tagihan lama yg kolom tahun_ajaran = null).
     */
    private function resolveTahunAjaranTagihan(TagihanSiswa $tagihan, string $defaultTa = '2026/2027'): string
    {
        if (!empty($tagihan->tahun_ajaran)) {
            return (string) $tagihan->tahun_ajaran;
        }
        if (!empty($tagihan->judul_tagihan) && preg_match('/\b(20\d{2}\/20\d{2})\b/', (string) $tagihan->judul_tagihan, $m)) {
            return $m[1];
        }
        return $defaultTa;
    }

    /**
     * Menghitung nominal terbayar terverifikasi secara konsisten (tidak menghitung transaksi Menunggu Pembayaran).
     */
    private function hitungNominalTerbayarTagihan(TagihanSiswa $tagihan): float
    {
        return (float) max(0, min((float) $tagihan->nominal, (float) $tagihan->nominal_terbayar));
    }

    public function ambilProfil(Request $request, $nomorRegistrasi)
    {
        try {
            [$diizinkan, $daftarAnak] = $this->pastikanAksesSiswaSah($request, $nomorRegistrasi);
            if (!$diizinkan) {
                return response()->json([
                    'sukses' => false,
                    'pesan' => 'Akses ditolak. Anda tidak memiliki relasi sah dengan siswa tersebut.',
                ], 403);
            }

            $siswaAktif = DataSiswaAktif::where('nomor_registrasi', $nomorRegistrasi)->first();
            $pendaftar = PendaftaranSiswaBaru::where('nomor_registrasi', $nomorRegistrasi)->first();

            if (!$siswaAktif && !$pendaftar) {
                return response()->json(['sukses' => false, 'pesan' => 'Data siswa tidak ditemukan.'], 404);
            }

            $tahunAjaranTagihanTerbaru = TagihanSiswa::where('nomor_registrasi', $nomorRegistrasi)
                ->whereNotNull('tahun_ajaran')
                ->orderBy('tahun_ajaran', 'desc')
                ->value('tahun_ajaran');

            $profilGabungan = [
                'id' => $siswaAktif->id ?? $pendaftar->id,
                'nomor_registrasi' => $nomorRegistrasi,
                'nisn' => $siswaAktif->nisn ?? null,
                'nama_lengkap' => $siswaAktif->nama_lengkap ?? $pendaftar->nama_lengkap_anak,
                'nama_lengkap_anak' => $siswaAktif->nama_lengkap ?? $pendaftar->nama_lengkap_anak,
                'nama_panggilan' => $siswaAktif->nama_panggilan ?? $pendaftar->nama_panggilan ?? null,
                'jenis_kelamin' => $siswaAktif->jenis_kelamin ?? $pendaftar->jenis_kelamin ?? null,
                'kelas' => $siswaAktif->kelas ?? 'Calon Siswa (PPDB)',
                'pilihan_program' => $siswaAktif->program ?? $pendaftar->pilihan_program ?? 'Reguler',
                'program' => $siswaAktif->program ?? $pendaftar->pilihan_program ?? 'Reguler',
                'jalur_pendaftaran' => $siswaAktif->jalur_pendaftaran ?? $pendaftar->jalur_pendaftaran ?? 'Reguler',
                'gelombang_pendaftaran' => $siswaAktif->gelombang_pendaftaran ?? $pendaftar->gelombang_pendaftaran ?? 'Gelombang 1',
                'kategori_pendampingan' => $siswaAktif->kategori_pendampingan ?? $pendaftar->kategori_pendampingan ?? null,
                'tahun_ajaran' => $tahunAjaranTagihanTerbaru ?: ($siswaAktif->tahun_ajaran ?? '2026/2027'),
                'nama_orang_tua_wali' => $siswaAktif->nama_orang_tua_wali ?? $pendaftar->nama_orang_tua_wali ?? '',
                'nama_ayah' => $pendaftar->nama_ayah ?? '',
                'pekerjaan_ayah' => $pendaftar->pekerjaan_ayah ?? '',
                'nama_ibu' => $pendaftar->nama_ibu ?? '',
                'pekerjaan_ibu' => $pendaftar->pekerjaan_ibu ?? '',
                'nomor_whatsapp' => $siswaAktif->nomor_whatsapp ?? $pendaftar->nomor_whatsapp ?? '',
                'alamat_domisili' => $siswaAktif->alamat ?? $pendaftar->alamat_domisili ?? '',
                'status_siswa' => $siswaAktif->status_siswa ?? ($pendaftar->status_pendaftaran ?? 'Aktif'),
                'wawancara' => \App\Models\JadwalWawancaraSiswa::where('nomor_registrasi', $nomorRegistrasi)
                    ->orderByDesc('id')
                    ->first(['tanggal_wawancara', 'waktu_mulai', 'lokasi_ruangan', 'pewawancara', 'status', 'hasil_wawancara', 'catatan_hasil']),
            ];

            return response()->json([
                'sukses' => true,
                'data' => [
                    'siswa' => $profilGabungan,
                    'daftar_anak' => $daftarAnak,
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => $e->getMessage()], 500);
        }
    }

    public function perbaruiProfil(Request $request, $nomorRegistrasi)
    {
        try {
            [$diizinkan] = $this->pastikanAksesSiswaSah($request, $nomorRegistrasi);
            if (!$diizinkan) {
                return response()->json(['sukses' => false, 'pesan' => 'Akses ditolak.'], 403);
            }

            $pendaftar = PendaftaranSiswaBaru::where('nomor_registrasi', $nomorRegistrasi)->first();
            $siswaAktif = DataSiswaAktif::where('nomor_registrasi', $nomorRegistrasi)->first();

            if (!$pendaftar && !$siswaAktif) {
                return response()->json(['sukses' => false, 'pesan' => 'Data siswa tidak ditemukan.'], 404);
            }

            if ($pendaftar) {
                $pendaftar->update($request->only([
                    'nama_orang_tua_wali',
                    'nama_ayah',
                    'pekerjaan_ayah',
                    'nama_ibu',
                    'pekerjaan_ibu',
                    'nomor_whatsapp',
                    'alamat_domisili',
                ]));
            }

            if ($siswaAktif) {
                $updateAktif = [];
                if ($request->filled('nama_orang_tua_wali')) $updateAktif['nama_orang_tua_wali'] = $request->nama_orang_tua_wali;
                if ($request->filled('nomor_whatsapp')) $updateAktif['nomor_whatsapp'] = $request->nomor_whatsapp;
                if ($request->filled('alamat_domisili')) $updateAktif['alamat'] = $request->alamat_domisili;
                if (!empty($updateAktif)) {
                    $siswaAktif->update($updateAktif);
                }
            }

            return response()->json([
                'sukses' => true,
                'pesan' => 'Profil orang tua/wali berhasil diperbarui.',
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memperbarui profil: ' . $e->getMessage()], 500);
        }
    }

    public function ambilLaporan(Request $request, $nomorRegistrasi)
    {
        try {
            [$diizinkan] = $this->pastikanAksesSiswaSah($request, $nomorRegistrasi);
            if (!$diizinkan) {
                return response()->json(['sukses' => false, 'pesan' => 'Akses ditolak.'], 403);
            }

            $semuaTagihan = TagihanSiswa::where('nomor_registrasi', $nomorRegistrasi)->get();

            $totalTagihan = (float) $semuaTagihan->sum('nominal');
            $totalTerbayar = (float) $semuaTagihan->sum(fn ($t) => $this->hitungNominalTerbayarTagihan($t));
            $sisaBelumDibayar = max(0, $totalTagihan - $totalTerbayar);
            $jumlahLunas = $semuaTagihan->where('status', 'Lunas')->count();

            $namaBulanSingkat = [1 => 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
            $grafikBulanan = [];
            for ($m = 1; $m <= 12; $m++) {
                $tagihanBulan = $semuaTagihan->where('periode_bulan', $m);
                $grafikBulanan[] = [
                    'bulan_angka' => $m,
                    'label' => $namaBulanSingkat[$m],
                    'tagihan' => (float) $tagihanBulan->sum('nominal'),
                    'terbayar' => (float) $tagihanBulan->sum(fn ($t) => $this->hitungNominalTerbayarTagihan($t)),
                ];
            }

            $perKategori = $semuaTagihan->groupBy('kategori')->map(function ($items, $kat) {
                return [
                    'kategori' => $kat ?: 'Lainnya',
                    'total_nominal' => (float) $items->sum('nominal'),
                    'total_terbayar' => (float) $items->sum(fn ($t) => $this->hitungNominalTerbayarTagihan($t)),
                ];
            })->values();

            return response()->json([
                'sukses' => true,
                'data' => [
                    'ringkasan' => [
                        'total_tagihan' => $totalTagihan,
                        'total_pembayaran' => $totalTerbayar,
                        'sisa_belum_dibayar' => $sisaBelumDibayar,
                        'jumlah_lunas' => $jumlahLunas,
                    ],
                    'grafik_bulanan' => $grafikBulanan,
                    'per_kategori' => $perKategori,
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat laporan: ' . $e->getMessage()], 500);
        }
    }

    public function ambilRingkasan(Request $request, $nomorRegistrasi)
    {
        try {
            [$diizinkan] = $this->pastikanAksesSiswaSah($request, $nomorRegistrasi);
            if (!$diizinkan) {
                return response()->json(['sukses' => false, 'pesan' => 'Akses ditolak.'], 403);
            }

            $siswa = DataSiswaAktif::where('nomor_registrasi', $nomorRegistrasi)->first();
            $defaultTa = $siswa->tahun_ajaran ?? '2026/2027';

            // Rekonsiliasi otomatis transaksi tagihan Midtrans yang masih Menunggu Pembayaran
            $pendingTagihan = TransaksiPembayaranTagihan::where('nomor_registrasi', $nomorRegistrasi)
                ->where('status_transaksi', 'Menunggu Pembayaran')
                ->whereNotNull('midtrans_order_id')
                ->orderByDesc('id')
                ->limit(3)
                ->get();
            if ($pendingTagihan->isNotEmpty()) {
                $midtrans = app(MidtransService::class);
                foreach ($pendingTagihan as $pt) {
                    $cek = $midtrans->cekStatusTransaksi((string) $pt->midtrans_order_id);
                    if ($cek['sukses'] ?? false) {
                        $midtrans->terapkanStatusKeTransaksiTagihan((string) $pt->midtrans_order_id, $cek['data'] ?? []);
                    }
                }
            }

            $semuaTagihan = TagihanSiswa::where('nomor_registrasi', $nomorRegistrasi)
                ->orderByRaw('COALESCE(tanggal_penerbitan, DATE(dibuat_pada)) DESC')
                ->orderBy('id', 'desc')
                ->get()
                ->map(function ($t) use ($defaultTa) {
                    $t->tahun_ajaran_efektif = $this->resolveTahunAjaranTagihan($t, $defaultTa);
                    $t->sisa_bayar = max(0, (float) $t->nominal - $this->hitungNominalTerbayarTagihan($t));
                    return $t;
                });

            $tahunTersedia = $semuaTagihan->pluck('tahun_ajaran_efektif')
                ->filter()
                ->unique()
                ->sortDesc()
                ->values()
                ->all();

            $filterTa = trim((string) $request->input('tahun_ajaran', ''));
            $tagihan = ($filterTa !== '' && strtolower($filterTa) !== 'semua')
                ? $semuaTagihan->where('tahun_ajaran_efektif', $filterTa)->values()
                : $semuaTagihan;

            $tabungan = TabunganSiswa::where('nomor_registrasi', $nomorRegistrasi)->first();
            $transaksi = TransaksiPembayaranTagihan::with('tagihan')
                ->where('nomor_registrasi', $nomorRegistrasi)
                ->where('status_transaksi', 'Berhasil')
                ->orderBy('dibayar_pada', 'desc')
                ->orderBy('dibuat_pada', 'desc')
                ->limit(5)
                ->get()
                ->map(function ($trx) {
                    $trx->judul_tagihan = $trx->tagihan->judul_tagihan ?? null;
                    $trx->kategori = $trx->tagihan->kategori ?? null;
                    $trx->komponen_biaya = $trx->tagihan->komponen_biaya ?? null;
                    $trx->tahun_ajaran = $trx->tagihan->tahun_ajaran ?? null;
                    return $trx;
                });

            $totalTagihan = (float) $tagihan->sum('nominal');
            $totalTerbayar = (float) $tagihan->sum(fn ($t) => $this->hitungNominalTerbayarTagihan($t));
            $sisaTagihan = max(0, $totalTagihan - $totalTerbayar);
            $saldoTabungan = $tabungan ? (float) $tabungan->saldo : 0;
            $jumlahBelumLunas = $tagihan->where('status', '!=', 'Lunas')->count();

            $tagihanPerluDibayar = $tagihan->where('status', '!=', 'Lunas')->values()->take(5);

            return response()->json([
                'sukses' => true,
                'data' => [
                    'kartu_metrik' => [
                        'total_tagihan' => $totalTagihan,
                        'sudah_dibayar' => $totalTerbayar,
                        'belum_dibayar' => $sisaTagihan,
                        'saldo_tabungan' => $saldoTabungan,
                    ],
                    'status_pembayaran_overview' => [
                        'tagihan_belum_lunas' => $jumlahBelumLunas,
                        'total_item' => $tagihan->count(),
                    ],
                    'tahun_ajaran_tersedia' => $tahunTersedia,
                    'tahun_ajaran_aktif' => ($filterTa !== '' && strtolower($filterTa) !== 'semua')
                        ? $filterTa
                        : ($tahunTersedia[0] ?? $defaultTa),
                    'tagihan_terbaru' => $tagihanPerluDibayar,
                    'transaksi_terbaru' => $transaksi,
                ],
                // Kompatibilitas struktur ringkasan
                'ringkasan' => [
                    'total_tagihan' => $totalTagihan,
                    'total_terbayar' => $totalTerbayar,
                    'sisa_tagihan' => $sisaTagihan,
                    'saldo_tabungan' => $saldoTabungan,
                    'tagihan_belum_lunas' => $jumlahBelumLunas,
                ],
                'tagihan_terbaru' => $tagihanPerluDibayar,
                'transaksi_terbaru' => $transaksi,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => $e->getMessage()], 500);
        }
    }

    public function ambilDaftarTagihan(Request $request, $nomorRegistrasi)
    {
        try {
            [$diizinkan] = $this->pastikanAksesSiswaSah($request, $nomorRegistrasi);
            if (!$diizinkan) {
                return response()->json(['sukses' => false, 'pesan' => 'Akses ditolak.'], 403);
            }

            $siswa = DataSiswaAktif::where('nomor_registrasi', $nomorRegistrasi)->first();
            $defaultTa = $siswa->tahun_ajaran ?? '2026/2027';

            // Rekonsiliasi otomatis transaksi tagihan Midtrans yang masih Menunggu Pembayaran
            $pendingTagihan = TransaksiPembayaranTagihan::where('nomor_registrasi', $nomorRegistrasi)
                ->where('status_transaksi', 'Menunggu Pembayaran')
                ->whereNotNull('midtrans_order_id')
                ->orderByDesc('id')
                ->limit(3)
                ->get();
            if ($pendingTagihan->isNotEmpty()) {
                $midtrans = app(MidtransService::class);
                foreach ($pendingTagihan as $pt) {
                    $cek = $midtrans->cekStatusTransaksi((string) $pt->midtrans_order_id);
                    if ($cek['sukses'] ?? false) {
                        $midtrans->terapkanStatusKeTransaksiTagihan((string) $pt->midtrans_order_id, $cek['data'] ?? []);
                    }
                }
            }

            $semuaTagihan = TagihanSiswa::where('nomor_registrasi', $nomorRegistrasi)
                ->orderByRaw('COALESCE(tanggal_penerbitan, DATE(dibuat_pada)) DESC')
                ->orderBy('id', 'desc')
                ->get()
                ->map(function ($t) use ($defaultTa) {
                    $t->tahun_ajaran_efektif = $this->resolveTahunAjaranTagihan($t, $defaultTa);
                    if (empty($t->tahun_ajaran)) {
                        $t->tahun_ajaran = $t->tahun_ajaran_efektif;
                    }
                    $t->sisa_bayar = max(0, (float) $t->nominal - $this->hitungNominalTerbayarTagihan($t));
                    return $t;
                });

            $tahunAjaranTersedia = $semuaTagihan->pluck('tahun_ajaran_efektif')
                ->filter()
                ->unique()
                ->sortDesc()
                ->values()
                ->all();

            $kategoriTersedia = $semuaTagihan->pluck('kategori')
                ->filter()
                ->unique()
                ->values()
                ->all();

            $filtered = $semuaTagihan;

            $filterTa = trim((string) $request->input('tahun_ajaran', ''));
            if ($filterTa !== '' && strtolower($filterTa) !== 'semua') {
                $filtered = $filtered->where('tahun_ajaran_efektif', $filterTa);
            }

            $filterKategori = trim((string) $request->input('kategori', ''));
            if ($filterKategori !== '' && strtolower($filterKategori) !== 'semua') {
                $filtered = $filtered->where('kategori', $filterKategori);
            }

            $filterStatus = trim((string) $request->input('status', ''));
            if ($filterStatus !== '' && strtolower($filterStatus) !== 'semua') {
                $filtered = $filtered->where('status', $filterStatus);
            }

            $filterBulan = trim((string) $request->input('bulan', ''));
            if ($filterBulan !== '' && strtolower($filterBulan) !== 'semua') {
                $filtered = $filtered->where('periode_bulan', (int) $filterBulan);
            }

            $data = $filtered->values();

            $totalKewajiban = (float) $data->sum('nominal');
            $sudahDibayar = (float) $data->sum(fn ($t) => $this->hitungNominalTerbayarTagihan($t));
            $sisaTagihan = max(0, $totalKewajiban - $sudahDibayar);

            return response()->json([
                'sukses' => true,
                'total' => $data->count(),
                'data' => $data,
                'tahun_ajaran_tersedia' => $tahunAjaranTersedia,
                'kategori_tersedia' => $kategoriTersedia,
                'ringkasan' => [
                    'total_kewajiban' => $totalKewajiban,
                    'sudah_dibayar' => $sudahDibayar,
                    'sisa_tagihan' => $sisaTagihan,
                    'jumlah_semua' => $data->count(),
                    'jumlah_belum_lunas' => $data->where('status', 'Belum Lunas')->count(),
                    'jumlah_cicilan' => $data->where('status', 'Cicilan')->count(),
                    'jumlah_lunas' => $data->where('status', 'Lunas')->count(),
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => $e->getMessage()], 500);
        }
    }

    public function ambilRiwayatTransaksi(Request $request, $nomorRegistrasi)
    {
        try {
            [$diizinkan] = $this->pastikanAksesSiswaSah($request, $nomorRegistrasi);
            if (!$diizinkan) {
                return response()->json(['sukses' => false, 'pesan' => 'Akses ditolak.'], 403);
            }

            $q = TransaksiPembayaranTagihan::with('tagihan')
                ->where('nomor_registrasi', $nomorRegistrasi);

            if ($request->filled('status') && strtolower((string) $request->status) !== 'semua') {
                $q->where('status_transaksi', $request->status);
            }
            if ($request->filled('cari')) {
                $cari = '%' . trim((string) $request->cari) . '%';
                $q->where(function ($sub) use ($cari) {
                    $sub->where('nomor_transaksi', 'like', $cari)
                        ->orWhere('nomor_tagihan', 'like', $cari)
                        ->orWhere('keterangan', 'like', $cari)
                        ->orWhereHas('tagihan', function ($qt) use ($cari) {
                            $qt->where('judul_tagihan', 'like', $cari)
                               ->orWhere('kategori', 'like', $cari);
                        });
                });
            }

            $data = $q->orderBy('dibuat_pada', 'desc')->get()->map(function ($trx) {
                $trx->judul_tagihan = $trx->tagihan->judul_tagihan ?? null;
                $trx->kategori = $trx->tagihan->kategori ?? null;
                $trx->komponen_biaya = $trx->tagihan->komponen_biaya ?? null;
                $trx->tahun_ajaran = $trx->tagihan->tahun_ajaran ?? null;
                return $trx;
            });

            return response()->json(['sukses' => true, 'total' => $data->count(), 'data' => $data]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => $e->getMessage()], 500);
        }
    }

    public function ambilDataTabungan(Request $request, $nomorRegistrasi)
    {
        try {
            [$diizinkan] = $this->pastikanAksesSiswaSah($request, $nomorRegistrasi);
            if (!$diizinkan) {
                return response()->json(['sukses' => false, 'pesan' => 'Akses ditolak.'], 403);
            }

            // Rekonsiliasi otomatis top-up tabungan Midtrans yang masih Menunggu Pembayaran
            $pendingTopup = TransaksiTabunganSiswa::where('nomor_registrasi', $nomorRegistrasi)
                ->where('status', 'Menunggu Pembayaran')
                ->whereNotNull('midtrans_order_id')
                ->orderByDesc('id')
                ->limit(3)
                ->get();
            if ($pendingTopup->isNotEmpty()) {
                $midtrans = app(MidtransService::class);
                foreach ($pendingTopup as $pt) {
                    $cek = $midtrans->cekStatusTransaksi((string) $pt->midtrans_order_id);
                    if ($cek['sukses'] ?? false) {
                        $midtrans->terapkanStatusKeTransaksiTopup((string) $pt->midtrans_order_id, $cek['data'] ?? []);
                    }
                }
            }

            $tabungan = TabunganSiswa::firstOrCreate(
                ['nomor_registrasi' => $nomorRegistrasi],
                ['saldo' => 0, 'diperbarui_pada' => now()]
            );

            $mutasi = TransaksiTabunganSiswa::where('nomor_registrasi', $nomorRegistrasi)
                ->orderBy('dibuat_pada', 'desc')
                ->get();

            return response()->json([
                'sukses' => true,
                'data' => [
                    'saldo' => (float) $tabungan->saldo,
                    'riwayat' => $mutasi,
                ],
                'saldo' => (float) $tabungan->saldo,
                'mutasi' => $mutasi,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => $e->getMessage()], 500);
        }
    }

    public function bayarDenganTabungan(Request $request)
    {
        $noTagihan = trim((string) ($request->input('nomor_tagihan') ?? $request->input('nomorTagihan') ?? ''));
        $noReg = trim((string) ($request->input('nomor_registrasi') ?? $request->input('nomorRegistrasi') ?? ''));

        $validator = Validator::make([
            'nomor_tagihan' => $noTagihan,
            'nomor_registrasi' => $noReg,
            'nominal' => $request->input('nominal'),
        ], [
            'nomor_tagihan' => 'required|string|max:50',
            'nomor_registrasi' => 'required|string|max:30',
            'nominal' => 'nullable|numeric|min:1',
        ], [
            'nomor_tagihan.required' => 'Nomor tagihan wajib diisi.',
            'nomor_registrasi.required' => 'Nomor registrasi siswa wajib diisi.',
            'nominal.numeric' => 'Nominal pembayaran harus berupa angka.',
            'nominal.min' => 'Nominal pembayaran harus lebih besar dari Rp 0.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'sukses' => false,
                'pesan' => $validator->errors()->first(),
            ], 422);
        }

        [$diizinkan] = $this->pastikanAksesSiswaSah($request, $noReg);
        if (!$diizinkan) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Akses ditolak. Anda tidak memiliki relasi sah dengan siswa tersebut.',
            ], 403);
        }

        return DB::transaction(function () use ($request, $noTagihan, $noReg) {
            $tagihan = TagihanSiswa::where('nomor_tagihan', $noTagihan)->lockForUpdate()->first();
            if (!$tagihan) {
                return response()->json(['sukses' => false, 'pesan' => 'Tagihan tidak ditemukan.'], 404);
            }

            [$diizinkanTagihan] = $this->pastikanAksesSiswaSah($request, (string) $tagihan->nomor_registrasi);
            if (!$diizinkanTagihan || $tagihan->nomor_registrasi !== $noReg) {
                return response()->json([
                    'sukses' => false,
                    'pesan' => 'Akses ditolak. Tagihan ini bukan milik siswa tersebut.',
                ], 403);
            }

            if ($tagihan->status === 'Lunas') {
                return response()->json(['sukses' => false, 'pesan' => 'Tagihan ini sudah lunas.'], 400);
            }

            $sisaTagihan = max(0, (float) $tagihan->nominal - (float) $tagihan->nominal_terbayar);
            $nominalBayar = $request->filled('nominal') ? (float) $request->input('nominal') : $sisaTagihan;
            if ($nominalBayar <= 0) {
                return response()->json(['sukses' => false, 'pesan' => 'Nominal pembayaran harus lebih besar dari Rp 0.'], 422);
            }
            $nominalBayar = min($nominalBayar, $sisaTagihan);

            $tabungan = TabunganSiswa::where('nomor_registrasi', $noReg)->lockForUpdate()->first();
            if (!$tabungan || $tabungan->saldo < $nominalBayar) {
                return response()->json(['sukses' => false, 'pesan' => 'Saldo tabungan tidak mencukupi untuk pembayaran ini.'], 400);
            }

            $saldoSebelum = (float) $tabungan->saldo;
            $saldoSesudah = $saldoSebelum - $nominalBayar;

            $tabungan->saldo = $saldoSesudah;
            $tabungan->diperbarui_pada = now();
            $tabungan->save();

            $noTrx = 'TRX-TAB-' . date('YmdHis') . '-' . rand(100, 999);
            TransaksiTabunganSiswa::create([
                'nomor_transaksi' => $noTrx,
                'nomor_registrasi' => $noReg,
                'tipe_transaksi' => 'Penarikan',
                'nominal' => $nominalBayar,
                'saldo_sebelum' => $saldoSebelum,
                'saldo_sesudah' => $saldoSesudah,
                'keterangan' => 'Pembayaran tagihan ' . $tagihan->judul_tagihan,
                'metode' => 'Debet Tabungan Otomatis',
                'status' => 'Berhasil',
                'dibuat_pada' => now(),
            ]);

            $tagihan->nominal_terbayar += $nominalBayar;
            if ($tagihan->nominal_terbayar >= $tagihan->nominal) {
                $tagihan->status = 'Lunas';
            } else {
                $tagihan->status = 'Cicilan';
            }
            $tagihan->save();

            $noTrxTagihan = 'TRX-BYR-' . date('YmdHis') . '-' . rand(100, 999);
            TransaksiPembayaranTagihan::create([
                'nomor_transaksi' => $noTrxTagihan,
                'nomor_tagihan' => $noTagihan,
                'nomor_registrasi' => $noReg,
                'nominal' => $nominalBayar,
                'metode_pembayaran' => 'Tabungan Siswa',
                'status_transaksi' => 'Berhasil',
                'dibayar_pada' => now(),
                'keterangan' => $tagihan->judul_tagihan ?? 'Pembayaran via Tabungan Siswa',
            ]);

            app(MidtransService::class)->catatNotifikasiAdmin(
                'Pembayaran via Tabungan Siswa',
                'Pembayaran ' . ($tagihan->judul_tagihan ?? $noTagihan) . ' menggunakan saldo tabungan.',
                'bayar_tabungan',
                $noReg,
                $noTrxTagihan,
                (int) $nominalBayar
            );

            return response()->json([
                'sukses' => true,
                'pesan' => 'Pembayaran tagihan via saldo tabungan berhasil diproses.',
                'saldo_sisa' => $saldoSesudah,
            ]);
        });
    }

    public function simulasiBayarTagihan(Request $request)
    {
        return DB::transaction(function () use ($request) {
            $noTagihan = trim((string) ($request->input('nomor_tagihan') ?? $request->input('nomorTagihan') ?? ''));
            $noReg = trim((string) ($request->input('nomor_registrasi') ?? $request->input('nomorRegistrasi') ?? ''));

            if ($noTagihan === '') {
                return response()->json(['sukses' => false, 'pesan' => 'Nomor tagihan wajib diisi.'], 400);
            }

            if ($noReg !== '') {
                [$aksesReg] = $this->pastikanAksesSiswaSah($request, $noReg);
                if (!$aksesReg) {
                    return response()->json(['sukses' => false, 'pesan' => 'Akses ditolak. Anda tidak memiliki relasi sah dengan siswa tersebut.'], 403);
                }
            }

            $tagihan = TagihanSiswa::where('nomor_tagihan', $noTagihan)->lockForUpdate()->first();
            if (!$tagihan) {
                return response()->json(['sukses' => false, 'pesan' => 'Tagihan tidak ditemukan.'], 404);
            }

            [$diizinkan] = $this->pastikanAksesSiswaSah($request, (string) $tagihan->nomor_registrasi);
            if (!$diizinkan) {
                return response()->json(['sukses' => false, 'pesan' => 'Akses ditolak. Tagihan ini bukan milik siswa pada akun Anda.'], 403);
            }

            if ($noReg !== '' && $tagihan->nomor_registrasi !== $noReg) {
                return response()->json(['sukses' => false, 'pesan' => 'Tagihan ini bukan milik nomor registrasi tersebut.'], 403);
            }

            if ($tagihan->status === 'Lunas') {
                return response()->json(['sukses' => false, 'pesan' => 'Tagihan ini sudah lunas.'], 400);
            }

            $sisaTagihan = max(0, (float) $tagihan->nominal - (float) $tagihan->nominal_terbayar);
            $nominalBayar = $request->filled('nominal') ? (float) $request->input('nominal') : $sisaTagihan;
            if ($nominalBayar <= 0) {
                return response()->json(['sukses' => false, 'pesan' => 'Nominal pembayaran harus lebih besar dari Rp 0.'], 422);
            }
            $nominalBayar = min($nominalBayar, $sisaTagihan);

            $tagihan->nominal_terbayar += $nominalBayar;
            if ($tagihan->nominal_terbayar >= $tagihan->nominal) {
                $tagihan->status = 'Lunas';
            } else {
                $tagihan->status = 'Cicilan';
            }
            $tagihan->save();

            $noTrx = 'TRX-SIM-' . date('YmdHis') . '-' . rand(100, 999);
            TransaksiPembayaranTagihan::create([
                'nomor_transaksi' => $noTrx,
                'nomor_tagihan' => $noTagihan,
                'nomor_registrasi' => $tagihan->nomor_registrasi,
                'nominal' => $nominalBayar,
                'metode_pembayaran' => $request->metode_pembayaran ?: 'Midtrans QRIS (Simulasi)',
                'status_transaksi' => 'Berhasil',
                'dibayar_pada' => now(),
                'keterangan' => 'Pembayaran berhasil dikonfirmasi.',
            ]);

            return response()->json(['sukses' => true, 'pesan' => 'Pembayaran simulasi berhasil diverifikasi.']);
        });
    }

    /**
     * Membuat transaksi pembayaran tagihan via Midtrans Core API (VA / QRIS / Mandiri / Permata).
     * Endpoint: POST /api/siswa/pembayaran/buat-transaksi
     */
    public function buatTransaksiPembayaran(Request $request)
    {
        try {
            $noTagihan = $request->input('nomorTagihan') ?? $request->input('nomor_tagihan');
            $noReg = $request->input('nomorRegistrasi') ?? $request->input('nomor_registrasi');
            $channel = strtolower(trim((string) ($request->input('channel') ?? 'bca')));

            if (!$noTagihan || !$noReg) {
                return response()->json(['sukses' => false, 'pesan' => 'Nomor tagihan dan nomor registrasi wajib diisi.'], 400);
            }

            // Validasi akses orang tua terhadap siswa
            [$diizinkan] = $this->pastikanAksesSiswaSah($request, (string) $noReg);
            if (!$diizinkan) {
                return response()->json(['sukses' => false, 'pesan' => 'Akses ditolak. Anda tidak memiliki relasi sah dengan siswa tersebut.'], 403);
            }

            // Ambil tagihan dan validasi
            $tagihan = TagihanSiswa::where('nomor_tagihan', $noTagihan)->first();
            if (!$tagihan) {
                return response()->json(['sukses' => false, 'pesan' => 'Tagihan tidak ditemukan.'], 404);
            }
            if ($tagihan->nomor_registrasi !== $noReg) {
                return response()->json(['sukses' => false, 'pesan' => 'Tagihan ini bukan milik siswa tersebut.'], 403);
            }
            if ($tagihan->status === 'Lunas') {
                return response()->json(['sukses' => false, 'pesan' => 'Tagihan ini sudah lunas.'], 400);
            }

            // Hitung sisa tagihan yang harus dibayar
            $sisaBayar = max(0, (int) $tagihan->nominal - (int) $tagihan->nominal_terbayar);
            if ($sisaBayar <= 0) {
                return response()->json(['sukses' => false, 'pesan' => 'Tagihan sudah terbayar penuh.'], 400);
            }

            // Cek apakah sudah ada transaksi pending untuk tagihan ini
            $trxPending = TransaksiPembayaranTagihan::where('nomor_tagihan', $noTagihan)
                ->where('status_transaksi', 'Menunggu Pembayaran')
                ->where('waktu_kedaluwarsa', '>', now())
                ->first();

            if ($trxPending) {
                // Kembalikan transaksi pending yang masih valid
                return response()->json([
                    'sukses' => true,
                    'pesan' => 'Transaksi pembayaran sebelumnya masih aktif.',
                    'data' => [
                        'nomor_transaksi' => $trxPending->nomor_transaksi,
                        'nomor_tagihan' => $trxPending->nomor_tagihan,
                        'channel' => $trxPending->midtrans_payment_type ?? $channel,
                        'metode_label' => MidtransService::CHANNEL_LABELS[$channel] ?? $channel,
                        'va_number' => $trxPending->va_number,
                        'biller_code' => $trxPending->biller_code,
                        'qr_url' => $trxPending->qr_url,
                        'nominal' => (int) $trxPending->nominal,
                        'waktu_kedaluwarsa' => $trxPending->waktu_kedaluwarsa,
                        'status_transaksi' => $trxPending->status_transaksi,
                    ],
                ]);
            }

            // Ambil identitas siswa untuk data pelanggan Midtrans
            $siswa = DataSiswaAktif::where('nomor_registrasi', $noReg)->first();
            $pendaftar = PendaftaranSiswaBaru::where('nomor_registrasi', $noReg)->first();
            $namaSiswa = $siswa->nama_lengkap ?? $pendaftar->nama_lengkap_anak ?? 'Siswa SD Qita';
            $namaOrtu = $siswa->nama_orang_tua_wali ?? $pendaftar->nama_orang_tua_wali ?? '';
            $noWa = $siswa->nomor_whatsapp ?? $pendaftar->nomor_whatsapp ?? '';

            // Buat Order ID unik
            $orderId = 'TAG-' . $noReg . '-' . date('YmdHis') . '-' . rand(100, 999);
            $noTrx = 'TRX-MT-' . date('YmdHis') . '-' . rand(1000, 9999);

            // Panggil Midtrans Core API
            $midtrans = app(MidtransService::class);
            $hasilCharge = $midtrans->chargeTagihan(
                $channel,
                $orderId,
                $sisaBayar,
                [
                    [
                        'id' => $noTagihan,
                        'price' => $sisaBayar,
                        'quantity' => 1,
                        'name' => substr($tagihan->judul_tagihan ?? 'Tagihan SD Qita', 0, 50),
                    ],
                ],
                [
                    'first_name' => $namaSiswa,
                    'last_name' => '',
                    'email' => strtolower(str_replace(' ', '', $noReg)) . '@sdqita.sch.id',
                    'phone' => $noWa ?: '08000000000',
                ]
            );

            if (!($hasilCharge['sukses'] ?? false)) {
                return response()->json([
                    'sukses' => false,
                    'pesan' => $hasilCharge['pesan'] ?? 'Gagal membuat transaksi Midtrans.',
                ], 502);
            }

            // Simpan transaksi ke database
            $trxBaru = TransaksiPembayaranTagihan::create([
                'nomor_transaksi' => $noTrx,
                'nomor_tagihan' => $noTagihan,
                'nomor_registrasi' => $noReg,
                'nominal' => $sisaBayar,
                'metode_pembayaran' => $hasilCharge['metode_label'] ?? MidtransService::CHANNEL_LABELS[$channel] ?? $channel,
                'status_transaksi' => 'Menunggu Pembayaran',
                'midtrans_order_id' => $orderId,
                'midtrans_transaction_id' => $hasilCharge['transaction_id'] ?? null,
                'midtrans_payment_type' => $hasilCharge['payment_type'] ?? null,
                'midtrans_transaction_status' => $hasilCharge['transaction_status'] ?? 'pending',
                'va_number' => $hasilCharge['va_number'] ?? null,
                'biller_code' => $hasilCharge['biller_code'] ?? null,
                'qr_url' => $hasilCharge['qr_url'] ?? null,
                'waktu_kedaluwarsa' => $hasilCharge['expiry_time'] ?? now()->addHours(24),
                'riwayat_notifikasi' => [],
                'keterangan' => $tagihan->judul_tagihan ?? ($tagihan->kategori ?? 'Pembayaran Tagihan'),
            ]);

            return response()->json([
                'sukses' => true,
                'pesan' => 'Transaksi pembayaran Midtrans berhasil dibuat.',
                'data' => [
                    'nomor_transaksi' => $trxBaru->nomor_transaksi,
                    'nomor_tagihan' => $trxBaru->nomor_tagihan,
                    'channel' => $channel,
                    'metode_label' => $hasilCharge['metode_label'] ?? $channel,
                    'va_number' => $trxBaru->va_number,
                    'biller_code' => $trxBaru->biller_code,
                    'qr_url' => $trxBaru->qr_url,
                    'nominal' => (int) $trxBaru->nominal,
                    'waktu_kedaluwarsa' => $trxBaru->waktu_kedaluwarsa,
                    'status_transaksi' => 'Menunggu Pembayaran',
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Kesalahan sistem: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Mengecek status pembayaran transaksi tagihan (polling dari frontend).
     * Endpoint: POST /api/siswa/pembayaran/cek-status
     */
    public function cekStatusPembayaran(Request $request)
    {
        try {
            $noTrx = $request->input('nomorTransaksi') ?? $request->input('nomor_transaksi');
            if (!$noTrx) {
                return response()->json(['sukses' => false, 'pesan' => 'Nomor transaksi wajib diisi.'], 400);
            }

            $trx = TransaksiPembayaranTagihan::where('nomor_transaksi', $noTrx)->first();
            if (!$trx) {
                return response()->json(['sukses' => false, 'pesan' => 'Transaksi tidak ditemukan.'], 404);
            }

            [$diizinkan] = $this->pastikanAksesSiswaSah($request, (string) $trx->nomor_registrasi);
            if (!$diizinkan) {
                return response()->json(['sukses' => false, 'pesan' => 'Akses ditolak.'], 403);
            }

            // Jika transaksi sudah selesai (Berhasil/Gagal/Kedaluwarsa), langsung kembalikan tanpa query Midtrans
            if (in_array($trx->status_transaksi, ['Berhasil', 'Gagal', 'Kedaluwarsa'])) {
                return response()->json([
                    'sukses' => true,
                    'data' => [
                        'nomor_transaksi' => $trx->nomor_transaksi,
                        'status_transaksi' => $trx->status_transaksi,
                        'lunas' => $trx->status_transaksi === 'Berhasil',
                        'va_number' => $trx->va_number,
                        'biller_code' => $trx->biller_code,
                        'qr_url' => $trx->qr_url,
                        'nominal' => (int) $trx->nominal,
                        'dibayar_pada' => $trx->dibayar_pada,
                    ],
                ]);
            }

            // Jika masih pending, cek ke Midtrans API untuk status terbaru
            if ($trx->midtrans_order_id) {
                $midtrans = app(MidtransService::class);
                $hasilCek = $midtrans->cekStatusTransaksi($trx->midtrans_order_id);

                if ($hasilCek['sukses'] ?? false) {
                    $dataMidtrans = $hasilCek['data'] ?? [];
                    // Terapkan status terbaru secara idempoten
                    $hasil = $midtrans->terapkanStatusKeTransaksiTagihan($trx->midtrans_order_id, $dataMidtrans);

                    // Reload data transaksi
                    $trx->refresh();
                }
            }

            return response()->json([
                'sukses' => true,
                'data' => [
                    'nomor_transaksi' => $trx->nomor_transaksi,
                    'status_transaksi' => $trx->status_transaksi,
                    'lunas' => $trx->status_transaksi === 'Berhasil',
                    'va_number' => $trx->va_number,
                    'biller_code' => $trx->biller_code,
                    'qr_url' => $trx->qr_url,
                    'nominal' => (int) $trx->nominal,
                    'dibayar_pada' => $trx->dibayar_pada,
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memeriksa status: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Membuat transaksi Top-Up Tabungan Siswa via Midtrans Core API.
     * Endpoint: POST /api/siswa/tabungan/topup-midtrans
     */
    public function buatTopupTabunganMidtrans(Request $request)
    {
        try {
            $noReg = $request->input('nomorRegistrasi') ?? $request->input('nomor_registrasi');
            $nominal = (int) $request->input('nominal', 0);
            $channel = strtolower(trim((string) ($request->input('channel') ?? 'bca')));

            if (!$noReg || $nominal < 10000) {
                return response()->json(['sukses' => false, 'pesan' => 'Nomor registrasi dan nominal minimal Rp 10.000 wajib diisi.'], 400);
            }

            [$diizinkan] = $this->pastikanAksesSiswaSah($request, (string) $noReg);
            if (!$diizinkan) {
                return response()->json(['sukses' => false, 'pesan' => 'Akses ditolak. Anda tidak memiliki relasi sah dengan siswa tersebut.'], 403);
            }

            $tabungan = TabunganSiswa::firstOrCreate(
                ['nomor_registrasi' => $noReg],
                ['saldo' => 0, 'diperbarui_pada' => now()]
            );

            $siswa = DataSiswaAktif::where('nomor_registrasi', $noReg)->first();
            $pendaftar = PendaftaranSiswaBaru::where('nomor_registrasi', $noReg)->first();
            $namaSiswa = $siswa->nama_lengkap ?? $pendaftar->nama_lengkap_anak ?? 'Siswa SD Qita';
            $noWa = $siswa->nomor_whatsapp ?? $pendaftar->nomor_whatsapp ?? '';

            $orderId = 'TOPUP-' . $noReg . '-' . date('YmdHis') . '-' . rand(100, 999);
            $noTrx = 'TRX-TOPUP-' . date('YmdHis') . '-' . rand(1000, 9999);

            $midtrans = app(MidtransService::class);
            $hasilCharge = $midtrans->chargeTagihan(
                $channel,
                $orderId,
                $nominal,
                [
                    [
                        'id' => 'TOPUP-TABUNGAN',
                        'price' => $nominal,
                        'quantity' => 1,
                        'name' => 'Top-Up Tabungan Siswa SD Qita',
                    ],
                ],
                [
                    'first_name' => $namaSiswa,
                    'last_name' => '',
                    'email' => strtolower(str_replace(' ', '', $noReg)) . '@sdqita.sch.id',
                    'phone' => $noWa ?: '08000000000',
                ]
            );

            if (!($hasilCharge['sukses'] ?? false)) {
                return response()->json([
                    'sukses' => false,
                    'pesan' => $hasilCharge['pesan'] ?? 'Gagal membuat transaksi Top-Up Midtrans.',
                ], 502);
            }

            $saldoSaatIni = (int) $tabungan->saldo;
            $trxBaru = TransaksiTabunganSiswa::create([
                'nomor_transaksi' => $noTrx,
                'nomor_registrasi' => $noReg,
                'tipe_transaksi' => 'Setoran',
                'nominal' => $nominal,
                'saldo_sebelum' => $saldoSaatIni,
                'saldo_sesudah' => $saldoSaatIni,
                'keterangan' => 'Top-Up Saldo Tabungan (' . ($hasilCharge['metode_label'] ?? $channel) . ')',
                'metode' => $hasilCharge['metode_label'] ?? MidtransService::CHANNEL_LABELS[$channel] ?? $channel,
                'status' => 'Menunggu Pembayaran',
                'midtrans_order_id' => $orderId,
                'midtrans_transaction_id' => $hasilCharge['transaction_id'] ?? null,
                'midtrans_payment_type' => $hasilCharge['payment_type'] ?? null,
                'midtrans_transaction_status' => $hasilCharge['transaction_status'] ?? 'pending',
                'va_number' => $hasilCharge['va_number'] ?? null,
                'biller_code' => $hasilCharge['biller_code'] ?? null,
                'qr_url' => $hasilCharge['qr_url'] ?? null,
                'waktu_kedaluwarsa' => $hasilCharge['expiry_time'] ?? now()->addHours(24),
                'riwayat_notifikasi' => [],
                'dibuat_pada' => now(),
            ]);

            return response()->json([
                'sukses' => true,
                'pesan' => 'Instruksi pembayaran Top-Up Tabungan berhasil dibuat.',
                'data' => [
                    'nomor_transaksi' => $trxBaru->nomor_transaksi,
                    'nomor_registrasi' => $trxBaru->nomor_registrasi,
                    'channel' => $channel,
                    'metode_label' => $hasilCharge['metode_label'] ?? $channel,
                    'va_number' => $trxBaru->va_number,
                    'biller_code' => $trxBaru->biller_code,
                    'qr_url' => $trxBaru->qr_url,
                    'nominal' => (int) $trxBaru->nominal,
                    'waktu_kedaluwarsa' => $trxBaru->waktu_kedaluwarsa,
                    'status_transaksi' => 'Menunggu Pembayaran',
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Kesalahan sistem: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Mengecek & memverifikasi otomatis status Top-Up Tabungan Midtrans.
     * Endpoint: POST /api/siswa/tabungan/cek-status-topup
     */
    public function cekStatusTopupTabunganMidtrans(Request $request)
    {
        try {
            $noTrx = $request->input('nomorTransaksi') ?? $request->input('nomor_transaksi');
            if (!$noTrx) {
                return response()->json(['sukses' => false, 'pesan' => 'Nomor transaksi wajib diisi.'], 400);
            }

            $trx = TransaksiTabunganSiswa::where('nomor_transaksi', $noTrx)->first();
            if (!$trx) {
                return response()->json(['sukses' => false, 'pesan' => 'Transaksi top-up tidak ditemukan.'], 404);
            }

            [$diizinkan] = $this->pastikanAksesSiswaSah($request, (string) $trx->nomor_registrasi);
            if (!$diizinkan) {
                return response()->json(['sukses' => false, 'pesan' => 'Akses ditolak.'], 403);
            }

            if ($trx->status === 'Menunggu Pembayaran' && $trx->midtrans_order_id) {
                $midtrans = app(MidtransService::class);
                $hasilCek = $midtrans->cekStatusTransaksi($trx->midtrans_order_id);
                if ($hasilCek['sukses'] ?? false) {
                    $midtrans->terapkanStatusKeTransaksiTopup($trx->midtrans_order_id, $hasilCek['data'] ?? []);
                    $trx->refresh();
                }
            }

            return response()->json([
                'sukses' => true,
                'data' => [
                    'nomor_transaksi' => $trx->nomor_transaksi,
                    'status_transaksi' => $trx->status,
                    'lunas' => $trx->status === 'Berhasil',
                    'nominal' => (int) $trx->nominal,
                    'saldo_sesudah' => (int) $trx->saldo_sesudah,
                    'va_number' => $trx->va_number,
                    'biller_code' => $trx->biller_code,
                    'qr_url' => $trx->qr_url,
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memeriksa status top-up: ' . $e->getMessage()], 500);
        }
    }
}
