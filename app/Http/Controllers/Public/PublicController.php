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
use Illuminate\Support\Facades\Validator;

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

    public function kirimPendaftaran(Request $request)
    {
        try {
            $noReg = 'REG-' . date('Y') . '-' . rand(1000, 9999);
            $data = $request->all();
            $data['nomor_registrasi'] = $noReg;
            $data['status_pendaftaran'] = 'Menunggu Verifikasi';
            $data['status_pembayaran'] = 'Menunggu Pembayaran';
            $data['dibuat_pada'] = now();

            if (!empty($data['kata_sandi'])) {
                $data['kata_sandi'] = Hash::make($data['kata_sandi']);
            }

            $pendaftar = PendaftaranSiswaBaru::create($data);

            return response()->json([
                'sukses' => true,
                'pesan' => "Pendaftaran berhasil dikirim. Simpan Nomor Registrasi Anda: $noReg",
                'nomor_registrasi' => $noReg,
                'data' => $pendaftar,
            ], 201);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal mengirim pendaftaran: ' . $e->getMessage()], 500);
        }
    }

    public function periksaStatusPendaftaran($nomorRegistrasi)
    {
        $pendaftar = PendaftaranSiswaBaru::where('nomor_registrasi', strtoupper(trim($nomorRegistrasi)))->first();

        if (!$pendaftar) {
            return response()->json(['sukses' => false, 'pesan' => 'Nomor registrasi tidak ditemukan.'], 404);
        }

        return response()->json(['sukses' => true, 'data' => $pendaftar]);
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

        $trxTerakhir = TransaksiPembayaranPpdb::where('nomor_registrasi', $pendaftar->nomor_registrasi)
            ->orderByDesc('id')
            ->first();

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
     * Webhook Midtrans dengan Validasi Signature Key & Idempotensi (menggunakan MidtransService)
     */
    public function tanganiWebhookMidtrans(Request $request)
    {
        try {
            $notif = $request->all();
            $orderId = $notif['order_id'] ?? '';
            $statusCode = $notif['status_code'] ?? '';
            $grossAmount = $notif['gross_amount'] ?? '';
            $signatureKey = $notif['signature_key'] ?? '';

            if ($orderId === '' || $signatureKey === '') {
                return response()->json(['sukses' => false, 'pesan' => 'Data webhook tidak lengkap.'], 400);
            }

            $midtrans = app(MidtransService::class);

            // Verifikasi signature menggunakan MidtransService
            if (!$midtrans->verifikasiSignature($orderId, $statusCode, $grossAmount, $signatureKey)) {
                return response()->json(['sukses' => false, 'pesan' => 'Signature Key tidak valid.'], 403);
            }

            return DB::transaction(function () use ($midtrans, $orderId, $notif) {
                // 1. Proses tagihan siswa (idempoten via MidtransService)
                $hasilTagihan = $midtrans->terapkanStatusKeTransaksiTagihan($orderId, $notif);

                // 2. Proses top-up tabungan siswa (idempoten via MidtransService)
                $hasilTopup = $midtrans->terapkanStatusKeTransaksiTopup($orderId, $notif);

                // 3. Proses pembayaran PPDB (tetap dipertahankan)
                $trxPpdb = TransaksiPembayaranPpdb::where('midtrans_order_id', $orderId)->first();
                if ($trxPpdb) {
                    $transactionStatus = strtolower((string) ($notif['transaction_status'] ?? ''));
                    $fraudStatus = strtolower((string) ($notif['fraud_status'] ?? 'accept'));
                    $statusBerhasil = ($transactionStatus === 'settlement')
                        || ($transactionStatus === 'capture' && $fraudStatus === 'accept');

                    if ($statusBerhasil) {
                        $trxPpdb->status_pembayaran = 'Berhasil';
                        $trxPpdb->dibayar_pada = now();
                        $trxPpdb->save();

                        PendaftaranSiswaBaru::where('nomor_registrasi', $trxPpdb->nomor_registrasi)
                            ->update(['status_pembayaran' => 'Lunas']);
                    } elseif (in_array($transactionStatus, ['cancel', 'deny', 'expire'])) {
                        if ($trxPpdb->status_pembayaran !== 'Berhasil') {
                            $trxPpdb->status_pembayaran = 'Gagal';
                            $trxPpdb->save();
                        }
                    }
                }

                return response()->json(['sukses' => true, 'pesan' => 'Webhook Midtrans berhasil diproses.']);
            });
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Kendala webhook: ' . $e->getMessage()], 500);
        }
    }
}
