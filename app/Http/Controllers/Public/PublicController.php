<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\InformasiWawancara;
use App\Models\PendaftaranSiswaBaru;
use App\Models\PersyaratanPendaftaran;
use App\Models\PesanKontak;
use App\Models\ProfilSekolah;
use App\Models\ProgramUnggulan;
use App\Models\Testimoni;
use App\Models\TransaksiPembayaranPpdb;
use App\Services\MidtransService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class PublicController extends Controller
{
    public function ambilProfilSekolah()
    {
        return response()->json(['sukses' => true, 'data' => ProfilSekolah::first()]);
    }

    public function ambilProgramUnggulan()
    {
        return response()->json([
            'sukses' => true,
            'data' => ProgramUnggulan::where('status_aktif', 1)->orderBy('urutan')->get()
        ]);
    }

    public function ambilPersyaratan()
    {
        return response()->json([
            'sukses' => true,
            'data' => PersyaratanPendaftaran::orderBy('urutan')->get()
        ]);
    }

    public function ambilInformasiWawancara()
    {
        return response()->json([
            'sukses' => true,
            'data' => InformasiWawancara::orderBy('urutan')->get()
        ]);
    }

    private const BATAS_DOKUMEN_BYTE = 3145728; // 3 MB

    private function simpanDokumenPpdb(?string $dataUri, string $noReg, string $jenis, string $label, array &$fileTersimpan): ?string
    {
        if ($dataUri === null || trim($dataUri) === '') {
            return null;
        }

        $teks = trim($dataUri);
        if (!preg_match('/^data:(image\/(?:jpeg|jpg|png|webp)|application\/pdf);base64,([A-Za-z0-9+\/=\s]+)$/i', $teks, $cocok)) {
            throw new \InvalidArgumentException("Format berkas {$label} tidak didukung. Gunakan JPG, PNG, WEBP, atau PDF.");
        }

        $mime = strtolower($cocok[1]);
        $base64Bersih = preg_replace('/\s+/', '', $cocok[2]);
        $biner = base64_decode($base64Bersih, true);

        if ($biner === false || $biner === '') {
            throw new \InvalidArgumentException("Berkas {$label} rusak atau tidak dapat dibaca.");
        }

        if (strlen($biner) > self::BATAS_DOKUMEN_BYTE) {
            throw new \InvalidArgumentException("Ukuran berkas {$label} melebihi batas maksimal 3 MB.");
        }

        $ekstensi = null;
        if (($mime === 'image/jpeg' || $mime === 'image/jpg') && str_starts_with($biner, "\xFF\xD8\xFF")) {
            $ekstensi = 'jpg';
        } elseif ($mime === 'image/png' && str_starts_with($biner, "\x89PNG\r\n\x1A\n")) {
            $ekstensi = 'png';
        } elseif ($mime === 'image/webp' && strlen($biner) >= 12 && substr($biner, 0, 4) === 'RIFF' && substr($biner, 8, 4) === 'WEBP') {
            $ekstensi = 'webp';
        } elseif ($mime === 'application/pdf' && str_starts_with($biner, '%PDF-')) {
            $ekstensi = 'pdf';
        }

        if ($ekstensi === null) {
            throw new \InvalidArgumentException("Isi berkas {$label} tidak sesuai dengan format JPG, PNG, WEBP, atau PDF.");
        }

        $jalur = "dokumen_ppdb/{$noReg}/{$jenis}-" . Str::random(10) . ".{$ekstensi}";
        if (!Storage::disk('local')->put($jalur, $biner)) {
            throw new \RuntimeException("Penyimpanan privat untuk berkas {$label} gagal.");
        }

        $fileTersimpan[] = $jalur;
        return $jalur;
    }

    private function bersihkanFileTersimpan(array $paths): void
    {
        foreach ($paths as $jalur) {
            try {
                if ($jalur && Storage::disk('local')->exists($jalur)) {
                    Storage::disk('local')->delete($jalur);
                }
            } catch (\Throwable $ignore) {
                // Abaikan error pembersihan file sementara
            }
        }
    }

    private function ringkasDataPendaftarPublik(PendaftaranSiswaBaru $pendaftar): array
    {
        $statusDokumen = [
            'kk' => !empty($pendaftar->dokumen_kk),
            'akta' => !empty($pendaftar->dokumen_akta),
            'foto' => !empty($pendaftar->dokumen_foto),
            'ijazah_tk' => !empty($pendaftar->dokumen_ijazah_tk),
        ];

        $arr = $pendaftar->makeHidden([
            'kata_sandi',
            'dokumen_kk',
            'dokumen_akta',
            'dokumen_foto',
            'dokumen_ijazah_tk',
        ])->toArray();

        $arr['status_dokumen'] = $statusDokumen;

        if ($pendaftar->relationLoaded('wawancara') && $pendaftar->wawancara) {
            $w = $pendaftar->wawancara;
            $teksJadwal = trim($w->tanggal_wawancara . ($w->waktu_mulai ? ' pukul ' . $w->waktu_mulai . ' WIB' : ''));
            if (!empty($w->lokasi_ruangan)) {
                $teksJadwal .= ' — ' . $w->lokasi_ruangan;
            }
            if (!empty($w->status)) {
                $teksJadwal .= ' (' . $w->status;
                if (!empty($w->hasil_wawancara) && $w->hasil_wawancara !== 'Belum Ada') {
                    $teksJadwal .= ' • Hasil: ' . $w->hasil_wawancara;
                }
                $teksJadwal .= ')';
            }
            $arr['jadwal_wawancara'] = $teksJadwal;
            $arr['lokasi_wawancara'] = $w->lokasi_ruangan;
            $arr['status_wawancara'] = $w->status;
            $arr['hasil_wawancara'] = $w->hasil_wawancara;
            $arr['detail_wawancara'] = [
                'tanggal_wawancara' => $w->tanggal_wawancara,
                'waktu_mulai' => $w->waktu_mulai,
                'lokasi_ruangan' => $w->lokasi_ruangan,
                'pewawancara' => $w->pewawancara,
                'status' => $w->status,
                'hasil_wawancara' => $w->hasil_wawancara,
                'catatan_hasil' => $w->catatan_hasil,
            ];
        }

        return $arr;
    }

    public function kirimPendaftaran(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nama_lengkap_anak' => 'required|string|max:150',
            'nama_orang_tua_wali' => 'required|string|max:150',
            'nama_panggilan' => 'nullable|string|max:60',
            'jenis_kelamin' => 'nullable|in:Laki-laki,Perempuan',
            'tempat_lahir' => 'nullable|string|max:80',
            'tanggal_lahir' => 'nullable|date',
            'nik_anak' => 'nullable|string|max:20',
            'agama' => 'nullable|string|max:30',
            'nama_ayah' => 'nullable|string|max:150',
            'pekerjaan_ayah' => 'nullable|string|max:100',
            'nama_ibu' => 'nullable|string|max:150',
            'pekerjaan_ibu' => 'nullable|string|max:100',
            'anak_ke' => 'nullable|integer|min:1|max:30',
            'jumlah_saudara' => 'nullable|integer|min:1|max:30',
            'nomor_whatsapp' => 'nullable|string|max:25',
            'alamat_domisili' => 'nullable|string|max:2000',
            'asal_sekolah_tk' => 'nullable|string|max:120',
            'pilihan_program' => 'nullable|string|max:100',
            'jalur_pendaftaran' => 'nullable|in:Reguler,Inklusi',
            'gelombang_pendaftaran' => 'nullable|in:Gelombang 1,Gelombang 2,Gelombang 3',
            'kategori_pendampingan' => 'nullable|in:A,B,C',
        ], [
            'nama_lengkap_anak.required' => 'Nama lengkap calon siswa wajib diisi.',
            'nama_orang_tua_wali.required' => 'Nama orang tua atau wali wajib diisi.',
            'jenis_kelamin.in' => 'Jenis kelamin tidak valid.',
            'jalur_pendaftaran.in' => 'Jalur pendaftaran harus Reguler atau Inklusi.',
            'gelombang_pendaftaran.in' => 'Gelombang pendaftaran tidak valid.',
            'kategori_pendampingan.in' => 'Kategori pendampingan harus A, B, atau C.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'sukses' => false,
                'pesan' => $validator->errors()->first(),
            ], 422);
        }

        $fileTersimpan = [];

        try {
            do {
                $noReg = 'REG-' . date('Y') . '-' . random_int(1000, 9999);
            } while (PendaftaranSiswaBaru::where('nomor_registrasi', $noReg)->exists());

            $jalurKk = $this->simpanDokumenPpdb($request->input('dokumen_kk'), $noReg, 'kk', 'Kartu Keluarga (KK)', $fileTersimpan);
            $jalurAkta = $this->simpanDokumenPpdb($request->input('dokumen_akta'), $noReg, 'akta', 'Akta Kelahiran', $fileTersimpan);
            $jalurFoto = $this->simpanDokumenPpdb($request->input('dokumen_foto'), $noReg, 'foto', 'Pasfoto Calon Siswa', $fileTersimpan);
            $jalurIjazah = $this->simpanDokumenPpdb($request->input('dokumen_ijazah_tk'), $noReg, 'ijazah_tk', 'Ijazah / Surat Keterangan TK', $fileTersimpan);

            $namaLengkap = trim((string) $request->input('nama_lengkap_anak'));
            $namaPanggilan = trim((string) ($request->input('nama_panggilan') ?: explode(' ', $namaLengkap)[0]));

            $data = [
                'nomor_registrasi' => $noReg,
                'nama_lengkap_anak' => $namaLengkap,
                'nama_panggilan' => mb_substr($namaPanggilan, 0, 60),
                'jenis_kelamin' => $request->input('jenis_kelamin') ?: 'Laki-laki',
                'tempat_lahir' => trim((string) ($request->input('tempat_lahir') ?: 'Banyumas')),
                'tanggal_lahir' => $request->input('tanggal_lahir') ?: now()->subYears(6)->toDateString(),
                'nik_anak' => trim((string) ($request->input('nik_anak') ?: '-')),
                'agama' => trim((string) ($request->input('agama') ?: 'Islam')),
                'nama_orang_tua_wali' => trim((string) $request->input('nama_orang_tua_wali')),
                'nama_ayah' => $request->filled('nama_ayah') ? trim((string) $request->input('nama_ayah')) : null,
                'pekerjaan_ayah' => $request->filled('pekerjaan_ayah') ? trim((string) $request->input('pekerjaan_ayah')) : null,
                'nama_ibu' => $request->filled('nama_ibu') ? trim((string) $request->input('nama_ibu')) : null,
                'pekerjaan_ibu' => $request->filled('pekerjaan_ibu') ? trim((string) $request->input('pekerjaan_ibu')) : null,
                'anak_ke' => $request->filled('anak_ke') ? (int) $request->input('anak_ke') : null,
                'jumlah_saudara' => $request->filled('jumlah_saudara') ? (int) $request->input('jumlah_saudara') : null,
                'nomor_whatsapp' => trim((string) ($request->input('nomor_whatsapp') ?: '-')),
                'alamat_domisili' => trim((string) ($request->input('alamat_domisili') ?: '-')),
                'asal_sekolah_tk' => $request->filled('asal_sekolah_tk') ? trim((string) $request->input('asal_sekolah_tk')) : null,
                'pilihan_program' => trim((string) ($request->input('pilihan_program') ?: 'Reguler Bilingual Berkarakter')),
                'jalur_pendaftaran' => $request->input('jalur_pendaftaran') ?: 'Reguler',
                'gelombang_pendaftaran' => $request->input('gelombang_pendaftaran') ?: 'Gelombang 1',
                'kategori_pendampingan' => $request->filled('kategori_pendampingan') ? $request->input('kategori_pendampingan') : null,
                'status_pendaftaran' => 'Menunggu Verifikasi',
                'status_pembayaran' => 'Menunggu Pembayaran',
                'dibuat_pada' => now(),
                'dokumen_kk' => $jalurKk,
                'dokumen_akta' => $jalurAkta,
                'dokumen_foto' => $jalurFoto,
                'dokumen_ijazah_tk' => $jalurIjazah,
            ];

            if ($request->filled('kata_sandi')) {
                $data['kata_sandi'] = Hash::make((string) $request->input('kata_sandi'));
            }

            $pendaftar = PendaftaranSiswaBaru::create($data);

            return response()->json([
                'sukses' => true,
                'pesan' => "Pendaftaran berhasil dikirim. Simpan Nomor Registrasi Anda: $noReg",
                'nomor_registrasi' => $noReg,
                'data' => $this->ringkasDataPendaftarPublik($pendaftar),
            ], 201);
        } catch (\InvalidArgumentException $e) {
            $this->bersihkanFileTersimpan($fileTersimpan);
            return response()->json([
                'sukses' => false,
                'pesan' => $e->getMessage(),
            ], 422);
        } catch (\Throwable $e) {
            $this->bersihkanFileTersimpan($fileTersimpan);
            Log::error('Gagal memproses pendaftaran PPDB', [
                'exception' => get_class($e),
                'code' => $e->getCode(),
            ]);
            return response()->json([
                'sukses' => false,
                'pesan' => 'Terjadi kendala saat menyimpan pendaftaran. Pastikan ukuran serta format berkas (JPG, PNG, WEBP, atau PDF maksimal 3 MB) sudah sesuai lalu coba kembali.',
            ], 500);
        }
    }

    public function periksaStatusPendaftaran($nomorRegistrasi)
    {
        $pendaftar = PendaftaranSiswaBaru::with('wawancara')
            ->where('nomor_registrasi', strtoupper(trim($nomorRegistrasi)))
            ->first();

        if (!$pendaftar) {
            return response()->json(['sukses' => false, 'pesan' => 'Nomor registrasi tidak ditemukan.'], 404);
        }

        if ($pendaftar->status_pembayaran !== 'Lunas') {
            app(MidtransService::class)->rekonsiliasiPpdbJikaPending($pendaftar);
            $pendaftar->refresh();
            $pendaftar->load('wawancara');
        }

        return response()->json([
            'sukses' => true,
            'data' => $this->ringkasDataPendaftarPublik($pendaftar),
        ]);
    }

    /**
     * Mengambil detail tagihan pembayaran PPDB berdasarkan nomor registrasi.
     */
    public function ambilTagihanPembayaran($nomorRegistrasi)
    {
        $pendaftar = PendaftaranSiswaBaru::where('nomor_registrasi', strtoupper(trim($nomorRegistrasi)))->first();

        if (!$pendaftar) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Tagihan pendaftaran tidak ditemukan.',
            ], 404);
        }

        $midtrans = app(MidtransService::class);
        $trxTerakhir = $midtrans->rekonsiliasiPpdbJikaPending($pendaftar);
        $pendaftar->refresh();

        $instruksi = $midtrans->ekstrakInstruksiPpdb($trxTerakhir);

        return response()->json([
            'sukses' => true,
            'data' => [
                'nomor_registrasi' => $pendaftar->nomor_registrasi,
                'nama_lengkap_anak' => $pendaftar->nama_lengkap_anak,
                'pilihan_program' => $pendaftar->pilihan_program,
                'nama_orang_tua_wali' => $pendaftar->nama_orang_tua_wali,
                'nominal' => (int) ($pendaftar->nominal_biaya ?: 250000),
                'status_pembayaran' => $pendaftar->status_pembayaran,
                'status_pendaftaran' => $pendaftar->status_pendaftaran,
                'nomor_transaksi' => $trxTerakhir?->nomor_transaksi,
                'metode_pembayaran' => $trxTerakhir?->metode_pembayaran,
                'midtrans_status_transaksi' => $trxTerakhir?->midtrans_status_transaksi,
                'va_number' => $instruksi['va_number'] ?? null,
                'biller_code' => $instruksi['biller_code'] ?? null,
                'qr_url' => $instruksi['qr_url'] ?? null,
                'expiry_time' => $instruksi['expiry_time'] ?? null,
                'dibayar_pada' => $trxTerakhir?->dibayar_pada,
            ],
        ]);
    }

    /**
     * Mengambil lembar bukti pembayaran PPDB resmi (khusus transaksi sudah lunas).
     */
    public function ambilBuktiPembayaran($nomorRegistrasi)
    {
        $pendaftar = PendaftaranSiswaBaru::with('wawancara')
            ->where('nomor_registrasi', strtoupper(trim($nomorRegistrasi)))
            ->first();

        if (!$pendaftar) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Data pendaftaran dengan nomor registrasi tersebut tidak ditemukan.',
            ], 404);
        }

        if ($pendaftar->status_pembayaran !== 'Lunas') {
            app(MidtransService::class)->rekonsiliasiPpdbJikaPending($pendaftar);
            $pendaftar->refresh();
        }

        $trxLunas = TransaksiPembayaranPpdb::where('nomor_registrasi', $pendaftar->nomor_registrasi)
            ->whereIn('status_pembayaran', ['Lunas', 'Berhasil'])
            ->orderByDesc('id')
            ->first();

        if ($pendaftar->status_pembayaran !== 'Lunas' || !$trxLunas) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Bukti pembayaran resmi hanya dapat diakses setelah transaksi pembayaran PPDB dinyatakan lunas.',
            ], 403);
        }

        $wawancara = $pendaftar->wawancara;
        $jadwalTeks = $wawancara
            ? trim($wawancara->tanggal_wawancara . ($wawancara->waktu_mulai ? ' pukul ' . $wawancara->waktu_mulai . ' WIB' : ''))
            : 'Menunggu penjadwalan panitia PPDB';

        return response()->json([
            'sukses' => true,
            'data' => [
                'nomor_registrasi' => $pendaftar->nomor_registrasi,
                'nama_lengkap_anak' => $pendaftar->nama_lengkap_anak,
                'pilihan_program' => $pendaftar->pilihan_program,
                'nama_orang_tua_wali' => $pendaftar->nama_orang_tua_wali,
                'nomor_whatsapp' => $pendaftar->nomor_whatsapp,
                'status_pembayaran' => $pendaftar->status_pembayaran,
                'nomor_transaksi' => $trxLunas->nomor_transaksi,
                'nominal' => (int) ($trxLunas->nominal ?: $pendaftar->nominal_biaya ?: 250000),
                'metode_pembayaran' => $trxLunas->metode_pembayaran ?: ($trxLunas->midtrans_payment_type ?: 'Pembayaran Gateway'),
                'dibayar_pada' => $trxLunas->dibayar_pada ?: $trxLunas->diperbarui_pada,
                'kode_verifikasi' => $trxLunas->midtrans_transaction_id ?: ($trxLunas->midtrans_order_id ?: $trxLunas->nomor_transaksi),
                'jadwal_wawancara' => $jadwalTeks,
                'lokasi_wawancara' => $wawancara?->lokasi_ruangan ?: 'Kampus SD Qaryah Thayyibah Purwokerto',
            ],
        ]);
    }

    /**
     * Membuat transaksi pembayaran PPDB via Midtrans Core API.
     */
    public function bayarChargePpdb(Request $request, $nomorRegistrasi)
    {
        $pendaftar = PendaftaranSiswaBaru::where('nomor_registrasi', strtoupper(trim($nomorRegistrasi)))->first();

        if (!$pendaftar) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Data pendaftaran tidak ditemukan.',
            ], 404);
        }

        if ($pendaftar->status_pembayaran !== 'Lunas') {
            app(MidtransService::class)->rekonsiliasiPpdbJikaPending($pendaftar);
            $pendaftar->refresh();
        }

        if ($pendaftar->status_pembayaran === 'Lunas') {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Tagihan pendaftaran ini sudah lunas dan tidak dapat dibayar ulang.',
            ], 400);
        }

        $channel = strtolower(trim((string) $request->input('metode', 'bca')));
        $nominal = (int) ($pendaftar->nominal_biaya ?: 250000);
        $orderId = 'PPDB-' . $pendaftar->nomor_registrasi . '-' . time();

        $midtrans = app(MidtransService::class);
        $hasilCharge = $midtrans->chargeTagihan(
            $channel,
            $orderId,
            $nominal,
            [
                [
                    'id' => 'PPDB-' . $pendaftar->nomor_registrasi,
                    'price' => $nominal,
                    'quantity' => 1,
                    'name' => 'Biaya Pendaftaran PPDB SD Qita',
                ],
            ],
            [
                'first_name' => $pendaftar->nama_lengkap_anak,
                'email' => $pendaftar->email_orang_tua ?: 'ppdb@sdqita.sch.id',
                'phone' => $pendaftar->nomor_whatsapp ?: '087711555501',
            ]
        );

        if (!($hasilCharge['sukses'] ?? false)) {
            return response()->json([
                'sukses' => false,
                'pesan' => $hasilCharge['pesan'] ?? 'Gagal memproses pembayaran Midtrans.',
            ], 422);
        }

        $trx = TransaksiPembayaranPpdb::create([
            'nomor_transaksi' => $orderId,
            'nomor_registrasi' => $pendaftar->nomor_registrasi,
            'nominal' => $nominal,
            'status_pembayaran' => 'Menunggu Pembayaran',
            'metode_pembayaran' => $hasilCharge['metode_label'] ?? $channel,
            'midtrans_order_id' => $orderId,
            'midtrans_transaction_id' => $hasilCharge['transaction_id'] ?? null,
            'midtrans_payment_type' => $hasilCharge['payment_type'] ?? $channel,
            'midtrans_status_transaksi' => $hasilCharge['transaction_status'] ?? 'pending',
            'rincian_notifikasi_raw' => json_encode($hasilCharge),
        ]);

        return response()->json([
            'sukses' => true,
            'pesan' => 'Transaksi pembayaran Midtrans berhasil dibuat.',
            'data' => array_merge($hasilCharge, [
                'nomor_registrasi' => $pendaftar->nomor_registrasi,
                'nomor_transaksi' => $trx->nomor_transaksi,
                'nominal' => $nominal,
            ]),
        ]);
    }

    public function kirimPesanKontak(Request $request)
    {
        try {
            PesanKontak::create([
                'nama_pengirim' => $request->nama_pengirim,
                'email' => $request->email,
                'nomor_telepon' => $request->nomor_telepon,
                'subjek' => $request->subjek,
                'isi_pesan' => $request->isi_pesan,
                'status_dibaca' => 0,
                'dibuat_pada' => now(),
            ]);

            return response()->json(['sukses' => true, 'pesan' => 'Pesan Anda telah berhasil dikirim ke pihak sekolah.']);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => $e->getMessage()], 500);
        }
    }

    public function ambilTestimoni()
    {
        return response()->json([
            'sukses' => true,
            'data' => Testimoni::where('status_publikasi', 1)
                ->orderBy('tanggal_dibuat', 'desc')
                ->get(),
        ]);
    }

    public function kirimTestimoni(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nama_pengirim' => 'required|string|min:2|max:120',
            'kategori_pengirim' => 'required|in:Orang Tua/Wali,Alumni,Pengunjung',
            'isi_testimoni' => 'required|string|min:10|max:1000',
        ], [
            'nama_pengirim.required' => 'Nama pengirim testimoni wajib diisi.',
            'nama_pengirim.min' => 'Nama pengirim minimal 2 karakter.',
            'kategori_pengirim.required' => 'Kategori pengirim wajib dipilih.',
            'kategori_pengirim.in' => 'Kategori pengirim harus berupa Orang Tua/Wali, Alumni, atau Pengunjung.',
            'isi_testimoni.required' => 'Isi testimoni wajib diisi.',
            'isi_testimoni.min' => 'Isi testimoni minimal 10 karakter.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'sukses' => false,
                'pesan' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        try {
            $testimoni = Testimoni::create([
                'nama_pengirim' => trim((string) $request->nama_pengirim),
                'kategori_pengirim' => $request->kategori_pengirim,
                'isi_testimoni' => trim((string) $request->isi_testimoni),
                'status_publikasi' => 0,
                'tanggal_dibuat' => now(),
            ]);

            return response()->json([
                'sukses' => true,
                'pesan' => 'Testimoni Anda telah diterima dan menunggu moderasi admin.',
                'data' => $testimoni,
            ], 201);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal menyimpan testimoni: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Webhook Midtrans dengan Validasi Signature Key, Nominal & Idempotensi (PPDB, Tagihan, Top-Up Tabungan)
     */
    public function tanganiWebhookMidtrans(Request $request)
    {
        try {
            $notif = $request->all();
            $orderId = trim((string) ($notif['order_id'] ?? ''));
            $statusCode = (string) ($notif['status_code'] ?? '');
            $grossAmount = (string) ($notif['gross_amount'] ?? '');
            $signatureKey = trim((string) ($notif['signature_key'] ?? ''));

            if ($orderId === '' || $signatureKey === '') {
                return response()->json(['sukses' => false, 'pesan' => 'Data webhook tidak lengkap.'], 400);
            }

            $midtrans = app(MidtransService::class);

            // Verifikasi signature SHA-512 Midtrans
            if (!$midtrans->verifikasiSignature($orderId, $statusCode, $grossAmount, $signatureKey)) {
                Log::warning('Midtrans webhook ditolak: signature_key tidak cocok', [
                    'order_id' => $orderId,
                    'status_code' => $statusCode,
                    'gross_amount' => $grossAmount,
                    'transaction_status' => $notif['transaction_status'] ?? null,
                ]);
                return response()->json(['sukses' => false, 'pesan' => 'Signature Key tidak valid.'], 403);
            }

            $hasilTagihan = $midtrans->terapkanStatusKeTransaksiTagihan($orderId, $notif);
            $hasilTopup = $midtrans->terapkanStatusKeTransaksiTopup($orderId, $notif);
            $hasilPpdb = $midtrans->terapkanStatusKeTransaksiPpdb($orderId, $notif);

            if (
                ($hasilTagihan['nominal_tidak_cocok'] ?? false) ||
                ($hasilTopup['nominal_tidak_cocok'] ?? false) ||
                ($hasilPpdb['nominal_tidak_cocok'] ?? false)
            ) {
                return response()->json(['sukses' => false, 'pesan' => 'Nominal transaksi tidak sesuai dengan tagihan.'], 422);
            }

            return response()->json(['sukses' => true, 'pesan' => 'Webhook Midtrans berhasil diproses.']);
        } catch (\Throwable $e) {
            Log::error('Kesalahan memproses webhook Midtrans', ['exception' => get_class($e)]);
            return response()->json(['sukses' => false, 'pesan' => 'Kendala memproses notifikasi pembayaran.'], 500);
        }
    }
}
