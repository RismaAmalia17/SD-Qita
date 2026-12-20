<?php

namespace App\Services;

use App\Models\DataSiswaAktif;
use App\Models\NotifikasiAdmin;
use App\Models\PendaftaranSiswaBaru;
use App\Models\TabunganSiswa;
use App\Models\TagihanSiswa;
use App\Models\TransaksiPembayaranPpdb;
use App\Models\TransaksiPembayaranTagihan;
use App\Models\TransaksiTabunganSiswa;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MidtransService
{
    private string $serverKey;
    private bool $isProduction;
    private string $apiBaseUrl;

    public const CHANNEL_LABELS = [
        'bca'     => 'BCA Virtual Account',
        'bri'     => 'BRI Virtual Account',
        'bni'     => 'BNI Virtual Account',
        'mandiri' => 'Mandiri Bill Payment',
        'permata' => 'Permata Virtual Account',
        'cimb'    => 'CIMB Niaga Virtual Account',
        'qris'    => 'QRIS (E-Wallet & Mobile Banking)',
    ];

    public function __construct()
    {
        $this->serverKey = trim((string) env('MIDTRANS_SERVER_KEY', ''));
        $this->isProduction = filter_var(env('MIDTRANS_IS_PRODUCTION', false), FILTER_VALIDATE_BOOLEAN);
        $this->apiBaseUrl = $this->isProduction
            ? 'https://api.midtrans.com/v2'
            : 'https://api.sandbox.midtrans.com/v2';
    }

    public function isConfigured(): bool
    {
        return $this->serverKey !== '';
    }

    /**
     * Membuat transaksi Core API Midtrans (/v2/charge) sesuai channel pembayaran.
     */
    public function chargeTagihan(
        string $channel,
        string $orderId,
        int $grossAmount,
        array $itemDetails,
        array $customerDetails
    ): array {
        if (!$this->isConfigured()) {
            return [
                'sukses' => false,
                'pesan' => 'MIDTRANS_SERVER_KEY belum dikonfigurasi di file .env.',
            ];
        }

        $channelLower = strtolower(trim($channel));
        if (!array_key_exists($channelLower, self::CHANNEL_LABELS)) {
            return [
                'sukses' => false,
                'pesan' => 'Metode pembayaran Midtrans tidak didukung atau belum diaktifkan.',
            ];
        }

        $payload = [
            'transaction_details' => [
                'order_id'     => $orderId,
                'gross_amount' => $grossAmount,
            ],
            'item_details'     => $itemDetails,
            'customer_details' => $customerDetails,
        ];

        if (in_array($channelLower, ['bca', 'bri', 'bni', 'cimb'], true)) {
            $payload['payment_type'] = 'bank_transfer';
            $payload['bank_transfer'] = ['bank' => $channelLower];
        } elseif ($channelLower === 'permata') {
            $payload['payment_type'] = 'permata';
        } elseif ($channelLower === 'mandiri') {
            $payload['payment_type'] = 'echannel';
            $payload['echannel'] = [
                'bill_info1' => 'Pembayaran Tagihan SD Qita',
                'bill_info2' => $orderId,
            ];
        } elseif ($channelLower === 'qris') {
            $payload['payment_type'] = 'qris';
            $payload['qris'] = ['acquirer' => 'gopay'];
        }

        try {
            $response = Http::withBasicAuth($this->serverKey, '')
                ->acceptJson()
                ->timeout(20)
                ->post("{$this->apiBaseUrl}/charge", $payload);

            $body = $response->json() ?? [];
            $statusCode = (string) ($body['status_code'] ?? $response->status());

            if (!$response->successful() || !in_array($statusCode, ['200', '201'], true)) {
                return [
                    'sukses' => false,
                    'pesan'  => $body['status_message'] ?? 'Gagal membuat transaksi di Midtrans.',
                    'raw'    => $body,
                ];
            }

            // Ekstrak instruksi pembayaran dari respons resmi Midtrans
            $vaNumber = null;
            $billerCode = null;
            $qrUrl = null;

            if (!empty($body['va_numbers'][0]['va_number'])) {
                $vaNumber = $body['va_numbers'][0]['va_number'];
            } elseif (!empty($body['permata_va_number'])) {
                $vaNumber = $body['permata_va_number'];
            } elseif (!empty($body['bill_key'])) {
                $vaNumber = $body['bill_key'];
                $billerCode = $body['biller_code'] ?? null;
            }

            if (!empty($body['actions']) && is_array($body['actions'])) {
                foreach ($body['actions'] as $action) {
                    if (($action['name'] ?? '') === 'generate-qr-code' && !empty($action['url'])) {
                        $qrUrl = $action['url'];
                        break;
                    }
                }
            }

            return [
                'sukses'             => true,
                'channel'            => $channelLower,
                'metode_label'       => self::CHANNEL_LABELS[$channelLower],
                'order_id'           => $body['order_id'] ?? $orderId,
                'transaction_id'     => $body['transaction_id'] ?? null,
                'payment_type'       => $body['payment_type'] ?? ($payload['payment_type'] ?? null),
                'transaction_status' => $body['transaction_status'] ?? 'pending',
                'va_number'          => $vaNumber,
                'biller_code'        => $billerCode,
                'qr_url'             => $qrUrl,
                'expiry_time'        => $body['expiry_time'] ?? null,
                'raw'                => $body,
            ];
        } catch (\Throwable $e) {
            return [
                'sukses' => false,
                'pesan'  => 'Gagal terhubung ke Midtrans API: ' . $e->getMessage(),
            ];
        }
    }

    /**
     * Memeriksa status transaksi terbaru ke Midtrans Status API (/v2/{order_id}/status).
     */
    public function cekStatusTransaksi(string $orderId): array
    {
        if (!$this->isConfigured()) {
            return ['sukses' => false, 'pesan' => 'Server Key Midtrans belum dikonfigurasi.'];
        }

        try {
            $response = Http::withBasicAuth($this->serverKey, '')
                ->acceptJson()
                ->timeout(15)
                ->get("{$this->apiBaseUrl}/{$orderId}/status");

            $body = $response->json() ?? [];
            if (!$response->successful() || empty($body['transaction_status'])) {
                return [
                    'sukses' => false,
                    'pesan'  => $body['status_message'] ?? 'Status transaksi belum tersedia di Midtrans.',
                    'raw'    => $body,
                ];
            }

            return [
                'sukses' => true,
                'data'   => $body,
            ];
        } catch (\Throwable $e) {
            return [
                'sukses' => false,
                'pesan'  => 'Gagal memeriksa status Midtrans: ' . $e->getMessage(),
            ];
        }
    }

    /**
     * Verifikasi SHA512 signature_key resmi dari Midtrans Notification.
     */
    public function verifikasiSignature(
        string $orderId,
        string $statusCode,
        string $grossAmount,
        string $signatureKey
    ): bool {
        if (
            $orderId === '' ||
            $statusCode === '' ||
            $grossAmount === '' ||
            $signatureKey === '' ||
            $this->serverKey === ''
        ) {
            return false;
        }

        $sigClean = strtolower(trim($signatureKey));
        if (strlen($sigClean) !== 128 || !ctype_xdigit($sigClean)) {
            return false;
        }

        $kandidatGross = [$grossAmount];
        if (preg_match('/^\d+$/', $grossAmount)) {
            $kandidatGross[] = $grossAmount . '.00';
        } elseif (is_numeric($grossAmount)) {
            $format2 = number_format((float) $grossAmount, 2, '.', '');
            if ($format2 !== $grossAmount) {
                $kandidatGross[] = $format2;
            }
        }

        foreach (array_unique($kandidatGross) as $grossKandidat) {
            $expected = hash('sha512', $orderId . $statusCode . $grossKandidat . $this->serverKey);
            if (hash_equals($expected, $sigClean)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Memastikan nominal pada notifikasi/respons Midtrans cocok dengan tagihan lokal.
     */
    public function nominalCocok(int $nominalLokal, array $notif): bool
    {
        if (!isset($notif['gross_amount']) || $notif['gross_amount'] === '') {
            return true;
        }
        if (!is_numeric($notif['gross_amount'])) {
            return false;
        }
        return (int) round((float) $notif['gross_amount']) === $nominalLokal;
    }

    /**
     * Mengekstrak instruksi VA / QRIS dari kolom rincian_notifikasi_raw transaksi PPDB.
     */
    public function ekstrakInstruksiPpdb(?TransaksiPembayaranPpdb $trx): array
    {
        if (!$trx || empty($trx->rincian_notifikasi_raw)) {
            return [];
        }

        $raw = is_array($trx->rincian_notifikasi_raw)
            ? $trx->rincian_notifikasi_raw
            : json_decode((string) $trx->rincian_notifikasi_raw, true);

        if (!is_array($raw)) {
            return [];
        }

        $sumber = isset($raw['charge']) && is_array($raw['charge']) ? $raw['charge'] : $raw;
        $vaNumber = $sumber['va_number'] ?? ($sumber['permata_va_number'] ?? ($sumber['bill_key'] ?? null));
        if (!$vaNumber && !empty($sumber['va_numbers'][0]['va_number'])) {
            $vaNumber = $sumber['va_numbers'][0]['va_number'];
        }

        $qrUrl = $sumber['qr_url'] ?? null;
        if (!$qrUrl && !empty($sumber['actions']) && is_array($sumber['actions'])) {
            foreach ($sumber['actions'] as $act) {
                if (($act['name'] ?? '') === 'generate-qr-code' && !empty($act['url'])) {
                    $qrUrl = $act['url'];
                    break;
                }
            }
        }

        return array_filter([
            'va_number' => $vaNumber,
            'biller_code' => $sumber['biller_code'] ?? null,
            'qr_url' => $qrUrl,
            'expiry_time' => $sumber['expiry_time'] ?? null,
        ], fn ($v) => $v !== null && $v !== '');
    }

    /**
     * Memproses perubahan status Midtrans untuk transaksi PPDB secara atomik & idempoten.
     */
    public function terapkanStatusKeTransaksiPpdb(string $orderId, array $notif): array
    {
        return DB::transaction(function () use ($orderId, $notif) {
            $trx = TransaksiPembayaranPpdb::where('midtrans_order_id', $orderId)
                ->orWhere('nomor_transaksi', $orderId)
                ->lockForUpdate()
                ->first();

            if (!$trx) {
                return ['ditemukan' => false, 'berhasil' => false];
            }

            if (!$this->nominalCocok((int) $trx->nominal, $notif)) {
                Log::warning('Nominal transaksi PPDB tidak cocok dengan notifikasi Midtrans', [
                    'order_id' => $orderId,
                    'nominal_lokal' => (int) $trx->nominal,
                    'gross_amount_midtrans' => $notif['gross_amount'] ?? null,
                ]);
                return ['ditemukan' => true, 'berhasil' => false, 'nominal_tidak_cocok' => true];
            }

            $pendaftar = PendaftaranSiswaBaru::where('nomor_registrasi', $trx->nomor_registrasi)
                ->lockForUpdate()
                ->first();

            $transactionStatus = strtolower((string) ($notif['transaction_status'] ?? ''));
            $fraudStatus = strtolower((string) ($notif['fraud_status'] ?? 'accept'));

            $rawLama = json_decode((string) $trx->rincian_notifikasi_raw, true);
            if (!is_array($rawLama)) {
                $rawLama = [];
            }
            $chargeAwal = isset($rawLama['charge']) && is_array($rawLama['charge']) ? $rawLama['charge'] : $rawLama;
            $riwayat = isset($rawLama['riwayat_notifikasi']) && is_array($rawLama['riwayat_notifikasi'])
                ? $rawLama['riwayat_notifikasi']
                : [];
            $riwayat[] = [
                'waktu' => now()->toDateTimeString(),
                'transaction_status' => $transactionStatus,
                'status_code' => $notif['status_code'] ?? null,
                'payment_type' => $notif['payment_type'] ?? null,
                'gross_amount' => $notif['gross_amount'] ?? null,
            ];
            $trx->rincian_notifikasi_raw = json_encode([
                'charge' => $chargeAwal,
                'webhook_terakhir' => [
                    'transaction_status' => $transactionStatus,
                    'transaction_id' => $notif['transaction_id'] ?? null,
                    'payment_type' => $notif['payment_type'] ?? null,
                    'settlement_time' => $notif['settlement_time'] ?? null,
                    'gross_amount' => $notif['gross_amount'] ?? null,
                ],
                'riwayat_notifikasi' => array_slice($riwayat, -15),
            ]);

            if (!empty($notif['transaction_id'])) {
                $trx->midtrans_transaction_id = $notif['transaction_id'];
            }
            if (!empty($notif['payment_type'])) {
                $trx->midtrans_payment_type = $notif['payment_type'];
            }
            if ($transactionStatus !== '') {
                $trx->midtrans_status_transaksi = $transactionStatus;
            }

            $statusSebelumnya = $trx->status_pembayaran;
            $statusSahBerhasil = ($transactionStatus === 'settlement')
                || ($transactionStatus === 'capture' && $fraudStatus === 'accept');

            if ($statusSahBerhasil) {
                $trx->status_pembayaran = 'Lunas';
                if (!$trx->dibayar_pada) {
                    $trx->dibayar_pada = now();
                }
                $trx->save();

                if ($pendaftar && $pendaftar->status_pembayaran !== 'Lunas') {
                    $pendaftar->status_pembayaran = 'Lunas';
                    $pendaftar->save();
                }

                if ($statusSebelumnya !== 'Lunas') {
                    $this->catatNotifikasiAdmin(
                        'Pembayaran PPDB Berhasil',
                        "Biaya registrasi PPDB {$trx->nomor_registrasi} lunas via {$trx->metode_pembayaran}",
                        'pembayaran_ppdb',
                        $trx->nomor_registrasi,
                        $trx->nomor_transaksi,
                        (int) $trx->nominal
                    );
                }

                return [
                    'ditemukan' => true,
                    'berhasil' => true,
                    'idempoten' => ($statusSebelumnya === 'Lunas'),
                    'status_pembayaran' => 'Lunas',
                    'transaksi' => $trx,
                ];
            }

            if ($statusSebelumnya !== 'Lunas') {
                if ($transactionStatus === 'expire') {
                    $trx->status_pembayaran = 'Kadaluarsa';
                    if ($pendaftar && $pendaftar->status_pembayaran !== 'Lunas') {
                        $pendaftar->status_pembayaran = 'Kadaluarsa';
                        $pendaftar->save();
                    }
                } elseif (in_array($transactionStatus, ['deny', 'failure'], true)) {
                    $trx->status_pembayaran = 'Gagal';
                    if ($pendaftar && $pendaftar->status_pembayaran !== 'Lunas') {
                        $pendaftar->status_pembayaran = 'Gagal';
                        $pendaftar->save();
                    }
                } elseif ($transactionStatus === 'cancel') {
                    $trx->status_pembayaran = 'Dibatalkan';
                    if ($pendaftar && $pendaftar->status_pembayaran !== 'Lunas') {
                        $pendaftar->status_pembayaran = 'Dibatalkan';
                        $pendaftar->save();
                    }
                } elseif ($transactionStatus === 'pending') {
                    $trx->status_pembayaran = 'Menunggu Pembayaran';
                }
            }

            $trx->save();

            return [
                'ditemukan' => true,
                'berhasil' => false,
                'idempoten' => false,
                'status_pembayaran' => $trx->status_pembayaran,
                'transaksi' => $trx,
            ];
        });
    }

    /**
     * Rekonsiliasi transaksi PPDB yang masih pending menggunakan Midtrans Get Status API (/v2/{order_id}/status).
     */
    public function rekonsiliasiPpdbJikaPending(PendaftaranSiswaBaru $pendaftar): ?TransaksiPembayaranPpdb
    {
        if ($pendaftar->status_pembayaran === 'Lunas') {
            return TransaksiPembayaranPpdb::where('nomor_registrasi', $pendaftar->nomor_registrasi)
                ->orderByDesc('id')
                ->first();
        }

        $sudahAdaLunas = TransaksiPembayaranPpdb::where('nomor_registrasi', $pendaftar->nomor_registrasi)
            ->where('status_pembayaran', 'Lunas')
            ->orderByDesc('id')
            ->first();
        if ($sudahAdaLunas) {
            $pendaftar->status_pembayaran = 'Lunas';
            $pendaftar->save();
            return $sudahAdaLunas;
        }

        $kandidatTrx = TransaksiPembayaranPpdb::where('nomor_registrasi', $pendaftar->nomor_registrasi)
            ->where('status_pembayaran', 'Menunggu Pembayaran')
            ->whereNotNull('midtrans_order_id')
            ->where('midtrans_order_id', '!=', '')
            ->orderByDesc('id')
            ->limit(5)
            ->get();

        foreach ($kandidatTrx as $trx) {
            $hasilCek = $this->cekStatusTransaksi((string) $trx->midtrans_order_id);
            if ($hasilCek['sukses'] ?? false) {
                $hasil = $this->terapkanStatusKeTransaksiPpdb((string) $trx->midtrans_order_id, $hasilCek['data'] ?? []);
                if ($hasil['berhasil'] ?? false) {
                    $pendaftar->refresh();
                    return $hasil['transaksi'];
                }
            }
        }

        return TransaksiPembayaranPpdb::where('nomor_registrasi', $pendaftar->nomor_registrasi)
            ->orderByDesc('id')
            ->first();
    }

    /**
     * Memproses perubahan status Midtrans secara idempoten dan memperbarui tagihan siswa.
     */
    public function terapkanStatusKeTransaksiTagihan(string $orderId, array $notif): array
    {
        return DB::transaction(function () use ($orderId, $notif) {
            $trx = TransaksiPembayaranTagihan::where('midtrans_order_id', $orderId)
                ->lockForUpdate()
                ->first();

            if (!$trx) {
                return ['ditemukan' => false, 'berhasil' => false];
            }

            if (!$this->nominalCocok((int) $trx->nominal, $notif)) {
                Log::warning('Nominal transaksi tagihan tidak cocok dengan notifikasi Midtrans', [
                    'order_id' => $orderId,
                    'nominal_lokal' => (int) $trx->nominal,
                    'gross_amount_midtrans' => $notif['gross_amount'] ?? null,
                ]);
                return ['ditemukan' => true, 'berhasil' => false, 'nominal_tidak_cocok' => true];
            }

            $transactionStatus = strtolower((string) ($notif['transaction_status'] ?? ''));
            $fraudStatus = strtolower((string) ($notif['fraud_status'] ?? 'accept'));

            // Simpan riwayat notifikasi untuk audit trail
            $riwayat = is_array($trx->riwayat_notifikasi) ? $trx->riwayat_notifikasi : [];
            $riwayat[] = [
                'waktu'              => now()->toDateTimeString(),
                'transaction_status' => $transactionStatus,
                'status_code'        => $notif['status_code'] ?? null,
                'payment_type'       => $notif['payment_type'] ?? null,
                'gross_amount'       => $notif['gross_amount'] ?? null,
            ];
            $trx->riwayat_notifikasi = $riwayat;
            $trx->midtrans_transaction_status = $transactionStatus ?: $trx->midtrans_transaction_status;
            if (!empty($notif['transaction_id'])) {
                $trx->midtrans_transaction_id = $notif['transaction_id'];
            }
            if (!empty($notif['payment_type'])) {
                $trx->midtrans_payment_type = $notif['payment_type'];
            }

            $statusSebelumnya = $trx->status_transaksi;
            $statusSahBerhasil = ($transactionStatus === 'settlement')
                || ($transactionStatus === 'capture' && $fraudStatus === 'accept');

            if ($statusSahBerhasil) {
                // Idempotency guard: jika sudah Berhasil sebelumnya, JANGAN tambah nominal_terbayar lagi!
                if ($statusSebelumnya !== 'Berhasil') {
                    $trx->status_transaksi = 'Berhasil';
                    $trx->dibayar_pada = now();
                    $trx->save();

                    $tagihan = TagihanSiswa::where('nomor_tagihan', $trx->nomor_tagihan)
                        ->lockForUpdate()
                        ->first();

                    if ($tagihan) {
                        $tagihan->nominal_terbayar = (int) $tagihan->nominal_terbayar + (int) $trx->nominal;
                        $tagihan->status = ($tagihan->nominal_terbayar >= $tagihan->nominal) ? 'Lunas' : 'Cicilan';
                        $tagihan->save();
                    }

                    $judulTagihan = $tagihan->judul_tagihan ?? $trx->keterangan ?? $trx->nomor_tagihan;
                    $this->catatNotifikasiAdmin(
                        'Pembayaran Tagihan Berhasil',
                        "Pembayaran {$judulTagihan} via {$trx->metode_pembayaran}",
                        'pembayaran_tagihan',
                        $trx->nomor_registrasi,
                        $trx->nomor_transaksi,
                        (int) $trx->nominal
                    );
                } else {
                    $trx->save();
                }

                return [
                    'ditemukan'        => true,
                    'berhasil'         => true,
                    'idempoten'        => ($statusSebelumnya === 'Berhasil'),
                    'status_transaksi' => 'Berhasil',
                    'transaksi'        => $trx,
                ];
            }

            if ($transactionStatus === 'expire') {
                if ($statusSebelumnya !== 'Berhasil' && $statusSebelumnya !== 'Kedaluwarsa') {
                    $trx->status_transaksi = 'Kedaluwarsa';
                    $this->catatNotifikasiAdmin(
                        'Pembayaran Tagihan Kedaluwarsa',
                        "Transaksi {$trx->nomor_transaksi} telah kedaluwarsa.",
                        'pembayaran_gagal',
                        $trx->nomor_registrasi,
                        $trx->nomor_transaksi,
                        (int) $trx->nominal
                    );
                }
            } elseif (in_array($transactionStatus, ['cancel', 'deny', 'failure'], true)) {
                if ($statusSebelumnya !== 'Berhasil' && $statusSebelumnya !== 'Gagal') {
                    $trx->status_transaksi = 'Gagal';
                    $this->catatNotifikasiAdmin(
                        'Pembayaran Tagihan Gagal',
                        "Transaksi {$trx->nomor_transaksi} dibatalkan atau gagal ({$transactionStatus}).",
                        'pembayaran_gagal',
                        $trx->nomor_registrasi,
                        $trx->nomor_transaksi,
                        (int) $trx->nominal
                    );
                }
            } elseif ($transactionStatus === 'pending') {
                if ($statusSebelumnya !== 'Berhasil') {
                    $trx->status_transaksi = 'Menunggu Pembayaran';
                }
            }

            $trx->save();

            return [
                'ditemukan'        => true,
                'berhasil'         => false,
                'idempoten'        => false,
                'status_transaksi' => $trx->status_transaksi,
                'transaksi'        => $trx,
            ];
        });
    }

    /**
     * Memproses perubahan status Midtrans untuk Top-Up Tabungan secara atomik & idempoten.
     */
    public function terapkanStatusKeTransaksiTopup(string $orderId, array $notif): array
    {
        return DB::transaction(function () use ($orderId, $notif) {
            $trx = TransaksiTabunganSiswa::where('midtrans_order_id', $orderId)
                ->lockForUpdate()
                ->first();

            if (!$trx) {
                return ['ditemukan' => false, 'berhasil' => false];
            }

            if (!$this->nominalCocok((int) $trx->nominal, $notif)) {
                Log::warning('Nominal top-up tabungan tidak cocok dengan notifikasi Midtrans', [
                    'order_id' => $orderId,
                    'nominal_lokal' => (int) $trx->nominal,
                    'gross_amount_midtrans' => $notif['gross_amount'] ?? null,
                ]);
                return ['ditemukan' => true, 'berhasil' => false, 'nominal_tidak_cocok' => true];
            }

            $transactionStatus = strtolower((string) ($notif['transaction_status'] ?? ''));
            $fraudStatus = strtolower((string) ($notif['fraud_status'] ?? 'accept'));

            $riwayat = is_array($trx->riwayat_notifikasi) ? $trx->riwayat_notifikasi : [];
            $riwayat[] = [
                'waktu'              => now()->toDateTimeString(),
                'transaction_status' => $transactionStatus,
                'status_code'        => $notif['status_code'] ?? null,
                'payment_type'       => $notif['payment_type'] ?? null,
                'gross_amount'       => $notif['gross_amount'] ?? null,
            ];
            $trx->riwayat_notifikasi = $riwayat;
            $trx->midtrans_transaction_status = $transactionStatus ?: $trx->midtrans_transaction_status;
            if (!empty($notif['transaction_id'])) {
                $trx->midtrans_transaction_id = $notif['transaction_id'];
            }
            if (!empty($notif['payment_type'])) {
                $trx->midtrans_payment_type = $notif['payment_type'];
            }

            $statusSebelumnya = $trx->status;
            $statusSahBerhasil = ($transactionStatus === 'settlement')
                || ($transactionStatus === 'capture' && $fraudStatus === 'accept');

            if ($statusSahBerhasil) {
                if ($statusSebelumnya !== 'Berhasil') {
                    $tabungan = TabunganSiswa::where('nomor_registrasi', $trx->nomor_registrasi)
                        ->lockForUpdate()
                        ->first();
                    if (!$tabungan) {
                        $tabungan = TabunganSiswa::create([
                            'nomor_registrasi' => $trx->nomor_registrasi,
                            'saldo' => 0,
                            'diperbarui_pada' => now(),
                        ]);
                    }

                    $saldoSebelum = (int) $tabungan->saldo;
                    $saldoSesudah = $saldoSebelum + (int) $trx->nominal;

                    $tabungan->saldo = $saldoSesudah;
                    $tabungan->diperbarui_pada = now();
                    $tabungan->save();

                    $trx->saldo_sebelum = $saldoSebelum;
                    $trx->saldo_sesudah = $saldoSesudah;
                    $trx->status = 'Berhasil';
                    $trx->save();

                    $this->catatNotifikasiAdmin(
                        'Top-Up Tabungan Berhasil',
                        "Top-Up tabungan siswa via {$trx->metode}",
                        'topup_tabungan',
                        $trx->nomor_registrasi,
                        $trx->nomor_transaksi,
                        (int) $trx->nominal
                    );
                } else {
                    $trx->save();
                }

                return [
                    'ditemukan'        => true,
                    'berhasil'         => true,
                    'idempoten'        => ($statusSebelumnya === 'Berhasil'),
                    'status_transaksi' => 'Berhasil',
                    'transaksi'        => $trx,
                ];
            }

            if ($transactionStatus === 'expire') {
                if ($statusSebelumnya !== 'Berhasil' && $statusSebelumnya !== 'Kedaluwarsa') {
                    $trx->status = 'Kedaluwarsa';
                    $this->catatNotifikasiAdmin(
                        'Top-Up Tabungan Kedaluwarsa',
                        "Top-Up {$trx->nomor_transaksi} telah kedaluwarsa.",
                        'pembayaran_gagal',
                        $trx->nomor_registrasi,
                        $trx->nomor_transaksi,
                        (int) $trx->nominal
                    );
                }
            } elseif (in_array($transactionStatus, ['cancel', 'deny', 'failure'], true)) {
                if ($statusSebelumnya !== 'Berhasil' && $statusSebelumnya !== 'Gagal') {
                    $trx->status = 'Gagal';
                    $this->catatNotifikasiAdmin(
                        'Top-Up Tabungan Gagal',
                        "Top-Up {$trx->nomor_transaksi} dibatalkan atau gagal ({$transactionStatus}).",
                        'pembayaran_gagal',
                        $trx->nomor_registrasi,
                        $trx->nomor_transaksi,
                        (int) $trx->nominal
                    );
                }
            } elseif ($transactionStatus === 'pending') {
                if ($statusSebelumnya !== 'Berhasil') {
                    $trx->status = 'Menunggu Pembayaran';
                }
            }

            $trx->save();

            return [
                'ditemukan'        => true,
                'berhasil'         => false,
                'idempoten'        => false,
                'status_transaksi' => $trx->status,
                'transaksi'        => $trx,
            ];
        });
    }

    /**
     * Mencatat notifikasi untuk Admin secara idempoten (1 notifikasi per nomor_transaksi & tipe).
     */
    public function catatNotifikasiAdmin(
        string $judul,
        string $pesan,
        string $tipe,
        string $nomorRegistrasi,
        string $nomorTransaksi,
        int $nominal
    ): void {
        if ($nomorTransaksi !== '') {
            $sudahAda = NotifikasiAdmin::where('nomor_transaksi', $nomorTransaksi)
                ->where('tipe', $tipe)
                ->exists();
            if ($sudahAda) {
                return;
            }
        }

        $siswaAktif = DataSiswaAktif::where('nomor_registrasi', $nomorRegistrasi)->first();
        $ppdb = $siswaAktif ? null : PendaftaranSiswaBaru::where('nomor_registrasi', $nomorRegistrasi)->first();
        $namaSiswa = $siswaAktif->nama_lengkap ?? $ppdb->nama_lengkap_anak ?? $nomorRegistrasi;

        NotifikasiAdmin::create([
            'judul' => $judul,
            'pesan' => $pesan,
            'tipe' => $tipe,
            'nomor_registrasi' => $nomorRegistrasi,
            'nama_siswa' => $namaSiswa,
            'nomor_transaksi' => $nomorTransaksi,
            'nominal' => $nominal,
            'sudah_dibaca' => false,
            'dibuat_pada' => now(),
        ]);
    }
}
