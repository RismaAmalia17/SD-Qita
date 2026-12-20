<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\KategoriPengeluaran;
use App\Models\PengeluaranSekolah;
use App\Services\KeuanganSekolahService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class PengeluaranController extends Controller
{
    private function ambilNamaAdmin(Request $request): string
    {
        $payload = $request->attributes->get('jwt_payload', []);
        return (string) ($payload['nama_lengkap'] ?? $payload['nama_pengguna'] ?? 'Administrator');
    }

    private function terapkanFilter($query, Request $request): void
    {
        if ($request->filled('cari')) {
            $cari = '%' . trim((string) $request->cari) . '%';
            $query->where(function ($sub) use ($cari) {
                $sub->where('nama_pengeluaran', 'like', $cari)
                    ->orWhere('kode_pengeluaran', 'like', $cari)
                    ->orWhere('penerima_vendor', 'like', $cari)
                    ->orWhere('deskripsi', 'like', $cari);
            });
        }

        if ($request->filled('kategori_id') && $request->kategori_id !== 'semua') {
            $query->where('kategori_pengeluaran_id', (int) $request->kategori_id);
        }

        if ($request->filled('tahun') && $request->tahun !== 'semua') {
            $query->whereYear('tanggal_pengeluaran', (int) $request->tahun);
        }

        if ($request->filled('bulan') && $request->bulan !== 'semua') {
            $query->whereMonth('tanggal_pengeluaran', (int) $request->bulan);
        }

        if ($request->filled('tanggal_mulai')) {
            $query->whereDate('tanggal_pengeluaran', '>=', $request->tanggal_mulai);
        }

        if ($request->filled('tanggal_akhir')) {
            $query->whereDate('tanggal_pengeluaran', '<=', $request->tanggal_akhir);
        }
    }

    public function ambilRingkasanDanGrafik(Request $request)
    {
        try {
            $keuangan = app(KeuanganSekolahService::class);
            $katId = ($request->filled('kategori_id') && $request->kategori_id !== 'semua')
                ? (int) $request->kategori_id
                : null;
            $ringkasanKeuangan = $keuangan->hitungRingkasanKeuangan($request, $katId);

            return response()->json([
                'sukses' => true,
                'data' => [
                    'ringkasan' => [
                        'total_pemasukan' => $ringkasanKeuangan['total_pemasukan'],
                        'total_pengeluaran' => $ringkasanKeuangan['total_pengeluaran'],
                        'selisih' => $ringkasanKeuangan['selisih'],
                        'jumlah_transaksi' => $ringkasanKeuangan['jumlah_transaksi_pengeluaran'],
                    ],
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat ringkasan pengeluaran: ' . $e->getMessage()], 500);
        }
    }

    public function ambilDaftarPengeluaran(Request $request)
    {
        try {
            $q = PengeluaranSekolah::with('kategori:id,nama_kategori,status_aktif');
            $this->terapkanFilter($q, $request);

            $urutan = strtolower((string) $request->input('urutan', 'terbaru'));
            if ($urutan === 'terlama') {
                $q->orderBy('tanggal_pengeluaran', 'asc')->orderBy('id', 'asc');
            } else {
                $q->orderBy('tanggal_pengeluaran', 'desc')->orderBy('id', 'desc');
            }

            $perPage = max(5, min(100, (int) $request->input('per_page', 10)));
            $paginated = $q->paginate($perPage);

            return response()->json([
                'sukses' => true,
                'data' => $paginated->items(),
                'pagination' => [
                    'current_page' => $paginated->currentPage(),
                    'last_page' => $paginated->lastPage(),
                    'per_page' => $paginated->perPage(),
                    'total' => $paginated->total(),
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat daftar pengeluaran: ' . $e->getMessage()], 500);
        }
    }

    public function ambilDetailPengeluaran($id)
    {
        try {
            $item = PengeluaranSekolah::with('kategori:id,nama_kategori,status_aktif')->find($id);
            if (!$item) {
                return response()->json(['sukses' => false, 'pesan' => 'Data pengeluaran tidak ditemukan.'], 404);
            }

            return response()->json([
                'sukses' => true,
                'data' => $item,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat detail pengeluaran: ' . $e->getMessage()], 500);
        }
    }

    public function tambahPengeluaran(Request $request)
    {
        $nominalBersih = preg_replace('/[^0-9]/', '', (string) $request->input('nominal', ''));
        $input = $request->all();
        $input['nominal'] = $nominalBersih === '' ? null : (int) $nominalBersih;

        $validator = Validator::make($input, [
            'tanggal_pengeluaran' => 'required|date',
            'kategori_pengeluaran_id' => 'required|exists:kategori_pengeluaran,id',
            'nama_pengeluaran' => 'required|string|max:200',
            'deskripsi' => 'nullable|string|max:2000',
            'nominal' => 'required|integer|min:1',
            'penerima_vendor' => 'nullable|string|max:150',
            'metode_pembayaran' => 'nullable|string|max:60',
            'bukti_pengeluaran' => 'nullable|file|mimes:jpg,jpeg,png,webp,pdf|max:5120',
        ], [
            'nominal.min' => 'Nominal pengeluaran harus lebih besar dari Rp 0.',
            'bukti_pengeluaran.mimes' => 'Bukti harus berupa gambar (JPG, PNG, WEBP) atau PDF.',
            'bukti_pengeluaran.max' => 'Ukuran file bukti maksimal 5 MB.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'sukses' => false,
                'pesan' => $validator->errors()->first(),
            ], 422);
        }

        $kategori = KategoriPengeluaran::find($request->kategori_pengeluaran_id);
        if (!$kategori || !$kategori->status_aktif) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Kategori pengeluaran tidak aktif atau tidak ditemukan.',
            ], 422);
        }

        try {
            $item = DB::transaction(function () use ($request, $input) {
                $pathBukti = null;
                $namaAsli = null;
                if ($request->hasFile('bukti_pengeluaran')) {
                    $file = $request->file('bukti_pengeluaran');
                    $namaAsli = $file->getClientOriginalName();
                    $pathBukti = Storage::disk('local')->putFile('bukti-pengeluaran', $file);
                }

                $kode = 'KLR-' . date('Ymd', strtotime($request->tanggal_pengeluaran)) . '-' . strtoupper(substr(uniqid(), -5));

                return PengeluaranSekolah::create([
                    'kode_pengeluaran' => $kode,
                    'tanggal_pengeluaran' => $request->tanggal_pengeluaran,
                    'kategori_pengeluaran_id' => (int) $request->kategori_pengeluaran_id,
                    'nama_pengeluaran' => trim((string) $request->nama_pengeluaran),
                    'deskripsi' => $request->filled('deskripsi') ? trim((string) $request->deskripsi) : null,
                    'nominal' => (int) $input['nominal'],
                    'penerima_vendor' => $request->filled('penerima_vendor') ? trim((string) $request->penerima_vendor) : null,
                    'metode_pembayaran' => $request->input('metode_pembayaran') ?: 'Tunai',
                    'bukti_pengeluaran' => $pathBukti,
                    'bukti_nama_asli' => $namaAsli,
                    'dicatat_oleh' => $this->ambilNamaAdmin($request),
                ]);
            });

            $item->load('kategori:id,nama_kategori');

            return response()->json([
                'sukses' => true,
                'pesan' => 'Data pengeluaran berhasil dicatat.',
                'data' => $item,
            ], 201);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal menyimpan pengeluaran: ' . $e->getMessage()], 500);
        }
    }

    public function perbaruiPengeluaran(Request $request, $id)
    {
        $item = PengeluaranSekolah::find($id);
        if (!$item) {
            return response()->json(['sukses' => false, 'pesan' => 'Data pengeluaran tidak ditemukan.'], 404);
        }

        $nominalBersih = preg_replace('/[^0-9]/', '', (string) $request->input('nominal', ''));
        $input = $request->all();
        $input['nominal'] = $nominalBersih === '' ? null : (int) $nominalBersih;

        $validator = Validator::make($input, [
            'tanggal_pengeluaran' => 'required|date',
            'kategori_pengeluaran_id' => 'required|exists:kategori_pengeluaran,id',
            'nama_pengeluaran' => 'required|string|max:200',
            'deskripsi' => 'nullable|string|max:2000',
            'nominal' => 'required|integer|min:1',
            'penerima_vendor' => 'nullable|string|max:150',
            'metode_pembayaran' => 'nullable|string|max:60',
            'bukti_pengeluaran' => 'nullable|file|mimes:jpg,jpeg,png,webp,pdf|max:5120',
        ], [
            'nominal.min' => 'Nominal pengeluaran harus lebih besar dari Rp 0.',
            'bukti_pengeluaran.mimes' => 'Bukti harus berupa gambar (JPG, PNG, WEBP) atau PDF.',
            'bukti_pengeluaran.max' => 'Ukuran file bukti maksimal 5 MB.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'sukses' => false,
                'pesan' => $validator->errors()->first(),
            ], 422);
        }

        try {
            DB::transaction(function () use ($request, $item, $input) {
                if ($request->hasFile('bukti_pengeluaran')) {
                    $file = $request->file('bukti_pengeluaran');
                    $item->bukti_nama_asli = $file->getClientOriginalName();
                    $item->bukti_pengeluaran = Storage::disk('local')->putFile('bukti-pengeluaran', $file);
                }

                $item->tanggal_pengeluaran = $request->tanggal_pengeluaran;
                $item->kategori_pengeluaran_id = (int) $request->kategori_pengeluaran_id;
                $item->nama_pengeluaran = trim((string) $request->nama_pengeluaran);
                $item->deskripsi = $request->filled('deskripsi') ? trim((string) $request->deskripsi) : null;
                $item->nominal = (int) $input['nominal'];
                $item->penerima_vendor = $request->filled('penerima_vendor') ? trim((string) $request->penerima_vendor) : null;
                $item->metode_pembayaran = $request->input('metode_pembayaran') ?: 'Tunai';
                $item->diubah_oleh = $this->ambilNamaAdmin($request);
                $item->save();
            });

            $item->load('kategori:id,nama_kategori');

            return response()->json([
                'sukses' => true,
                'pesan' => 'Data pengeluaran berhasil diperbarui.',
                'data' => $item,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memperbarui pengeluaran: ' . $e->getMessage()], 500);
        }
    }

    public function hapusPengeluaran($id)
    {
        try {
            $item = PengeluaranSekolah::find($id);
            if (!$item) {
                return response()->json(['sukses' => false, 'pesan' => 'Data pengeluaran tidak ditemukan.'], 404);
            }

            // Soft delete menjaga integritas data & file bukti historis tetap aman
            $item->delete();

            return response()->json([
                'sukses' => true,
                'pesan' => 'Catatan pengeluaran berhasil diarsipkan (soft delete).',
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal mengarsipkan pengeluaran: ' . $e->getMessage()], 500);
        }
    }

    public function unduhBuktiPengeluaran($id)
    {
        $item = PengeluaranSekolah::withTrashed()->find($id);
        if (!$item || !$item->bukti_pengeluaran) {
            return response()->json(['sukses' => false, 'pesan' => 'Bukti pengeluaran tidak tersedia.'], 404);
        }

        if (!Storage::disk('local')->exists($item->bukti_pengeluaran)) {
            return response()->json(['sukses' => false, 'pesan' => 'File bukti tidak ditemukan di penyimpanan.'], 404);
        }

        return Storage::disk('local')->response($item->bukti_pengeluaran);
    }

    // =========================================================================
    // MASTER KATEGORI PENGELUARAN
    // =========================================================================
    public function ambilDaftarKategori()
    {
        try {
            $kategori = KategoriPengeluaran::withCount('pengeluaran')
                ->orderBy('status_aktif', 'desc')
                ->orderBy('nama_kategori', 'asc')
                ->get();

            return response()->json([
                'sukses' => true,
                'data' => $kategori,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal memuat kategori: ' . $e->getMessage()], 500);
        }
    }

    public function tambahKategori(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nama_kategori' => 'required|string|max:120|unique:kategori_pengeluaran,nama_kategori',
        ], [
            'nama_kategori.unique' => 'Nama kategori tersebut sudah terdaftar.',
        ]);

        if ($validator->fails()) {
            return response()->json(['sukses' => false, 'pesan' => $validator->errors()->first()], 422);
        }

        $kat = KategoriPengeluaran::create([
            'nama_kategori' => trim((string) $request->nama_kategori),
            'status_aktif' => true,
        ]);

        return response()->json([
            'sukses' => true,
            'pesan' => 'Kategori pengeluaran berhasil ditambahkan.',
            'data' => $kat,
        ], 201);
    }

    public function perbaruiKategori(Request $request, $id)
    {
        $kat = KategoriPengeluaran::find($id);
        if (!$kat) {
            return response()->json(['sukses' => false, 'pesan' => 'Kategori tidak ditemukan.'], 404);
        }

        $validator = Validator::make($request->all(), [
            'nama_kategori' => 'required|string|max:120|unique:kategori_pengeluaran,nama_kategori,' . $kat->id,
            'status_aktif' => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json(['sukses' => false, 'pesan' => $validator->errors()->first()], 422);
        }

        $kat->nama_kategori = trim((string) $request->nama_kategori);
        if ($request->has('status_aktif')) {
            $kat->status_aktif = (bool) $request->status_aktif;
        }
        $kat->save();

        return response()->json([
            'sukses' => true,
            'pesan' => 'Kategori pengeluaran berhasil diperbarui.',
            'data' => $kat,
        ]);
    }

    // =========================================================================
    // LAPORAN & REKAPITULASI PENGELUARAN
    // =========================================================================
    public function ambilLaporanPengeluaran(Request $request)
    {
        try {
            $keuangan = app(KeuanganSekolahService::class);
            $katId = ($request->filled('kategori_id') && $request->kategori_id !== 'semua')
                ? (int) $request->kategori_id
                : null;
            $ringkasan = $keuangan->hitungRingkasanKeuangan($request, $katId);

            return response()->json([
                'sukses' => true,
                'data' => [
                    'identitas_sekolah' => 'SD Qita Purwokerto',
                    'judul_laporan' => 'Laporan Pengeluaran Dana Operasional Sekolah',
                    'periode_label' => $ringkasan['periode_label'],
                    'tanggal_pembuatan' => $ringkasan['tanggal_pembuatan'],
                    'total_pemasukan' => $ringkasan['total_pemasukan'],
                    'total_pengeluaran' => $ringkasan['total_pengeluaran'],
                    'selisih' => $ringkasan['selisih'],
                    'jumlah_transaksi' => $ringkasan['jumlah_transaksi_pengeluaran'],
                    'rincian_sumber_pemasukan' => $ringkasan['rincian_sumber_pemasukan'],
                    'rekap_kategori' => $ringkasan['rekap_kategori_pengeluaran'],
                    'rincian' => $ringkasan['rincian_pengeluaran'],
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json(['sukses' => false, 'pesan' => 'Gagal menyusun laporan pengeluaran: ' . $e->getMessage()], 500);
        }
    }
}
