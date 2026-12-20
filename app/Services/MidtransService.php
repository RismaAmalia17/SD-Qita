<?php

namespace App\Services;

use App\Models\DataSiswaAktif;
use App\Models\NotifikasiAdmin;
use App\Models\PendaftaranSiswaBaru;
use App\Models\TabunganSiswa;
use App\Models\TagihanSiswa;
use App\Models\TransaksiPembayaranTagihan;
use App\Models\TransaksiTabunganSiswa;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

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
        $this->serverKey = (string) env('MIDTRANS_SERVER_KEY', '');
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
        if ($orderId === '' || $statusCode === '' || $grossAmount === '' || $signatureKey === '') {
            return false;
        }
        $expected = hash('sha512', $orderId . $statusCode . $grossAmount . $this->serverKey);
        return hash_equals($expected, $signatureKey);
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
