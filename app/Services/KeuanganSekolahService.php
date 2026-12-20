<?php

namespace App\Services;

use App\Models\PengeluaranSekolah;
use App\Models\TransaksiPembayaranPpdb;
use App\Models\TransaksiPembayaranTagihan;
use Illuminate\Http\Request;

class KeuanganSekolahService
{
    /**
     * Resolusi parameter periode menjadi label & kondisi tanggal yang konsisten.
     */
    public function resolvePeriode(Request $request): array
    {
        $tipe = strtolower(trim((string) $request->input('tipe_periode', '')));
        $bulan = $request->input('bulan');
        $tahun = $request->input('tahun');
        $tanggal = $request->input('tanggal');
        $mulai = $request->input('tanggal_mulai');
        $akhir = $request->input('tanggal_akhir');

        if ($tipe === '') {
            if ($mulai || $akhir) {
                $tipe = 'rentang';
            } elseif ($tanggal) {
                $tipe = 'harian';
            } elseif ($bulan && $bulan !== 'semua') {
                $tipe = 'bulanan';
            } elseif ($tahun && $tahun !== 'semua') {
                $tipe = 'tahunan';
            } else {
                $tipe = 'semua';
            }
        }

        $namaBulan = [
            1 => 'Januari', 2 => 'Februari', 3 => 'Maret', 4 => 'April',
            5 => 'Mei', 6 => 'Juni', 7 => 'Juli', 8 => 'Agustus',
            9 => 'September', 10 => 'Oktober', 11 => 'November', 12 => 'Desember',
        ];

        $label = 'Semua Periode';
        if ($tipe === 'harian') {
            $tgl = $tanggal ?: date('Y-m-d');
            $label = 'Harian: ' . date('d M Y', strtotime($tgl));
            $tanggal = $tgl;
        } elseif ($tipe === 'bulanan') {
            $b = (int) ($bulan && $bulan !== 'semua' ? $bulan : date('m'));
            $t = (int) ($tahun && $tahun !== 'semua' ? $tahun : date('Y'));
            $label = ($namaBulan[$b] ?? $b) . ' ' . $t;
            $bulan = $b;
            $tahun = $t;
        } elseif ($tipe === 'tahunan') {
            $t = (int) ($tahun && $tahun !== 'semua' ? $tahun : date('Y'));
            $label = 'Tahun ' . $t;
            $tahun = $t;
        } elseif ($tipe === 'rentang') {
            $label = ($mulai ? date('d M Y', strtotime($mulai)) : 'Awal')
                . ' s/d '
                . ($akhir ? date('d M Y', strtotime($akhir)) : 'Sekarang');
        }

        return [
            'tipe' => $tipe,
            'tanggal' => $tanggal,
            'bulan' => $bulan,
            'tahun' => $tahun,
            'tanggal_mulai' => $mulai,
            'tanggal_akhir' => $akhir,
            'label' => $label,
        ];
    }

    private function terapkanPeriodeTanggal($query, string $kolomExpr, array $periode): void
    {
        $tipe = $periode['tipe'];
        if ($tipe === 'harian' && !empty($periode['tanggal'])) {
            $query->whereRaw("DATE({$kolomExpr}) = ?", [$periode['tanggal']]);
        } elseif ($tipe === 'bulanan') {
            $query->whereRaw("YEAR({$kolomExpr}) = ?", [(int) $periode['tahun']])
                ->whereRaw("MONTH({$kolomExpr}) = ?", [(int) $periode['bulan']]);
        } elseif ($tipe === 'tahunan') {
            $query->whereRaw("YEAR({$kolomExpr}) = ?", [(int) $periode['tahun']]);
        } elseif ($tipe === 'rentang') {
            if (!empty($periode['tanggal_mulai'])) {
                $query->whereRaw("DATE({$kolomExpr}) >= ?", [$periode['tanggal_mulai']]);
            }
            if (!empty($periode['tanggal_akhir'])) {
                $query->whereRaw("DATE({$kolomExpr}) <= ?", [$periode['tanggal_akhir']]);
            }
        }
    }

    /**
     * Menghitung ringkasan keuangan terpadu (Pemasukan Sah vs Pengeluaran Sekolah).
     * Pemasukan hanya menghitung transaksi Berhasil (Tagihan + PPDB), tidak menghitung Pending/Gagal/Top-Up Tabungan.
     */
    public function hitungRingkasanKeuangan(Request $request, ?int $kategoriPengeluaranId = null): array
    {
        $periode = $this->resolvePeriode($request);

        // 1. Pemasukan Tagihan Sekolah (status_transaksi = 'Berhasil')
        $qTagihanMasuk = TransaksiPembayaranTagihan::where('status_transaksi', 'Berhasil');
        $this->terapkanPeriodeTanggal($qTagihanMasuk, 'COALESCE(dibayar_pada, dibuat_pada)', $periode);
        $jumlahTrxTagihan = (int) (clone $qTagihanMasuk)->count();
        $totalTagihanMasuk = (int) (clone $qTagihanMasuk)->sum('nominal');

        // 2. Pemasukan Pendaftaran PPDB (status_pembayaran = 'Berhasil')
        $qPpdbMasuk = TransaksiPembayaranPpdb::where('status_pembayaran', 'Berhasil');
        $this->terapkanPeriodeTanggal($qPpdbMasuk, 'COALESCE(dibayar_pada, dibuat_pada)', $periode);
        $jumlahTrxPpdb = (int) (clone $qPpdbMasuk)->count();
        $totalPpdbMasuk = (int) (clone $qPpdbMasuk)->sum('nominal');

        $totalPemasukan = $totalTagihanMasuk + $totalPpdbMasuk;

        // 3. Pengeluaran Operasional Sekolah (tidak termasuk yang diarsipkan/soft-deleted)
        $qPengeluaran = PengeluaranSekolah::with('kategori:id,nama_kategori');
        $this->terapkanPeriodeTanggal($qPengeluaran, 'tanggal_pengeluaran', $periode);
        if ($kategoriPengeluaranId) {
            $qPengeluaran->where('kategori_pengeluaran_id', $kategoriPengeluaranId);
        }

        $rincianPengeluaran = $qPengeluaran->orderBy('tanggal_pengeluaran', 'asc')->orderBy('id', 'asc')->get();
        $totalPengeluaran = (int) $rincianPengeluaran->sum('nominal');

        $rekapKategori = $rincianPengeluaran->groupBy('kategori_pengeluaran_id')->map(function ($group) use ($totalPengeluaran) {
            $first = $group->first();
            $totalKat = (int) $group->sum('nominal');
            return [
                'kategori_id' => $first->kategori_pengeluaran_id,
                'nama_kategori' => $first->kategori->nama_kategori ?? 'Lain-lain',
                'jumlah_transaksi' => $group->count(),
                'total_nominal' => $totalKat,
                'persentase' => $totalPengeluaran > 0 ? round(($totalKat / $totalPengeluaran) * 100, 1) : 0,
            ];
        })->sortByDesc('total_nominal')->values()->all();

        $selisih = $totalPemasukan - $totalPengeluaran;

        return [
            'periode_label' => $periode['label'],
            'tanggal_pembuatan' => date('d M Y H:i'),
            'total_pemasukan' => $totalPemasukan,
            'total_pengeluaran' => $totalPengeluaran,
            'selisih' => $selisih,
            'jumlah_transaksi_pemasukan' => $jumlahTrxTagihan + $jumlahTrxPpdb,
            'jumlah_transaksi_pengeluaran' => $rincianPengeluaran->count(),
            'rincian_sumber_pemasukan' => [
                [
                    'sumber' => 'Pembayaran Tagihan Sekolah',
                    'jumlah_transaksi' => $jumlahTrxTagihan,
                    'total_nominal' => $totalTagihanMasuk,
                ],
                [
                    'sumber' => 'Pembayaran Pendaftaran PPDB',
                    'jumlah_transaksi' => $jumlahTrxPpdb,
                    'total_nominal' => $totalPpdbMasuk,
                ],
            ],
            'rekap_kategori_pengeluaran' => $rekapKategori,
            'rincian_pengeluaran' => $rincianPengeluaran,
        ];
    }

    /**
     * Grafik perbandingan Pemasukan vs Pengeluaran Jan-Des untuk tahun tertentu.
     */
    public function hitungGrafikPerbandinganBulanan(int $tahun): array
    {
        $tagihanPerBulan = TransaksiPembayaranTagihan::where('status_transaksi', 'Berhasil')
            ->whereRaw('YEAR(COALESCE(dibayar_pada, dibuat_pada)) = ?', [$tahun])
            ->selectRaw('MONTH(COALESCE(dibayar_pada, dibuat_pada)) as bulan, COALESCE(SUM(nominal), 0) as total')
            ->groupBy('bulan')
            ->pluck('total', 'bulan')
            ->all();

        $ppdbPerBulan = TransaksiPembayaranPpdb::where('status_pembayaran', 'Berhasil')
            ->whereRaw('YEAR(COALESCE(dibayar_pada, dibuat_pada)) = ?', [$tahun])
            ->selectRaw('MONTH(COALESCE(dibayar_pada, dibuat_pada)) as bulan, COALESCE(SUM(nominal), 0) as total')
            ->groupBy('bulan')
            ->pluck('total', 'bulan')
            ->all();

        $pengeluaranPerBulan = PengeluaranSekolah::whereYear('tanggal_pengeluaran', $tahun)
            ->selectRaw('MONTH(tanggal_pengeluaran) as bulan, COALESCE(SUM(nominal), 0) as total')
            ->groupBy('bulan')
            ->pluck('total', 'bulan')
            ->all();

        $labels = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        $pemasukan = [];
        $pengeluaran = [];

        for ($m = 1; $m <= 12; $m++) {
            $pemasukan[] = (int) (($tagihanPerBulan[$m] ?? 0) + ($ppdbPerBulan[$m] ?? 0));
            $pengeluaran[] = (int) ($pengeluaranPerBulan[$m] ?? 0);
        }

        return [
            'tahun' => $tahun,
            'label' => $labels,
            'pemasukan' => $pemasukan,
            'pengeluaran' => $pengeluaran,
        ];
    }
}
