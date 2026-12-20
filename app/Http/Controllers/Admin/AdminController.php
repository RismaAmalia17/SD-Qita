<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BeritaArtikel;
use App\Models\DataSiswaAktif;
use App\Models\JadwalWawancaraSiswa;
use App\Models\NotifikasiAdmin;
use App\Models\PendaftaranSiswaBaru;
use App\Models\PengeluaranSekolah;
use App\Models\PenggunaAdmin;
use App\Models\PesanKontak;
use App\Models\ProfilSekolah;
use App\Models\ProgramUnggulan;
use App\Models\TabunganSiswa;
use App\Models\TagihanSiswa;
use App\Models\Testimoni;
use App\Models\TransaksiPembayaranPpdb;
use App\Models\TransaksiPembayaranTagihan;
use App\Models\TransaksiTabunganSiswa;
use App\Http\Controllers\Admin\TarifController;
use App\Services\KeuanganSekolahService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class AdminController extends Controller
{
    // =========================================================================
    // 1. STATISTIK & VISUALISASI UTAMA
    // =========================================================================
    public function ambilStatistikDasbor()
    {
        try {
            $totalPendaftar = PendaftaranSiswaBaru::count();
            $totalSiswa = DataSiswaAktif::where('status_siswa', 'Aktif')->count();
            $tagihanAktif = TagihanSiswa::whereIn('status', ['Belum Lunas', 'Cicilan'])->count();
            $sisaNominal = (float) TagihanSiswa::whereIn('status', ['Belum Lunas', 'Cicilan'])
                ->selectRaw('COALESCE(SUM(nominal - nominal_terbayar), 0) as sisa')
                ->value('sisa');

            // Hitung transaksi berhasil (Tagihan + Top-Up Tabungan)
            $trxTagihanBerhasilCount = TransaksiPembayaranTagihan::where('status_transaksi', 'Berhasil')->count();
            $trxTagihanBerhasilSum = (float) TransaksiPembayaranTagihan::where('status_transaksi', 'Berhasil')->sum('nominal');
            $trxTopupBerhasilCount = TransaksiTabunganSiswa::where('tipe_transaksi', 'Setoran')->where('status', 'Berhasil')->count();
            $trxTopupBerhasilSum = (float) TransaksiTabunganSiswa::where('tipe_transaksi', 'Setoran')->where('status', 'Berhasil')->sum('nominal');

            $jumlahTransaksiBerhasil = $trxTagihanBerhasilCount + $trxTopupBerhasilCount;
            $volumeTransaksiBerhasil = $trxTagihanBerhasilSum + $trxTopupBerhasilSum;

            $totalTransaksi = TransaksiPembayaranTagihan::count()
                + TransaksiPembayaranPpdb::count()
                + TransaksiTabunganSiswa::where('tipe_transaksi', 'Setoran')->count();

            // Pendaftar per Bulan (12 bulan tahun berjalan untuk diagram batang)
            $tahunIni = (int) date('Y');
            $perBulanRows = PendaftaranSiswaBaru::selectRaw('MONTH(dibuat_pada) as bulan, COUNT(*) as jumlah')
                ->whereYear('dibuat_pada', $tahunIni)
                ->groupBy('bulan')
                ->pluck('jumlah', 'bulan')
                ->all();

            $labelBulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
            $dataBulan = [];
            for ($m = 1; $m <= 12; $m++) {
                $dataBulan[] = (int) ($perBulanRows[$m] ?? 0);
            }

            $grafikPendaftaran = PendaftaranSiswaBaru::selectRaw("
                DATE_FORMAT(dibuat_pada, '%b %Y') as periode,
                COUNT(*) as jumlah
            ")
            ->groupBy('periode')
            ->orderByRaw('MIN(dibuat_pada) ASC')
            ->limit(6)
            ->get();

            // Status Pembayaran (Tagihan + Top-Up Tabungan)
            $statusTagihanMap = TransaksiPembayaranTagihan::selectRaw('status_transaksi as status, COUNT(*) as jumlah')
                ->groupBy('status_transaksi')
                ->pluck('jumlah', 'status')
                ->all();
            $statusTopupMap = TransaksiTabunganSiswa::where('tipe_transaksi', 'Setoran')
                ->selectRaw('status, COUNT(*) as jumlah')
                ->groupBy('status')
                ->pluck('jumlah', 'status')
                ->all();

            $statusPembayaran = [
                'berhasil' => (int) (($statusTagihanMap['Berhasil'] ?? 0) + ($statusTopupMap['Berhasil'] ?? 0)),
                'menunggu' => (int) (($statusTagihanMap['Menunggu Pembayaran'] ?? 0) + ($statusTopupMap['Menunggu Pembayaran'] ?? 0)),
                'kedaluwarsa' => (int) (($statusTagihanMap['Kedaluwarsa'] ?? 0) + ($statusTopupMap['Kedaluwarsa'] ?? 0)),
                'gagal' => (int) (($statusTagihanMap['Gagal'] ?? 0) + ($statusTopupMap['Gagal'] ?? 0)),
            ];

            $transaksiStatus = TransaksiPembayaranTagihan::selectRaw('status_transaksi as status, COUNT(*) as jumlah')
                ->groupBy('status_transaksi')
                ->get();

            // Pendaftar Terbaru (5 terbaru)
            $pendaftarTerbaru = PendaftaranSiswaBaru::orderBy('dibuat_pada', 'desc')
                ->orderBy('id', 'desc')
                ->limit(5)
                ->get(['id', 'nomor_registrasi', 'nama_lengkap_anak', 'nama_orang_tua_wali', 'pilihan_program', 'status_pendaftaran', 'dibuat_pada']);

            // Transaksi Terbaru (5 terbaru: gabungan Tagihan & Top-Up Tabungan)
            $trxTagihanTerbaru = TransaksiPembayaranTagihan::query()
                ->select('transaksi_pembayaran_tagihan.*')
                ->selectRaw('COALESCE(s.nama_lengkap, p.nama_lengkap_anak, transaksi_pembayaran_tagihan.nomor_registrasi) as nama_siswa')
                ->selectRaw('COALESCE(t.judul_tagihan, transaksi_pembayaran_tagihan.keterangan, "Pembayaran Tagihan") as jenis_pembayaran')
                ->leftJoin('data_siswa_aktif as s', 'transaksi_pembayaran_tagihan.nomor_registrasi', '=', 's.nomor_registrasi')
                ->leftJoin('pendaftaran_siswa_baru as p', 'transaksi_pembayaran_tagihan.nomor_registrasi', '=', 'p.nomor_registrasi')
                ->leftJoin('tagihan_siswa as t', 'transaksi_pembayaran_tagihan.nomor_tagihan', '=', 't.nomor_tagihan')
                ->orderBy('transaksi_pembayaran_tagihan.dibuat_pada', 'desc')
                ->limit(5)
                ->get();

            $trxTopupTerbaru = TransaksiTabunganSiswa::query()
                ->select(
                    'transaksi_tabungan_siswa.id',
                    'transaksi_tabungan_siswa.nomor_transaksi',
                    'transaksi_tabungan_siswa.nomor_registrasi',
                    'transaksi_tabungan_siswa.nominal',
                    'transaksi_tabungan_siswa.metode as metode_pembayaran',
                    'transaksi_tabungan_siswa.status as status_transaksi',
                    'transaksi_tabungan_siswa.dibuat_pada'
                )
                ->selectRaw('COALESCE(s.nama_lengkap, p.nama_lengkap_anak, transaksi_tabungan_siswa.nomor_registrasi) as nama_siswa')
                ->selectRaw("'Top-Up Tabungan Siswa' as jenis_pembayaran")
                ->leftJoin('data_siswa_aktif as s', 'transaksi_tabungan_siswa.nomor_registrasi', '=', 's.nomor_registrasi')
                ->leftJoin('pendaftaran_siswa_baru as p', 'transaksi_tabungan_siswa.nomor_registrasi', '=', 'p.nomor_registrasi')
                ->where('transaksi_tabungan_siswa.tipe_transaksi', 'Setoran')
                ->orderBy('transaksi_tabungan_siswa.dibuat_pada', 'desc')
                ->limit(5)
                ->get();

            $transaksiTerbaru = $trxTagihanTerbaru->concat($trxTopupTerbaru)
                ->sortByDesc(fn ($item) => strtotime((string) ($item->dibuat_pada ?? '')) ?: 0)
                ->take(5)
                ->values();

            // Ringkasan Pengeluaran Sekolah (terpisah dari pemasukan siswa)
            $pengeluaranBulanIni = (int) PengeluaranSekolah::whereYear('tanggal_pengeluaran', date('Y'))
                ->whereMonth('tanggal_pengeluaran', date('m'))
                ->sum('nominal');
            $pengeluaranTerbaru = PengeluaranSekolah::with('kategori:id,nama_kategori')
                ->orderBy('tanggal_pengeluaran', 'desc')
                ->orderBy('id', 'desc')
                ->limit(5)
                ->get();

            return response()->json([
                'sukses' => true,
                'data' => [
                    'kartu_statistik' => [
                        'total_pendaftar' => [
                            'jumlah' => $totalPendaftar,
                            'keterangan' => 'Calon siswa telah mendaftar PPDB',
                        ],
                        'total_siswa' => [
                            'jumlah' => $totalSiswa,
                            'keterangan' => 'Siswa aktif terdaftar di seluruh kelas',
                        ],
                        'tagihan_aktif' => [
                            'jumlah' => $tagihanAktif,
                            'nominal' => $sisaNominal,
                        ],
                        'transaksi_pembayaran' => [
                            'jumlah' => $jumlahTransaksiBerhasil,
                            'nominal' => $volumeTransaksiBerhasil,
                        ],
                    ],
                    'grafik' => [
                        'pendaftaran_bulanan' => [
                            'tahun' => $tahunIni,
                            'label' => $labelBulan,
                            'data' => $dataBulan,
                        ],
                        'status_pembayaran' => $statusPembayaran,
                    ],
                    'tabel_terbaru' => [
                        'pendaftar' => $pendaftarTerbaru,
                        'transaksi' => $transaksiTerbaru,
                    ],
                    'pengeluaran_ringkasan' => [
                        'total_bulan_ini' => $pengeluaranBulanIni,
                        'terbaru' => $pengeluaranTerbaru,
                    ],
                    // Kompatibilitas key lama
                    'total_pendaftar' => $totalPendaftar,
                    'total_siswa' => $totalSiswa,
                    'tagihan_aktif' => $tagihanAktif,
                    'sisa_nominal_tagihan' => $sisaNominal,
                    'total_transaksi' => $totalTransaksi,
                    'grafik_pendaftaran' => $grafikPendaftaran,
                    'grafik_status_pembayaran' => $transaksiStatus,
                    'pendaftar_terbaru' => $pendaftarTerbaru,
                    'transaksi_terbaru' => $transaksiTerbaru,
                ]
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat statistik dasbor: ' . $e->getMessage()], 500);
        }
    }

    // =========================================================================
    // 2. MODUL PENDAFTARAN SISWA BARU (PPDB)
    // =========================================================================
    public function ambilDaftarPendaftaran(Request $request)
    {
        try {
            $q = PendaftaranSiswaBaru::query();

            if ($request->filled('cari')) {
                $cari = $request->cari;
                $q->where(function ($sub) use ($cari) {
                    $sub->where('nama_lengkap_anak', 'LIKE', "%$cari%")
                        ->orWhere('nomor_registrasi', 'LIKE', "%$cari%")
                        ->orWhere('nama_orang_tua_wali', 'LIKE', "%$cari%");
                });
            }

            if ($request->filled('status')) {
                $q->where('status_pendaftaran', $request->status);
            }

            $data = $q->orderBy('dibuat_pada', 'desc')->get()->map(function ($item) {
                $statusDok = [
                    'kk' => !empty($item->dokumen_kk),
                    'akta' => !empty($item->dokumen_akta),
                    'foto' => !empty($item->dokumen_foto),
                    'ijazah_tk' => !empty($item->dokumen_ijazah_tk),
                ];
                $arr = $item->makeHidden([
                    'kata_sandi',
                    'dokumen_kk',
                    'dokumen_akta',
                    'dokumen_foto',
                    'dokumen_ijazah_tk',
                ])->toArray();
                $arr['status_dokumen'] = $statusDok;
                return $arr;
            });

            return response()->json([
                'sukses' => true,
                'total' => $data->count(),
                'data' => $data
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat pendaftaran: ' . $e->getMessage()], 500);
        }
    }

    public function tambahPendaftaran(Request $request)
    {
        try {
            $noReg = 'REG-' . date('Y') . '-' . rand(1000, 9999);
            $validated = $request->all();
            $validated['nomor_registrasi'] = $noReg;
            $validated['nama_panggilan'] = !empty($validated['nama_panggilan'])
                ? $validated['nama_panggilan']
                : explode(' ', trim($validated['nama_lengkap_anak'] ?? 'Siswa'))[0];
            $validated['jenis_kelamin'] = $validated['jenis_kelamin'] ?? 'Laki-laki';
            $validated['tempat_lahir'] = !empty($validated['tempat_lahir']) ? $validated['tempat_lahir'] : 'Banyumas';
            $validated['tanggal_lahir'] = !empty($validated['tanggal_lahir']) ? $validated['tanggal_lahir'] : now()->subYears(6)->toDateString();
            $validated['nik_anak'] = !empty($validated['nik_anak']) ? $validated['nik_anak'] : '-';
            $validated['agama'] = !empty($validated['agama']) ? $validated['agama'] : 'Islam';
            $validated['alamat_domisili'] = !empty($validated['alamat_domisili']) ? $validated['alamat_domisili'] : '-';
            $validated['status_pendaftaran'] = $validated['status_pendaftaran'] ?? 'Menunggu Verifikasi';
            $validated['status_pembayaran'] = $validated['status_pembayaran'] ?? 'Lunas';
            $validated['dibuat_pada'] = now();

            if (!empty($validated['kata_sandi'])) {
                $validated['kata_sandi'] = Hash::make($validated['kata_sandi']);
            }

            $pendaftar = PendaftaranSiswaBaru::create($validated);

            return response()->json([
                'sukses' => true,
                'pesan' => "Pendaftaran berhasil ditambahkan dengan nomor registrasi $noReg.",
                'data' => $pendaftar
            ], 201);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal menambah pendaftaran: ' . $e->getMessage()], 500);
        }
    }

    public function perbaruiPendaftaran(Request $request, $id)
    {
        try {
            $pendaftar = PendaftaranSiswaBaru::find($id);
            if (!$pendaftar) {
                return response()->json(['sukses' => false, 'pesan' => 'Data pendaftar tidak ditemukan.'], 404);
            }

            $data = $request->except([
                'id',
                'nomor_registrasi',
                'dokumen_kk',
                'dokumen_akta',
                'dokumen_foto',
                'dokumen_ijazah_tk',
                'status_dokumen',
            ]);

            if (!empty($data['kata_sandi']) && !str_starts_with($data['kata_sandi'], '$2y$')) {
                $data['kata_sandi'] = Hash::make($data['kata_sandi']);
            }

            $pendaftar->update($data);

            // Sinkronisasi otomatis jika status diubah menjadi Diterima
            if (isset($data['status_pendaftaran']) && $data['status_pendaftaran'] === 'Diterima') {
                $this->sinkronisasiKeDataSiswa($pendaftar);
            }

            return response()->json(['sukses' => true, 'pesan' => 'Data pendaftar berhasil diperbarui.']);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memperbarui pendaftaran.'], 500);
        }
    }

    /**
     * Menampilkan/mengunduh berkas dokumen PPDB secara aman khusus Admin terotorisasi JWT.
     */
    public function unduhDokumenPendaftaran($id, $jenis)
    {
        $petaKolom = [
            'kk' => 'dokumen_kk',
            'akta' => 'dokumen_akta',
            'foto' => 'dokumen_foto',
            'ijazah_tk' => 'dokumen_ijazah_tk',
        ];

        $jenisKey = strtolower(trim((string) $jenis));
        if (!isset($petaKolom[$jenisKey])) {
            return response()->json(['sukses' => false, 'pesan' => 'Jenis dokumen tidak valid.'], 422);
        }

        $pendaftar = PendaftaranSiswaBaru::find($id);
        if (!$pendaftar) {
            return response()->json(['sukses' => false, 'pesan' => 'Data pendaftar tidak ditemukan.'], 404);
        }

        $nilai = trim((string) ($pendaftar->{$petaKolom[$jenisKey]} ?? ''));
        if ($nilai === '') {
            return response()->json(['sukses' => false, 'pesan' => 'Berkas dokumen belum diunggah oleh pendaftar.'], 404);
        }

        // 1. Data URI Base64 historis
        if (preg_match('/^data:(image\/[a-zA-Z0-9+.-]+|application\/pdf);base64,([A-Za-z0-9+\/=\s]+)$/i', $nilai, $m)) {
            $bin = base64_decode(preg_replace('/\s+/', '', $m[2]), true);
            if ($bin === false) {
                return response()->json(['sukses' => false, 'pesan' => 'Berkas dokumen tidak dapat dibaca.'], 422);
            }
            return response($bin, 200, [
                'Content-Type' => strtolower($m[1]),
                'Cache-Control' => 'private, no-store',
            ]);
        }

        // 2. Path privat di Storage::disk('local') (dokumen_ppdb/...)
        if (!str_starts_with($nilai, '/') && Storage::disk('local')->exists($nilai)) {
            return Storage::disk('local')->response($nilai);
        }

        // 3. Path publik historis (/uploads/dokumen_ppdb/...) dengan pengaman path traversal
        if (str_starts_with($nilai, '/uploads/')) {
            $basePublic = realpath(public_path('uploads'));
            $full = realpath(public_path(ltrim($nilai, '/')));
            if ($basePublic && $full && str_starts_with($full, $basePublic) && is_file($full)) {
                return response()->file($full);
            }
        }

        return response()->json(['sukses' => false, 'pesan' => 'Berkas dokumen tidak ditemukan di penyimpanan.'], 404);
    }

    public function perbaruiStatusPendaftaran(Request $request, $id)
    {
        try {
            $validator = Validator::make($request->all(), [
                'status_pendaftaran' => 'required|in:Menunggu Pembayaran,Menunggu Verifikasi,Diverifikasi,Jadwal Wawancara,Diterima,Ditolak',
                'catatan_admin' => 'nullable|string|max:2000',
            ], [
                'status_pendaftaran.required' => 'Status pendaftaran wajib diisi.',
                'status_pendaftaran.in' => 'Status pendaftaran tidak valid.',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'sukses' => false,
                    'pesan' => $validator->errors()->first(),
                ], 422);
            }

            $pendaftar = PendaftaranSiswaBaru::find($id);
            if (!$pendaftar) {
                return response()->json([
                    'sukses' => false,
                    'pesan' => 'Data pendaftar tidak ditemukan.',
                ], 404);
            }

            $status = $request->input('status_pendaftaran');
            $pendaftar->status_pendaftaran = $status;
            if ($request->exists('catatan_admin')) {
                $pendaftar->catatan_admin = $request->input('catatan_admin');
            }
            $pendaftar->save();

            if ($status === 'Diterima') {
                $this->sinkronisasiKeDataSiswa($pendaftar);
            }

            return response()->json([
                'sukses' => true,
                'pesan' => "Status pendaftaran {$pendaftar->nama_lengkap_anak} berhasil diperbarui menjadi $status."
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memperbarui status pendaftaran: ' . $e->getMessage()], 500);
        }
    }

    public function hapusPendaftaran($id)
    {
        try {
            $pendaftar = PendaftaranSiswaBaru::find($id);
            if (!$pendaftar) {
                return response()->json(['sukses' => false, 'pesan' => 'Data pendaftar tidak ditemukan.'], 404);
            }
            foreach (['dokumen_kk', 'dokumen_akta', 'dokumen_foto', 'dokumen_ijazah_tk'] as $kol) {
                $path = (string) ($pendaftar->{$kol} ?? '');
                if ($path !== '' && str_starts_with($path, 'dokumen_ppdb/') && Storage::disk('local')->exists($path)) {
                    Storage::disk('local')->delete($path);
                }
            }
            $pendaftar->delete();
            return response()->json(['sukses' => true, 'pesan' => 'Data pendaftar berhasil dihapus.']);
        } catch (\Throwable $e) {
            Log::error('Gagal menghapus pendaftaran', ['id' => $id, 'exception' => get_class($e)]);
            return response()->json(['sukses' => false, 'pesan' => 'Gagal menghapus pendaftaran.'], 500);
        }
    }

    // =========================================================================
    // 3. MODUL WAWANCARA & OBSERVASI
    // =========================================================================
    public function ambilDaftarWawancara(Request $request)
    {
        try {
            $q = JadwalWawancaraSiswa::query();

            if ($request->filled('cari')) {
                $cari = $request->cari;
                $q->where(function ($sub) use ($cari) {
                    $sub->where('nama_calon_siswa', 'LIKE', "%$cari%")
                        ->orWhere('nomor_registrasi', 'LIKE', "%$cari%")
                        ->orWhere('nama_orang_tua_wali', 'LIKE', "%$cari%");
                });
            }

            if ($request->filled('status')) {
                $q->where('status', $request->status);
            }

            if ($request->filled('hasil')) {
                $q->where('hasil_wawancara', $request->hasil);
            }

            if ($request->filled('tanggal')) {
                $q->where('tanggal_wawancara', $request->tanggal);
            }

            $data = $q->orderBy('tanggal_wawancara', 'desc')->get();

            // Calon Siswa Baru Terdaftar yang Belum Dijadwalkan
            $sudahDijadwalkan = JadwalWawancaraSiswa::pluck('nomor_registrasi')->toArray();
            $calonBelumJadwal = PendaftaranSiswaBaru::whereNotIn('nomor_registrasi', $sudahDijadwalkan)
                ->where('status_pendaftaran', '!=', 'Ditolak')
                ->orderBy('dibuat_pada', 'desc')
                ->get(['id', 'nomor_registrasi', 'nama_lengkap_anak', 'nama_orang_tua_wali', 'nomor_whatsapp', 'pilihan_program', 'status_pendaftaran', 'dibuat_pada']);

            return response()->json([
                'sukses' => true,
                'total' => $data->count(),
                'data' => $data,
                'calon_belum_jadwal' => $calonBelumJadwal,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat jadwal wawancara: ' . $e->getMessage()], 500);
        }
    }

    public function tambahJadwalWawancara(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nomor_registrasi' => 'nullable|string|max:30',
            'nama_calon_siswa' => 'required|string|max:150',
            'nama_orang_tua_wali' => 'nullable|string|max:150',
            'nomor_whatsapp' => 'nullable|string|max:25',
            'tanggal_wawancara' => 'required|date',
            'waktu_mulai' => 'nullable|string|max:10',
            'lokasi_ruangan' => 'nullable|string|max:120',
            'pewawancara' => 'nullable|string|max:120',
            'status' => 'nullable|in:Dijadwalkan,Selesai,Dibatalkan',
            'hasil_wawancara' => 'nullable|in:Belum Ada,Lolos,Pertimbangan,Tidak Lolos',
            'catatan_hasil' => 'nullable|string|max:2000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Validasi jadwal wawancara gagal: ' . $validator->errors()->first(),
            ], 422);
        }

        try {
            $hasil = DB::transaction(function () use ($request) {
                $noReg = $request->filled('nomor_registrasi')
                    ? strtoupper(trim((string) $request->input('nomor_registrasi')))
                    : ('WWC-' . date('Y') . '-' . random_int(1000, 9999));

                $duplikatAktif = JadwalWawancaraSiswa::where('nomor_registrasi', $noReg)
                    ->where('status', '!=', 'Dibatalkan')
                    ->lockForUpdate()
                    ->exists();

                if ($duplikatAktif) {
                    return ['duplikat' => true];
                }

                $payload = [
                    'nomor_registrasi' => $noReg,
                    'nama_calon_siswa' => trim((string) $request->input('nama_calon_siswa')),
                    'nama_orang_tua_wali' => $request->filled('nama_orang_tua_wali')
                        ? trim((string) $request->input('nama_orang_tua_wali'))
                        : '-',
                    'nomor_whatsapp' => $request->filled('nomor_whatsapp')
                        ? trim((string) $request->input('nomor_whatsapp'))
                        : '-',
                    'tanggal_wawancara' => $request->input('tanggal_wawancara'),
                    'waktu_mulai' => $request->filled('waktu_mulai')
                        ? substr(trim((string) $request->input('waktu_mulai')), 0, 10)
                        : '08:30',
                    'lokasi_ruangan' => $request->filled('lokasi_ruangan')
                        ? trim((string) $request->input('lokasi_ruangan'))
                        : 'Ruang Konsultasi & Observasi SD Qita',
                    'pewawancara' => $request->filled('pewawancara')
                        ? trim((string) $request->input('pewawancara'))
                        : 'Tim Psikolog & Guru BK SD Qita',
                    'status' => $request->input('status') ?: 'Dijadwalkan',
                    'hasil_wawancara' => $request->input('hasil_wawancara') ?: 'Belum Ada',
                    'catatan_hasil' => $request->filled('catatan_hasil')
                        ? trim((string) $request->input('catatan_hasil'))
                        : null,
                ];

                $jadwal = JadwalWawancaraSiswa::create($payload);

                // Gunakan nilai ENUM yang sah ('Jadwal Wawancara'), bukan 'Jadwalkan Wawancara'
                PendaftaranSiswaBaru::where('nomor_registrasi', $noReg)
                    ->whereIn('status_pendaftaran', ['Menunggu Pembayaran', 'Menunggu Verifikasi', 'Diverifikasi'])
                    ->update(['status_pendaftaran' => 'Jadwal Wawancara']);

                return ['duplikat' => false, 'jadwal' => $jadwal];
            });

            if ($hasil['duplikat'] ?? false) {
                return response()->json([
                    'sukses' => false,
                    'pesan' => 'Calon siswa tersebut sudah memiliki jadwal wawancara aktif.',
                ], 422);
            }

            return response()->json([
                'sukses' => true,
                'pesan' => 'Jadwal wawancara berhasil ditambahkan.',
                'data' => $hasil['jadwal'],
            ], 201);
        } catch (\Throwable $e) {
            Log::error('Gagal menambah jadwal wawancara', ['exception' => get_class($e)]);
            return response()->json([
                'sukses' => false,
                'pesan' => 'Gagal menyimpan jadwal wawancara. Silakan periksa kembali data yang dimasukkan.',
            ], 500);
        }
    }

    public function perbaruiJadwalWawancara(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'tanggal_wawancara' => 'nullable|date',
            'waktu_mulai' => 'nullable|string|max:10',
            'lokasi_ruangan' => 'nullable|string|max:120',
            'pewawancara' => 'nullable|string|max:120',
            'status' => 'nullable|in:Dijadwalkan,Selesai,Dibatalkan',
            'hasil_wawancara' => 'nullable|in:Belum Ada,Lolos,Pertimbangan,Tidak Lolos',
            'catatan_hasil' => 'nullable|string|max:2000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Validasi perubahan jadwal gagal: ' . $validator->errors()->first(),
            ], 422);
        }

        try {
            $hasil = DB::transaction(function () use ($request, $id) {
                $jadwal = JadwalWawancaraSiswa::lockForUpdate()->find($id);
                if (!$jadwal) {
                    return ['tidak_ada' => true];
                }

                $data = $request->only([
                    'nama_calon_siswa',
                    'nama_orang_tua_wali',
                    'nomor_whatsapp',
                    'tanggal_wawancara',
                    'waktu_mulai',
                    'lokasi_ruangan',
                    'pewawancara',
                    'status',
                    'hasil_wawancara',
                    'catatan_hasil',
                ]);
                if (isset($data['waktu_mulai'])) {
                    $data['waktu_mulai'] = substr(trim((string) $data['waktu_mulai']), 0, 10);
                }

                $jadwal->update($data);

                if (isset($data['hasil_wawancara']) && $data['hasil_wawancara'] === 'Lolos') {
                    $pendaftar = PendaftaranSiswaBaru::where('nomor_registrasi', $jadwal->nomor_registrasi)
                        ->lockForUpdate()
                        ->first();
                    if ($pendaftar) {
                        $pendaftar->status_pendaftaran = 'Diterima';
                        $pendaftar->save();
                        $this->sinkronisasiKeDataSiswa($pendaftar);
                    }
                }

                return ['tidak_ada' => false, 'jadwal' => $jadwal->fresh()];
            });

            if ($hasil['tidak_ada'] ?? false) {
                return response()->json(['sukses' => false, 'pesan' => 'Jadwal wawancara tidak ditemukan.'], 404);
            }

            return response()->json([
                'sukses' => true,
                'pesan' => 'Jadwal wawancara berhasil diperbarui.',
                'data' => $hasil['jadwal'],
            ]);
        } catch (\Throwable $e) {
            Log::error('Gagal memperbarui jadwal wawancara', ['id' => $id, 'exception' => get_class($e)]);
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memperbarui jadwal wawancara.'], 500);
        }
    }

    public function hapusJadwalWawancara($id)
    {
        try {
            $jadwal = JadwalWawancaraSiswa::find($id);
            if (!$jadwal) {
                return response()->json(['sukses' => false, 'pesan' => 'Jadwal wawancara tidak ditemukan.'], 404);
            }
            $jadwal->delete();
            return response()->json(['sukses' => true, 'pesan' => 'Jadwal wawancara berhasil dihapus.']);
        } catch (\Throwable $e) {
            Log::error('Gagal menghapus jadwal wawancara', ['id' => $id, 'exception' => get_class($e)]);
            return response()->json(['sukses' => false, 'pesan' => 'Gagal menghapus jadwal wawancara.'], 500);
        }
    }

    // =========================================================================
    // 4. MODUL DATA SISWA AKTIF
    // =========================================================================
    public function ambilDaftarSiswa(Request $request)
    {
        try {
            $q = DataSiswaAktif::query();

            if ($request->filled('cari')) {
                $cari = $request->cari;
                $q->where(function ($sub) use ($cari) {
                    $sub->where('nama_lengkap', 'LIKE', "%$cari%")
                        ->orWhere('nisn', 'LIKE', "%$cari%")
                        ->orWhere('nomor_registrasi', 'LIKE', "%$cari%")
                        ->orWhere('nama_orang_tua_wali', 'LIKE', "%$cari%");
                });
            }

            if ($request->filled('kelas')) {
                $q->where('kelas', $request->kelas);
            }

            if ($request->filled('status')) {
                $q->where('status_siswa', $request->status);
            }

            $data = $q->orderBy('kelas', 'asc')->orderBy('nama_lengkap', 'asc')->get();

            return response()->json([
                'sukses' => true,
                'total' => $data->count(),
                'data' => $data
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat siswa: ' . $e->getMessage()], 500);
        }
    }

    public function tambahSiswa(Request $request)
    {
        try {
            $data = $request->all();
            $namaLengkap = trim((string) ($data['nama_lengkap'] ?? ''));
            if ($namaLengkap === '') {
                return response()->json(['sukses' => false, 'pesan' => 'Nama lengkap siswa wajib diisi.'], 422);
            }

            $data['nisn'] = !empty($data['nisn']) ? $data['nisn'] : ('NISN-' . rand(10000000, 99999999));
            $data['nomor_registrasi'] = !empty($data['nomor_registrasi']) ? $data['nomor_registrasi'] : ('REG-' . date('Y') . '-' . rand(1000, 9999));
            $data['nama_panggilan'] = !empty($data['nama_panggilan']) ? $data['nama_panggilan'] : explode(' ', $namaLengkap)[0];
            $data['jenis_kelamin'] = !empty($data['jenis_kelamin']) ? $data['jenis_kelamin'] : 'Laki-laki';
            $data['tempat_lahir'] = !empty($data['tempat_lahir']) ? $data['tempat_lahir'] : 'Purwokerto';
            $data['tanggal_lahir'] = !empty($data['tanggal_lahir']) ? $data['tanggal_lahir'] : '2019-01-01';
            $data['kelas'] = !empty($data['kelas']) ? $data['kelas'] : 'Kelas 1 Thayyibah';
            $data['program'] = !empty($data['program']) ? $data['program'] : 'Reguler Bilingual Berkarakter';
            $data['jalur_pendaftaran'] = !empty($data['jalur_pendaftaran']) ? $data['jalur_pendaftaran'] : 'Reguler';
            $data['gelombang_pendaftaran'] = !empty($data['gelombang_pendaftaran']) ? $data['gelombang_pendaftaran'] : 'Gelombang 1';
            $data['tahun_ajaran'] = !empty($data['tahun_ajaran']) ? $data['tahun_ajaran'] : '2026/2027';
            $data['nama_orang_tua_wali'] = !empty($data['nama_orang_tua_wali']) ? $data['nama_orang_tua_wali'] : '-';
            $data['nomor_whatsapp'] = !empty($data['nomor_whatsapp']) ? $data['nomor_whatsapp'] : '-';
            $data['alamat'] = !empty($data['alamat']) ? $data['alamat'] : '-';
            $data['status_siswa'] = !empty($data['status_siswa']) ? $data['status_siswa'] : 'Aktif';

            $siswa = DataSiswaAktif::create($data);

            if (!empty($siswa->nomor_registrasi)) {
                TabunganSiswa::firstOrCreate(
                    ['nomor_registrasi' => $siswa->nomor_registrasi],
                    ['saldo' => 0, 'diperbarui_pada' => now()]
                );
            }

            return response()->json(['sukses' => true, 'pesan' => 'Data siswa aktif berhasil ditambahkan.', 'data' => $siswa], 201);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal menambah siswa: ' . $e->getMessage()], 500);
        }
    }

    public function perbaruiSiswa(Request $request, $id)
    {
        try {
            $siswa = DataSiswaAktif::findOrFail($id);
            $siswa->update($request->all());
            return response()->json(['sukses' => true, 'pesan' => 'Data siswa berhasil diperbarui.']);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memperbarui siswa: ' . $e->getMessage()], 500);
        }
    }

    public function hapusSiswa($id)
    {
        try {
            $siswa = DataSiswaAktif::find($id);
            if (!$siswa) {
                return response()->json(['sukses' => false, 'pesan' => 'Data siswa tidak ditemukan.'], 404);
            }
            $siswa->delete();
            return response()->json(['sukses' => true, 'pesan' => 'Data siswa berhasil dihapus.']);
        } catch (\Throwable $e) {
            Log::error('Gagal menghapus siswa', ['id' => $id, 'exception' => get_class($e)]);
            return response()->json(['sukses' => false, 'pesan' => 'Gagal menghapus data siswa.'], 500);
        }
    }

    // =========================================================================
    // 5. MODUL PENGGUNA (ADMIN & WALI MURID)
    // =========================================================================
    public function ambilDaftarPengguna(Request $request)
    {
        try {
            $cari = $request->cari;
            $peran = $request->peran;

            $admins = PenggunaAdmin::all()->map(function ($a) {
                return [
                    'id' => $a->id,
                    'tipe_id' => 'admin-' . $a->id,
                    'nama_pengguna' => $a->nama_pengguna,
                    'nama_lengkap' => $a->nama_lengkap,
                    'peran' => 'admin',
                    'kategori_akun' => 'Admin',
                    'status_aktif' => (int)$a->status_aktif,
                    'dibuat_pada' => $a->dibuat_pada,
                    'is_belum_buat' => false,
                ];
            });

            // Eager-load siswa aktif & pendaftaran sekali query untuk menghindari N+1
            $semuaPendaftar = PendaftaranSiswaBaru::orderBy('id', 'desc')->get();
            $siswaAktifMap = DataSiswaAktif::all()->keyBy('nomor_registrasi');

            // Kelompokkan anak berdasarkan relasi sah orang tua (nama_orang_tua_wali + nomor_whatsapp)
            $kelompokOrtu = [];
            foreach ($semuaPendaftar as $p) {
                $namaSiswa = $siswaAktifMap[$p->nomor_registrasi]->nama_lengkap ?? $p->nama_lengkap_anak;
                $ortuKey = mb_strtolower(trim((string) $p->nama_orang_tua_wali)) . '|' . preg_replace('/[^0-9]/', '', (string) $p->nomor_whatsapp);
                if (trim((string) $p->nama_orang_tua_wali) !== '' && preg_replace('/[^0-9]/', '', (string) $p->nomor_whatsapp) !== '') {
                    $kelompokOrtu[$ortuKey][$p->nomor_registrasi] = [
                        'nomor_registrasi' => $p->nomor_registrasi,
                        'nama_lengkap' => $namaSiswa,
                    ];
                }
            }

            $siswas = $semuaPendaftar->map(function ($s) use ($siswaAktifMap, $kelompokOrtu) {
                $belumDibuat = empty($s->kata_sandi);
                $namaSiswaUtama = $siswaAktifMap[$s->nomor_registrasi]->nama_lengkap ?? $s->nama_lengkap_anak;

                $ortuKey = mb_strtolower(trim((string) $s->nama_orang_tua_wali)) . '|' . preg_replace('/[^0-9]/', '', (string) $s->nomor_whatsapp);
                $anakTerkait = array_values($kelompokOrtu[$ortuKey] ?? [
                    [
                        'nomor_registrasi' => $s->nomor_registrasi,
                        'nama_lengkap' => $namaSiswaUtama,
                    ],
                ]);

                // Pastikan siswa utama berada di posisi pertama
                usort($anakTerkait, fn ($a, $b) => ($a['nomor_registrasi'] === $s->nomor_registrasi ? -1 : ($b['nomor_registrasi'] === $s->nomor_registrasi ? 1 : 0)));

                $jumlahAnak = count($anakTerkait);
                if ($jumlahAnak > 2) {
                    $tampilanNama = $namaSiswaUtama . ' +' . ($jumlahAnak - 1) . ' anak';
                } elseif ($jumlahAnak === 2) {
                    $tampilanNama = $anakTerkait[0]['nama_lengkap'] . ', ' . $anakTerkait[1]['nama_lengkap'];
                } else {
                    $tampilanNama = $namaSiswaUtama;
                }

                return [
                    'id' => $s->id,
                    'tipe_id' => 'siswa-' . $s->id,
                    'nama_pengguna' => $s->nomor_registrasi,
                    'nama_lengkap' => $tampilanNama,
                    'peran' => 'siswa',
                    'kategori_akun' => 'Orang Tua / Wali',
                    'status_aktif' => $belumDibuat ? 0 : 1,
                    'dibuat_pada' => $s->dibuat_pada,
                    'is_belum_buat' => $belumDibuat,
                    'nama_anak' => $namaSiswaUtama,
                    'daftar_nama_anak' => $anakTerkait,
                    'nama_orang_tua_wali' => $s->nama_orang_tua_wali,
                    'status_pendaftaran' => $s->status_pendaftaran,
                ];
            });

            $gabungan = collect([...$admins, ...$siswas]);

            if ($cari) {
                $cariLower = mb_strtolower($cari);
                $gabungan = $gabungan->filter(function ($item) use ($cariLower) {
                    $cocokAnak = false;
                    foreach ($item['daftar_nama_anak'] ?? [] as $ak) {
                        if (str_contains(mb_strtolower($ak['nama_lengkap']), $cariLower)) {
                            $cocokAnak = true;
                            break;
                        }
                    }
                    return str_contains(mb_strtolower($item['nama_pengguna']), $cariLower) ||
                           str_contains(mb_strtolower($item['nama_lengkap']), $cariLower) ||
                           $cocokAnak;
                });
            }

            if ($peran === 'admin') {
                $gabungan = $gabungan->where('peran', 'admin');
            } elseif ($peran === 'siswa') {
                $gabungan = $gabungan->where('peran', 'siswa');
            } elseif ($peran === 'belum_dibuat') {
                $gabungan = $gabungan->where('is_belum_buat', true);
            } elseif ($peran === 'diterima') {
                $gabungan = $gabungan->where('peran', 'siswa')
                    ->where('is_belum_buat', true)
                    ->where('status_pendaftaran', 'Diterima');
            }

            $daftarBelumPunyaAkun = PendaftaranSiswaBaru::whereNull('kata_sandi')
                ->orWhere('kata_sandi', '')
                ->get(['id', 'nomor_registrasi', 'nama_lengkap_anak', 'nama_orang_tua_wali', 'status_pendaftaran']);

            return response()->json([
                'sukses' => true,
                'ringkasan' => [
                    'total' => $admins->count() + $siswas->count(),
                    'admin' => $admins->count(),
                    'siswa' => $siswas->count(),
                    'belum_dibuat' => $siswas->where('is_belum_buat', true)->count(),
                    'diterima' => $siswas->where('is_belum_buat', true)->where('status_pendaftaran', 'Diterima')->count(),
                ],
                'daftar_belum_punya_akun' => $daftarBelumPunyaAkun,
                'data' => $gabungan->values(),
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat pengguna: ' . $e->getMessage()], 500);
        }
    }

    public function tambahPengguna(Request $request)
    {
        try {
            $peran = $request->peran ?? 'siswa';
            $namaPengguna = trim($request->nama_pengguna);
            $kataSandi = trim($request->kata_sandi ?: '123456');

            if ($peran === 'admin') {
                $duplikat = PenggunaAdmin::whereRaw('LOWER(nama_pengguna) = ?', [mb_strtolower($namaPengguna)])->exists();
                if ($duplikat) {
                    return response()->json([
                        'sukses' => false,
                        'pesan' => 'Nama pengguna sudah digunakan oleh akun Admin lain.',
                    ], 422);
                }
                $admin = PenggunaAdmin::create([
                    'nama_pengguna' => $namaPengguna,
                    'kata_sandi_hash' => Hash::make($kataSandi),
                    'nama_lengkap' => $request->nama_lengkap,
                    'peran' => 'admin',
                    'status_aktif' => 1,
                    'dibuat_pada' => now(),
                ]);
                return response()->json(['sukses' => true, 'pesan' => 'Akun Admin berhasil dibuat.', 'data' => $admin], 201);
            }

            $pendaftar = PendaftaranSiswaBaru::where('nomor_registrasi', $namaPengguna)->first();
            if ($pendaftar) {
                $pendaftar->kata_sandi = Hash::make($kataSandi);
                $pendaftar->save();
                return response()->json(['sukses' => true, 'pesan' => "Akun Siswa {$pendaftar->nama_lengkap_anak} berhasil diaktifkan dengan kata sandi baru."]);
            }

            return response()->json(['sukses' => false, 'pesan' => 'Nomor registrasi siswa tidak ditemukan.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal membuat pengguna: ' . $e->getMessage()], 500);
        }
    }

    public function perbaruiKataSandiPengguna(Request $request, $id)
    {
        try {
            $sandiBaru = Hash::make($request->kata_sandi_baru);
            $peran = $request->peran;

            if ($peran === 'admin') {
                PenggunaAdmin::where('id', $id)->update(['kata_sandi_hash' => $sandiBaru]);
            } else {
                PendaftaranSiswaBaru::where('id', $id)->update(['kata_sandi' => $sandiBaru]);
            }

            return response()->json(['sukses' => true, 'pesan' => 'Kata sandi pengguna berhasil diperbarui.']);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memperbarui kata sandi: ' . $e->getMessage()], 500);
        }
    }

    public function ubahStatusPengguna(Request $request, $id)
    {
        try {
            $status = $request->status_aktif ? 1 : 0;
            if ((int)$id === 1 && $status === 0) {
                return response()->json(['sukses' => false, 'pesan' => 'Akun Administrator Utama tidak boleh dinonaktifkan.'], 400);
            }
            PenggunaAdmin::where('id', $id)->update(['status_aktif' => $status]);
            return response()->json(['sukses' => true, 'pesan' => 'Status pengguna berhasil diperbarui.']);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal mengubah status: ' . $e->getMessage()], 500);
        }
    }

    public function hapusPengguna(Request $request, $id)
    {
        try {
            $validator = Validator::make(['peran' => $request->input('peran')], [
                'peran' => 'required|in:admin,siswa',
            ], [
                'peran.required' => 'Parameter peran pengguna wajib disertakan (admin atau siswa).',
                'peran.in' => 'Parameter peran pengguna harus berupa admin atau siswa.',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'sukses' => false,
                    'pesan' => $validator->errors()->first(),
                ], 422);
            }

            if ($request->input('peran') === 'admin') {
                if ((int)$id === 1) {
                    return response()->json(['sukses' => false, 'pesan' => 'Akun Administrator Utama tidak boleh dihapus.'], 400);
                }
                $admin = PenggunaAdmin::find($id);
                if (!$admin) {
                    return response()->json(['sukses' => false, 'pesan' => 'Akun administrator tidak ditemukan.'], 404);
                }
                $admin->delete();
            } else {
                $pendaftar = PendaftaranSiswaBaru::find($id);
                if (!$pendaftar) {
                    return response()->json(['sukses' => false, 'pesan' => 'Akun siswa tidak ditemukan.'], 404);
                }
                $pendaftar->delete();
            }
            return response()->json(['sukses' => true, 'pesan' => 'Pengguna berhasil dihapus.']);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal menghapus pengguna: ' . $e->getMessage()], 500);
        }
    }

    // =========================================================================
    // 6. MODUL TAGIHAN SISWA (DENGAN FILTER RENTANG TANGGAL)
    // =========================================================================
    public function ambilDaftarTagihan(Request $request)
    {
        try {
            $q = TagihanSiswa::query()
                ->select('tagihan_siswa.*')
                ->selectRaw('COALESCE(s.nama_lengkap, p.nama_lengkap_anak, tagihan_siswa.nomor_registrasi) as nama_siswa')
                ->selectRaw("COALESCE(s.kelas, 'Kelas 1') as kelas")
                ->selectRaw('(tagihan_siswa.nominal - tagihan_siswa.nominal_terbayar) as sisa_bayar')
                ->leftJoin('data_siswa_aktif as s', 'tagihan_siswa.nomor_registrasi', '=', 's.nomor_registrasi')
                ->leftJoin('pendaftaran_siswa_baru as p', 'tagihan_siswa.nomor_registrasi', '=', 'p.nomor_registrasi');

            if ($request->filled('cari')) {
                $cari = $request->cari;
                $q->where(function ($sub) use ($cari) {
                    $sub->where('tagihan_siswa.nomor_tagihan', 'LIKE', "%$cari%")
                        ->orWhere('tagihan_siswa.nomor_registrasi', 'LIKE', "%$cari%")
                        ->orWhere('tagihan_siswa.judul_tagihan', 'LIKE', "%$cari%")
                        ->orWhere('s.nama_lengkap', 'LIKE', "%$cari%")
                        ->orWhere('p.nama_lengkap_anak', 'LIKE', "%$cari%");
                });
            }

            if ($request->filled('kategori')) {
                $q->where('tagihan_siswa.kategori', $request->kategori);
            }

            if ($request->filled('status')) {
                $q->where('tagihan_siswa.status', $request->status);
            }

            if ($request->filled('tahun')) {
                $q->where('tagihan_siswa.periode_tahun', $request->tahun);
            }

            if ($request->filled('bulan')) {
                $q->where('tagihan_siswa.periode_bulan', $request->bulan);
            }

            $kolomTgl = $request->input('tipe_tanggal') === 'dibuat' 
                ? 'DATE(tagihan_siswa.dibuat_pada)' 
                : 'tagihan_siswa.tanggal_jatuh_tempo';

            if ($request->filled('tanggal_mulai')) {
                $q->whereRaw("$kolomTgl >= ?", [$request->tanggal_mulai]);
            }

            if ($request->filled('tanggal_akhir')) {
                $q->whereRaw("$kolomTgl <= ?", [$request->tanggal_akhir]);
            }

            $data = $q->orderBy('tagihan_siswa.dibuat_pada', 'desc')->get();

            return response()->json([
                'sukses' => true,
                'total' => $data->count(),
                'data' => $data
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat tagihan: ' . $e->getMessage()], 500);
        }
    }

    public function tambahTagihan(Request $request)
    {
        try {
            $komponenValid = array_keys(TarifController::KOMPONEN_TARIF);
            $validator = Validator::make($request->all(), [
                'nomor_registrasi' => 'required|string|max:30',
                'kategori' => 'required|in:SPP,Sarana dan Prasarana,Operasional Pembelajaran,Aktivitas Penunjang,Seragam,Uang Gedung,Registrasi Ulang,Ekstrakurikuler',
                'judul_tagihan' => 'required|string|max:150',
                'periode_bulan' => 'required|integer|between:1,12',
                'periode_tahun' => 'required|integer|between:2020,2100',
                'tahun_ajaran' => 'nullable|string|max:20',
                'komponen_biaya' => 'required|string|in:' . implode(',', $komponenValid),
                'nominal' => 'nullable|integer|min:1',
                'tanggal_jatuh_tempo' => 'nullable|date',
                'keterangan' => 'nullable|string|max:2000',
            ], [
                'nomor_registrasi.required' => 'Nomor registrasi siswa wajib diisi.',
                'kategori.required' => 'Kategori tagihan wajib dipilih.',
                'kategori.in' => 'Kategori tagihan tidak valid.',
                'judul_tagihan.required' => 'Judul tagihan wajib diisi.',
                'periode_bulan.required' => 'Periode bulan tagihan wajib diisi.',
                'periode_bulan.integer' => 'Periode bulan harus berupa angka 1 sampai 12.',
                'periode_bulan.between' => 'Periode bulan harus antara 1 sampai 12.',
                'periode_tahun.required' => 'Periode tahun tagihan wajib diisi.',
                'periode_tahun.integer' => 'Periode tahun harus berupa angka tahun yang valid.',
                'komponen_biaya.required' => 'Komponen biaya wajib dipilih.',
                'komponen_biaya.string' => 'Komponen biaya harus berupa kode komponen yang valid.',
                'komponen_biaya.in' => 'Komponen biaya tidak terdaftar dalam Master Tarif.',
                'nominal.integer' => 'Nominal tagihan harus berupa bilangan bulat positif.',
                'nominal.min' => 'Nominal tagihan harus lebih besar dari Rp 0.',
                'tanggal_jatuh_tempo.date' => 'Format tanggal jatuh tempo tidak valid.',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'sukses' => false,
                    'pesan' => 'Validasi tagihan gagal: ' . $validator->errors()->first(),
                ], 422);
            }

            $noReg = $request->nomor_registrasi;

            // Ambil snapshot tarif siswa untuk disimpan bersama tagihan
            $resolusi = TarifController::resolveTarifUntukSiswa(
                $noReg,
                $request->input('tahun_ajaran')
            );

            // Tolak penerbitan jika data siswa tidak ditemukan atau tarif belum lengkap
            if (!$resolusi['ditemukan']) {
                return response()->json([
                    'sukses' => false,
                    'pesan' => $resolusi['alasan_blokir'] ?? 'Data siswa tidak ditemukan.',
                ], 404);
            }

            if (!$resolusi['siap_terbit'] && !$request->filled('nominal')) {
                return response()->json([
                    'sukses' => false,
                    'pesan' => $resolusi['alasan_blokir'] ?? 'Tarif siswa belum dikonfigurasi. Lengkapi master tarif terlebih dahulu.',
                ], 422);
            }

            $prefix = match ($request->kategori) {
                'SPP'                    => 'TAG-SPP',
                'Sarana dan Prasarana'   => 'TAG-SRP',
                'Operasional Pembelajaran' => 'TAG-OPS',
                'Aktivitas Penunjang'    => 'TAG-AKT',
                'Seragam'                => 'TAG-SRG',
                'Uang Gedung'            => 'TAG-GDG',
                'Registrasi Ulang'       => 'TAG-REG',
                default                  => 'TAG-EKS',
            };

            $noTagihan = sprintf('%s-%s-%s-%s', $prefix, $noReg, date('Y'), date('m'));
            if (TagihanSiswa::where('nomor_tagihan', $noTagihan)->exists()) {
                $noTagihan .= '-' . strtoupper(substr(uniqid(), -4));
            }

            $siswaInfo = $resolusi['siswa'] ?? [];
            $masterTarif = $resolusi['master_tarif'] ?? null;
            $komponenTerpilih = $request->input('komponen_biaya');

            // Ambil nominal dari master tarif jika tidak di-override manual
            $nominalFinal = $request->filled('nominal')
                ? (int)$request->nominal
                : (($masterTarif && $komponenTerpilih && isset($masterTarif->{$komponenTerpilih})) ? (int)$masterTarif->{$komponenTerpilih} : null);

            if ($nominalFinal === null || $nominalFinal <= 0) {
                return response()->json([
                    'sukses' => false,
                    'pesan' => 'Nominal tagihan belum dikonfigurasi pada Master Tarif untuk komponen yang dipilih.',
                ], 422);
            }

            // Snapshot rincian tarif pada saat tagihan diterbitkan
            $rincianSnapshot = null;
            if ($masterTarif && $komponenTerpilih) {
                $komponenMeta = TarifController::KOMPONEN_TARIF[$komponenTerpilih] ?? null;
                if ($komponenMeta) {
                    $rincianSnapshot = [
                        'master_tarif_id' => $masterTarif->id ?? null,
                        'tahun_ajaran' => $siswaInfo['tahun_ajaran'] ?? null,
                        'jalur_pendaftaran' => $siswaInfo['jalur_pendaftaran'] ?? null,
                        'gelombang_pendaftaran' => $siswaInfo['gelombang_pendaftaran'] ?? null,
                        'kategori_pendampingan' => $siswaInfo['kategori_pendampingan'] ?? null,
                        'komponen_kode' => $komponenTerpilih,
                        'komponen_label' => $komponenMeta['label'],
                        'nominal_saat_terbit' => $nominalFinal,
                        'diterbitkan_pada' => now()->toDateTimeString(),
                    ];
                }
            }

            $data = [
                'nomor_tagihan' => $noTagihan,
                'nomor_registrasi' => $noReg,
                'kategori' => $request->kategori,
                'judul_tagihan' => $request->judul_tagihan,
                'periode_bulan' => $request->periode_bulan,
                'periode_tahun' => $request->periode_tahun,
                'tahun_ajaran' => $siswaInfo['tahun_ajaran'] ?? $request->input('tahun_ajaran'),
                'jalur_pendaftaran' => $siswaInfo['jalur_pendaftaran'] ?? null,
                'gelombang_pendaftaran' => $siswaInfo['gelombang_pendaftaran'] ?? null,
                'kategori_pendampingan' => $siswaInfo['kategori_pendampingan'] ?? null,
                'master_tarif_id' => $masterTarif->id ?? null,
                'komponen_biaya' => $komponenTerpilih,
                'rincian_snapshot' => $rincianSnapshot,
                'tanggal_penerbitan' => now()->toDateString(),
                'nominal' => $nominalFinal,
                'nominal_terbayar' => 0,
                'tanggal_jatuh_tempo' => $request->tanggal_jatuh_tempo ?: null,
                'status' => 'Belum Lunas',
                'keterangan' => $request->keterangan,
            ];

            $tagihan = TagihanSiswa::create($data);

            return response()->json([
                'sukses' => true,
                'pesan' => 'Tagihan siswa berhasil diterbitkan.',
                'data' => $tagihan,
            ], 201);
        } catch (\Throwable $e) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Gagal menerbitkan tagihan: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function perbaruiTagihan(Request $request, $id)
    {
        try {
            $tagihan = TagihanSiswa::findOrFail($id);
            $data = $request->all();

            if (isset($data['nominal_terbayar'])) {
                if ($data['nominal_terbayar'] >= $tagihan->nominal) {
                    $data['status'] = 'Lunas';
                } elseif ($data['nominal_terbayar'] > 0) {
                    $data['status'] = 'Cicilan';
                } else {
                    $data['status'] = 'Belum Lunas';
                }
            }

            $tagihan->update($data);
            return response()->json(['sukses' => true, 'pesan' => 'Data tagihan berhasil diperbarui.']);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memperbarui tagihan: ' . $e->getMessage()], 500);
        }
    }

    public function hapusTagihan($id)
    {
        try {
            $tagihan = TagihanSiswa::find($id);
            if (!$tagihan) {
                return response()->json(['sukses' => false, 'pesan' => 'Tagihan tidak ditemukan.'], 404);
            }
            $tagihan->delete();
            return response()->json(['sukses' => true, 'pesan' => 'Tagihan berhasil dihapus.']);
        } catch (\Throwable $e) {
            Log::error('Gagal menghapus tagihan', ['id' => $id, 'exception' => get_class($e)]);
            return response()->json(['sukses' => false, 'pesan' => 'Gagal menghapus tagihan.'], 500);
        }
    }

    // =========================================================================
    // 7. MODUL TRANSAKSI PEMBAYARAN (MONITORING MIDTRANS & TABUNGAN)
    // =========================================================================
    public function ambilDaftarTransaksi(Request $request)
    {
        try {
            $cari = trim((string) $request->input('cari', ''));
            $status = trim((string) $request->input('status', ''));

            // 1. Transaksi Pembayaran Tagihan (Midtrans & Tabungan Internal)
            $qTagihan = TransaksiPembayaranTagihan::query()
                ->select('transaksi_pembayaran_tagihan.*')
                ->selectRaw('COALESCE(s.nama_lengkap, p.nama_lengkap_anak, transaksi_pembayaran_tagihan.nomor_registrasi) as nama_siswa')
                ->selectRaw('COALESCE(t.judul_tagihan, transaksi_pembayaran_tagihan.keterangan, "Pembayaran Tagihan") as jenis_pembayaran')
                ->selectRaw("'tagihan' as sumber_transaksi")
                ->leftJoin('data_siswa_aktif as s', 'transaksi_pembayaran_tagihan.nomor_registrasi', '=', 's.nomor_registrasi')
                ->leftJoin('pendaftaran_siswa_baru as p', 'transaksi_pembayaran_tagihan.nomor_registrasi', '=', 'p.nomor_registrasi')
                ->leftJoin('tagihan_siswa as t', 'transaksi_pembayaran_tagihan.nomor_tagihan', '=', 't.nomor_tagihan');

            if ($cari !== '') {
                $qTagihan->where(function ($sub) use ($cari) {
                    $sub->where('transaksi_pembayaran_tagihan.nomor_transaksi', 'LIKE', "%$cari%")
                        ->orWhere('transaksi_pembayaran_tagihan.nomor_tagihan', 'LIKE', "%$cari%")
                        ->orWhere('transaksi_pembayaran_tagihan.nomor_registrasi', 'LIKE', "%$cari%")
                        ->orWhere('s.nama_lengkap', 'LIKE', "%$cari%")
                        ->orWhere('p.nama_lengkap_anak', 'LIKE', "%$cari%")
                        ->orWhere('t.judul_tagihan', 'LIKE', "%$cari%");
                });
            }
            if ($status !== '') {
                $qTagihan->where('transaksi_pembayaran_tagihan.status_transaksi', $status);
            }

            $trxTagihan = $qTagihan->orderBy('transaksi_pembayaran_tagihan.dibuat_pada', 'desc')->get();

            // 2. Transaksi Top-Up Tabungan Siswa (Setoran)
            $qTopup = TransaksiTabunganSiswa::query()
                ->select(
                    'transaksi_tabungan_siswa.id',
                    'transaksi_tabungan_siswa.nomor_transaksi',
                    'transaksi_tabungan_siswa.nomor_registrasi',
                    'transaksi_tabungan_siswa.nominal',
                    'transaksi_tabungan_siswa.metode as metode_pembayaran',
                    'transaksi_tabungan_siswa.status as status_transaksi',
                    'transaksi_tabungan_siswa.midtrans_order_id',
                    'transaksi_tabungan_siswa.midtrans_transaction_id',
                    'transaksi_tabungan_siswa.va_number',
                    'transaksi_tabungan_siswa.qr_url',
                    'transaksi_tabungan_siswa.keterangan',
                    'transaksi_tabungan_siswa.dibuat_pada'
                )
                ->selectRaw("'-' as nomor_tagihan")
                ->selectRaw('COALESCE(s.nama_lengkap, p.nama_lengkap_anak, transaksi_tabungan_siswa.nomor_registrasi) as nama_siswa')
                ->selectRaw("'Top-Up Tabungan Siswa' as jenis_pembayaran")
                ->selectRaw("'topup_tabungan' as sumber_transaksi")
                ->leftJoin('data_siswa_aktif as s', 'transaksi_tabungan_siswa.nomor_registrasi', '=', 's.nomor_registrasi')
                ->leftJoin('pendaftaran_siswa_baru as p', 'transaksi_tabungan_siswa.nomor_registrasi', '=', 'p.nomor_registrasi')
                ->where('transaksi_tabungan_siswa.tipe_transaksi', 'Setoran');

            if ($cari !== '') {
                $qTopup->where(function ($sub) use ($cari) {
                    $sub->where('transaksi_tabungan_siswa.nomor_transaksi', 'LIKE', "%$cari%")
                        ->orWhere('transaksi_tabungan_siswa.nomor_registrasi', 'LIKE', "%$cari%")
                        ->orWhere('s.nama_lengkap', 'LIKE', "%$cari%")
                        ->orWhere('p.nama_lengkap_anak', 'LIKE', "%$cari%");
                });
            }
            if ($status !== '') {
                $qTopup->where('transaksi_tabungan_siswa.status', $status);
            }

            $trxTopup = $qTopup->orderBy('transaksi_tabungan_siswa.dibuat_pada', 'desc')->get();

            $gabungan = $trxTagihan->concat($trxTopup)
                ->sortByDesc(function ($item) {
                    return strtotime((string) ($item->dibuat_pada ?? '')) ?: 0;
                })
                ->values();

            return response()->json([
                'sukses' => true,
                'total' => $gabungan->count(),
                'data' => $gabungan,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat transaksi: ' . $e->getMessage()], 500);
        }
    }

    // =========================================================================
    // 8. MODUL LAPORAN ADMINISTRASI & KEUANGAN
    // =========================================================================
    public function ambilLaporanAdministrasi(Request $request)
    {
        try {
            $tahun = $request->input('tahun');
            $bulan = $request->input('bulan');
            $jenisTagihan = trim((string) $request->input('jenis_tagihan', ''));
            $status = trim((string) $request->input('status', ''));

            $keuangan = app(KeuanganSekolahService::class);
            $periode = $keuangan->resolvePeriode($request);
            $ringkasanKeuangan = $keuangan->hitungRingkasanKeuangan($request);
            $tahunGrafik = (int) ($tahun && $tahun !== 'semua' ? $tahun : date('Y'));
            $grafikPerbandingan = $keuangan->hitungGrafikPerbandinganBulanan($tahunGrafik);

            $qTagihan = TagihanSiswa::query();
            if ($tahun && $tahun !== 'semua') $qTagihan->where('periode_tahun', $tahun);
            if ($bulan && $bulan !== 'semua') $qTagihan->where('periode_bulan', $bulan);
            if ($jenisTagihan !== '') $qTagihan->where('kategori', $jenisTagihan);

            $totalTagihanTerbit = (float) $qTagihan->sum('nominal');
            $totalTerbayarTagihan = (float) $qTagihan->sum('nominal_terbayar');
            $totalTunggakan = max(0, $totalTagihanTerbit - $totalTerbayarTagihan);

            $qTransaksi = TransaksiPembayaranTagihan::query()
                ->select('transaksi_pembayaran_tagihan.*')
                ->selectRaw('COALESCE(s.nama_lengkap, p.nama_lengkap_anak, transaksi_pembayaran_tagihan.nomor_registrasi) as nama_siswa')
                ->selectRaw('COALESCE(s.kelas, "Calon Siswa (PPDB)") as kelas')
                ->selectRaw('COALESCE(t.kategori, "Tagihan") as kategori_tagihan')
                ->selectRaw('COALESCE(t.judul_tagihan, transaksi_pembayaran_tagihan.keterangan) as judul_tagihan')
                ->leftJoin('data_siswa_aktif as s', 'transaksi_pembayaran_tagihan.nomor_registrasi', '=', 's.nomor_registrasi')
                ->leftJoin('pendaftaran_siswa_baru as p', 'transaksi_pembayaran_tagihan.nomor_registrasi', '=', 'p.nomor_registrasi')
                ->leftJoin('tagihan_siswa as t', 'transaksi_pembayaran_tagihan.nomor_tagihan', '=', 't.nomor_tagihan');

            if ($periode['tipe'] === 'harian' && !empty($periode['tanggal'])) {
                $qTransaksi->whereRaw('DATE(COALESCE(transaksi_pembayaran_tagihan.dibayar_pada, transaksi_pembayaran_tagihan.dibuat_pada)) = ?', [$periode['tanggal']]);
            } elseif ($periode['tipe'] === 'bulanan') {
                $qTransaksi->whereRaw('YEAR(COALESCE(transaksi_pembayaran_tagihan.dibayar_pada, transaksi_pembayaran_tagihan.dibuat_pada)) = ?', [(int) $periode['tahun']])
                    ->whereRaw('MONTH(COALESCE(transaksi_pembayaran_tagihan.dibayar_pada, transaksi_pembayaran_tagihan.dibuat_pada)) = ?', [(int) $periode['bulan']]);
            } elseif ($periode['tipe'] === 'tahunan') {
                $qTransaksi->whereRaw('YEAR(COALESCE(transaksi_pembayaran_tagihan.dibayar_pada, transaksi_pembayaran_tagihan.dibuat_pada)) = ?', [(int) $periode['tahun']]);
            } elseif ($periode['tipe'] === 'rentang') {
                if (!empty($periode['tanggal_mulai'])) {
                    $qTransaksi->whereRaw('DATE(COALESCE(transaksi_pembayaran_tagihan.dibayar_pada, transaksi_pembayaran_tagihan.dibuat_pada)) >= ?', [$periode['tanggal_mulai']]);
                }
                if (!empty($periode['tanggal_akhir'])) {
                    $qTransaksi->whereRaw('DATE(COALESCE(transaksi_pembayaran_tagihan.dibayar_pada, transaksi_pembayaran_tagihan.dibuat_pada)) <= ?', [$periode['tanggal_akhir']]);
                }
            }

            if ($jenisTagihan !== '') $qTransaksi->where('t.kategori', $jenisTagihan);
            if ($status !== '') $qTransaksi->where('transaksi_pembayaran_tagihan.status_transaksi', $status);

            $rincian = $qTransaksi->orderBy('transaksi_pembayaran_tagihan.dibuat_pada', 'desc')->get();
            $totalPembayaranMasuk = (float) $rincian->where('status_transaksi', 'Berhasil')->sum('nominal');

            $ringkasan = [
                'total_tagihan_terbit' => $totalTagihanTerbit,
                'total_pembayaran_masuk' => $totalPembayaranMasuk,
                'total_tunggakan' => $totalTunggakan,
                'jumlah_transaksi' => $rincian->count(),
            ];

            return response()->json([
                'sukses' => true,
                'data' => [
                    'ringkasan' => $ringkasan,
                    'ringkasan_keuangan' => $ringkasanKeuangan,
                    'grafik_perbandingan' => $grafikPerbandingan,
                    'rincian' => $rincian,
                ],
                'ringkasan' => $ringkasan,
                'ringkasan_keuangan' => $ringkasanKeuangan,
                'grafik_perbandingan' => $grafikPerbandingan,
                'rincian' => $rincian,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat laporan: ' . $e->getMessage()], 500);
        }
    }

    // =========================================================================
    // 9. MODUL TABUNGAN SISWA
    // =========================================================================
    public function ambilDataTabungan(Request $request)
    {
        try {
            $cari = trim((string) $request->input('cari', ''));

            $qTabungan = TabunganSiswa::query()
                ->select('tabungan_siswa.*')
                ->selectRaw('CONCAT("TAB-", tabungan_siswa.nomor_registrasi) as nomor_rekening')
                ->selectRaw('COALESCE(s.nama_lengkap, p.nama_lengkap_anak, tabungan_siswa.nomor_registrasi) as nama_siswa')
                ->selectRaw('COALESCE(s.kelas, "Calon Siswa (PPDB)") as kelas')
                ->leftJoin('data_siswa_aktif as s', 'tabungan_siswa.nomor_registrasi', '=', 's.nomor_registrasi')
                ->leftJoin('pendaftaran_siswa_baru as p', 'tabungan_siswa.nomor_registrasi', '=', 'p.nomor_registrasi');

            if ($cari !== '') {
                $qTabungan->where(function ($sub) use ($cari) {
                    $sub->where('tabungan_siswa.nomor_registrasi', 'LIKE', "%$cari%")
                        ->orWhere('s.nama_lengkap', 'LIKE', "%$cari%")
                        ->orWhere('p.nama_lengkap_anak', 'LIKE', "%$cari%");
                });
            }

            $daftarSiswa = $qTabungan->orderBy('tabungan_siswa.diperbarui_pada', 'desc')->get();

            $qMutasi = TransaksiTabunganSiswa::query()
                ->select('transaksi_tabungan_siswa.*')
                ->selectRaw('COALESCE(s.nama_lengkap, p.nama_lengkap_anak, transaksi_tabungan_siswa.nomor_registrasi) as nama_siswa')
                ->leftJoin('data_siswa_aktif as s', 'transaksi_tabungan_siswa.nomor_registrasi', '=', 's.nomor_registrasi')
                ->leftJoin('pendaftaran_siswa_baru as p', 'transaksi_tabungan_siswa.nomor_registrasi', '=', 'p.nomor_registrasi');

            if ($cari !== '') {
                $qMutasi->where(function ($sub) use ($cari) {
                    $sub->where('transaksi_tabungan_siswa.nomor_transaksi', 'LIKE', "%$cari%")
                        ->orWhere('transaksi_tabungan_siswa.nomor_registrasi', 'LIKE', "%$cari%")
                        ->orWhere('s.nama_lengkap', 'LIKE', "%$cari%")
                        ->orWhere('p.nama_lengkap_anak', 'LIKE', "%$cari%");
                });
            }

            $riwayatMutasi = $qMutasi->orderBy('transaksi_tabungan_siswa.dibuat_pada', 'desc')->limit(100)->get();

            $totalSaldo = (float) TabunganSiswa::sum('saldo');
            $totalSetoran = (float) TransaksiTabunganSiswa::where('tipe_transaksi', 'Setoran')
                ->where('status', 'Berhasil')
                ->sum('nominal');
            $totalPenggunaan = (float) TransaksiTabunganSiswa::where('tipe_transaksi', 'Penarikan')
                ->where('status', 'Berhasil')
                ->sum('nominal');
            $jumlahNasabah = TabunganSiswa::count();

            $ringkasan = [
                'total_saldo' => $totalSaldo,
                'total_setoran' => $totalSetoran,
                'total_penggunaan' => $totalPenggunaan,
                'jumlah_nasabah' => $jumlahNasabah,
            ];

            return response()->json([
                'sukses' => true,
                'data' => [
                    'ringkasan' => $ringkasan,
                    'daftar_siswa' => $daftarSiswa,
                    'riwayat_mutasi' => $riwayatMutasi,
                ],
                'saldo' => $daftarSiswa,
                'mutasi' => $riwayatMutasi,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat tabungan: ' . $e->getMessage()], 500);
        }
    }

    // =========================================================================
    // 10. MODUL PROFIL SEKOLAH
    // =========================================================================
    public function ambilProfilSekolah()
    {
        try {
            $profil = ProfilSekolah::first();
            return response()->json(['sukses' => true, 'data' => $profil]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat profil: ' . $e->getMessage()], 500);
        }
    }

    public function perbaruiProfilSekolah(Request $request)
    {
        try {
            $profil = ProfilSekolah::first();
            if ($profil) {
                $profil->update($request->all());
            } else {
                $profil = ProfilSekolah::create($request->all());
            }
            return response()->json(['sukses' => true, 'pesan' => 'Profil sekolah berhasil diperbarui.', 'data' => $profil]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memperbarui profil: ' . $e->getMessage()], 500);
        }
    }

    // Helper: Sinkronisasi otomatis ke data siswa aktif
    private function sinkronisasiKeDataSiswa(PendaftaranSiswaBaru $pendaftar)
    {
        $siswaAda = DataSiswaAktif::where('nomor_registrasi', $pendaftar->nomor_registrasi)->first();

        if (!$siswaAda) {
            do {
                $nisnOtomatis = 'NISN-' . random_int(10000000, 99999999);
            } while (DataSiswaAktif::where('nisn', $nisnOtomatis)->exists());

            DataSiswaAktif::create([
                'nisn' => $nisnOtomatis,
                'nomor_registrasi' => $pendaftar->nomor_registrasi,
                'nama_lengkap' => $pendaftar->nama_lengkap_anak,
                'nama_panggilan' => $pendaftar->nama_panggilan,
                'jenis_kelamin' => $pendaftar->jenis_kelamin,
                'tempat_lahir' => $pendaftar->tempat_lahir,
                'tanggal_lahir' => $pendaftar->tanggal_lahir,
                'kelas' => 'Kelas 1',
                'program' => $pendaftar->pilihan_program ?: 'Reguler Bilingual Berkarakter',
                'jalur_pendaftaran' => $pendaftar->jalur_pendaftaran ?: 'Reguler',
                'gelombang_pendaftaran' => $pendaftar->gelombang_pendaftaran ?: 'Gelombang 1',
                'kategori_pendampingan' => $pendaftar->kategori_pendampingan,
                'tahun_ajaran' => date('Y') . '/' . (date('Y') + 1),
                'nama_orang_tua_wali' => $pendaftar->nama_orang_tua_wali,
                'nomor_whatsapp' => $pendaftar->nomor_whatsapp,
                'alamat' => $pendaftar->alamat_domisili,
                'status_siswa' => 'Aktif',
            ]);

            TabunganSiswa::firstOrCreate(
                ['nomor_registrasi' => $pendaftar->nomor_registrasi],
                ['saldo' => 0, 'diperbarui_pada' => now()]
            );
        }
    }

    // =========================================================================
    // 11. NOTIFIKASI ADMIN REAL-TIME
    // =========================================================================
    public function ambilNotifikasiAdmin(Request $request)
    {
        try {
            $notifikasi = NotifikasiAdmin::orderBy('dibuat_pada', 'desc')
                ->limit(30)
                ->get();
            $unreadCount = NotifikasiAdmin::where('sudah_dibaca', 0)->count();

            return response()->json([
                'sukses' => true,
                'unread_count' => $unreadCount,
                'data' => $notifikasi,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat notifikasi: ' . $e->getMessage()], 500);
        }
    }

    public function tandaiNotifikasiDibaca($id)
    {
        try {
            $notif = NotifikasiAdmin::find($id);
            if ($notif && !$notif->sudah_dibaca) {
                $notif->sudah_dibaca = true;
                $notif->dibaca_pada = now();
                $notif->save();
            }
            $unreadCount = NotifikasiAdmin::where('sudah_dibaca', 0)->count();

            return response()->json([
                'sukses' => true,
                'unread_count' => $unreadCount,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => $e->getMessage()], 500);
        }
    }

    public function tandaiSemuaNotifikasiDibaca()
    {
        try {
            NotifikasiAdmin::where('sudah_dibaca', 0)->update([
                'sudah_dibaca' => 1,
                'dibaca_pada' => now(),
            ]);

            return response()->json([
                'sukses' => true,
                'unread_count' => 0,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => $e->getMessage()], 500);
        }
    }
}
