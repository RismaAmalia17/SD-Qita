<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DataSiswaAktif;
use App\Models\MasterTarifSekolah;
use App\Models\PendaftaranSiswaBaru;
use App\Models\RiwayatKategoriInklusi;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class TarifController extends Controller
{
    /**
     * Daftar komponen biaya resmi dari Master Tarif beserta pemetaan kategori tagihan.
     */
    /**
     * Komponen yang berlaku per jalur.
     * Reguler  → pilihan_skema_a / b / c (tidak ada spp_bulanan)
     * Inklusi  → spp_bulanan (tidak ada pilihan_skema_a / b / c)
     * Keduanya → pengembangan_sarpras, operasional_pembelajaran_sdm,
     *             kegiatan_penunjang, seragam_putra, seragam_putri
     * total_biaya_tahun_pertama dihitung otomatis, BUKAN komponen tagihan.
     */
    public const KOMPONEN_TARIF = [
        // ── SPP Inklusi ─────────────────────────────────────────────
        'spp_bulanan' => [
            'label'   => 'SPP Bulanan (Inklusi)',
            'kategori' => 'SPP',
            'untuk'   => 'Inklusi',   // hanya tampil untuk jalur Inklusi
        ],
        // ── SPP Reguler (pilihan nominal A / B / C) ─────────────────
        'pilihan_skema_a' => [
            'label'   => 'SPP Pilihan A',
            'kategori' => 'SPP',
            'untuk'   => 'Reguler',   // hanya tampil untuk jalur Reguler
        ],
        'pilihan_skema_b' => [
            'label'   => 'SPP Pilihan B',
            'kategori' => 'SPP',
            'untuk'   => 'Reguler',
        ],
        'pilihan_skema_c' => [
            'label'   => 'SPP Pilihan C',
            'kategori' => 'SPP',
            'untuk'   => 'Reguler',
        ],
        // ── Komponen umum (Reguler & Inklusi) ───────────────────────
        'pengembangan_sarpras' => [
            'label'   => 'Pengembangan & Pemeliharaan Sarpras',
            'kategori' => 'Sarana dan Prasarana',
        ],
        'operasional_pembelajaran_sdm' => [
            'label'   => 'Operasional Pembelajaran & Pengembangan SDM',
            'kategori' => 'Operasional Pembelajaran',
        ],
        'kegiatan_penunjang' => [
            'label'   => 'Kegiatan Aktivitas Penunjang',
            'kategori' => 'Aktivitas Penunjang',
        ],
        'seragam_putra' => [
            'label'   => 'Seragam Putra',
            'kategori' => 'Seragam',
        ],
        'seragam_putri' => [
            'label'   => 'Seragam Putri',
            'kategori' => 'Seragam',
        ],
    ];

    /**
     * Mengambil daftar Master Tarif Sekolah dengan filter opsional.
     */
    public function ambilMasterTarif(Request $request)
    {
        try {
            $q = MasterTarifSekolah::query();

            if ($request->filled('tahun_ajaran')) {
                $q->where('tahun_ajaran', $request->tahun_ajaran);
            }
            if ($request->filled('jalur_pendaftaran')) {
                $q->where('jalur_pendaftaran', $request->jalur_pendaftaran);
            }
            if ($request->filled('gelombang_pendaftaran')) {
                $q->where('gelombang_pendaftaran', $request->gelombang_pendaftaran);
            }
            if ($request->filled('kategori_pendampingan')) {
                $q->where('kategori_pendampingan', $request->kategori_pendampingan);
            }

            $rows = $q->orderBy('tahun_ajaran', 'desc')
                ->orderByRaw("FIELD(jalur_pendaftaran, 'Reguler', 'Inklusi')")
                ->orderByRaw("FIELD(gelombang_pendaftaran, 'Gelombang 1', 'Gelombang 2', 'Gelombang 3')")
                ->orderByRaw("FIELD(kategori_pendampingan, 'A', 'B', 'C')")
                ->get()
                ->map(function ($item) {
                    $terkonfigurasi = false;
                    foreach (array_keys(self::KOMPONEN_TARIF) as $kolom) {
                        if (!is_null($item->{$kolom})) {
                            $terkonfigurasi = true;
                            break;
                        }
                    }
                    $item->status_konfigurasi = $terkonfigurasi ? 'Terkonfigurasi' : 'Belum Dikonfigurasi';
                    $item->ringkasan_total = self::hitungRingkasanTotal($item);
                    return $item;
                });

            return response()->json([
                'sukses' => true,
                'data' => $rows,
                'komponen_meta' => self::KOMPONEN_TARIF,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Gagal memuat master tarif: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Menyimpan atau memperbarui Master Tarif tanpa mengubah tagihan yang sudah diterbitkan.
     */
    public function simpanMasterTarif(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'tahun_ajaran' => 'required|string|max:20',
            'jalur_pendaftaran' => 'required|in:Reguler,Inklusi',
            'gelombang_pendaftaran' => 'required|in:Gelombang 1,Gelombang 2,Gelombang 3',
            'kategori_pendampingan' => 'nullable|in:A,B,C',
            'spp_bulanan' => 'nullable|integer|min:0',
            'pengembangan_sarpras' => 'nullable|integer|min:0',
            'operasional_pembelajaran_sdm' => 'nullable|integer|min:0',
            'kegiatan_penunjang' => 'nullable|integer|min:0',
            'seragam_putra' => 'nullable|integer|min:0',
            'seragam_putri' => 'nullable|integer|min:0',
            'total_biaya_tahun_pertama' => 'nullable|integer|min:0',
            'pilihan_skema_a' => 'nullable|integer|min:0',
            'pilihan_skema_b' => 'nullable|integer|min:0',
            'pilihan_skema_c' => 'nullable|integer|min:0',
            'catatan' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Validasi master tarif gagal: ' . $validator->errors()->first(),
            ], 422);
        }

        $jalur = $request->jalur_pendaftaran;
        $kategori = $jalur === 'Reguler' ? null : $request->kategori_pendampingan;

        if ($jalur === 'Inklusi' && !$kategori) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Tarif jalur Inklusi wajib menentukan kategori kebutuhan pendampingan (A, B, atau C).',
            ], 422);
        }

        try {
            $adminAuth = $request->attributes->get('jwt_payload', []);
            $namaPetugas = $adminAuth['nama_lengkap'] ?? $adminAuth['nama_pengguna'] ?? 'Admin';

            $query = MasterTarifSekolah::where('tahun_ajaran', $request->tahun_ajaran)
                ->where('jalur_pendaftaran', $jalur)
                ->where('gelombang_pendaftaran', $request->gelombang_pendaftaran);

            if ($kategori === null) {
                $query->whereNull('kategori_pendampingan');
            } else {
                $query->where('kategori_pendampingan', $kategori);
            }

            $tarif = $query->first();
            if (!$tarif) {
                $tarif = new MasterTarifSekolah([
                    'tahun_ajaran' => $request->tahun_ajaran,
                    'jalur_pendaftaran' => $jalur,
                    'gelombang_pendaftaran' => $request->gelombang_pendaftaran,
                    'kategori_pendampingan' => $kategori,
                ]);
            }

            foreach (array_keys(self::KOMPONEN_TARIF) as $kolom) {
                if ($request->has($kolom)) {
                    $val = $request->input($kolom);
                    $tarif->{$kolom} = ($val === '' || $val === null) ? null : (int)$val;
                }
            }
            if ($request->has('catatan')) {
                $tarif->catatan = $request->input('catatan');
            }
            // Hitung total_biaya_tahun_pertama otomatis dari komponen yang tersedia (default Putra/Skema A atau SPP)
            $ringkasan = self::hitungRingkasanTotal($tarif);
            if ($tarif->jalur_pendaftaran === 'Inklusi') {
                $tarif->total_biaya_tahun_pertama = $ringkasan['putra'] ?? null;
            } else {
                $tarif->total_biaya_tahun_pertama = $ringkasan['skema_a']['putra'] ?? null;
            }
            $tarif->diperbarui_oleh = $namaPetugas;
            $tarif->save();

            $tarif->ringkasan_total = $ringkasan;
            $tarif->status_konfigurasi = 'Terkonfigurasi';

            return response()->json([
                'sukses' => true,
                'pesan' => 'Master tarif berhasil disimpan. Tagihan yang sudah diterbitkan sebelumnya tidak berubah.',
                'data' => $tarif,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Gagal menyimpan master tarif: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Daftar siswa & pendaftar beserta jalur, gelombang, kategori inklusi, dan riwayat penetapan kategori.
     */
    public function ambilDaftarSiswaInklusi(Request $request)
    {
        try {
            $cari = trim((string)$request->input('cari', ''));
            $jalurFilter = $request->input('jalur_pendaftaran');

            $siswaMap = [];

            foreach (PendaftaranSiswaBaru::orderBy('dibuat_pada', 'desc')->get() as $p) {
                $jalur = $p->jalur_pendaftaran ?: (stripos((string)$p->pilihan_program, 'inklusi') !== false ? 'Inklusi' : 'Reguler');
                $siswaMap[$p->nomor_registrasi] = [
                    'nomor_registrasi' => $p->nomor_registrasi,
                    'nama_siswa' => $p->nama_lengkap_anak,
                    'kelas' => 'Calon Siswa (PPDB)',
                    'program' => $p->pilihan_program,
                    'tahun_ajaran' => date('Y') . '/' . (date('Y') + 1),
                    'jalur_pendaftaran' => $jalur,
                    'gelombang_pendaftaran' => $p->gelombang_pendaftaran ?: 'Gelombang 1',
                    'kategori_pendampingan' => $p->kategori_pendampingan,
                    'sumber' => 'PPDB',
                ];
            }

            foreach (DataSiswaAktif::orderBy('id', 'desc')->get() as $s) {
                $jalur = $s->jalur_pendaftaran ?: (stripos((string)$s->program, 'inklusi') !== false ? 'Inklusi' : 'Reguler');
                $existing = $siswaMap[$s->nomor_registrasi] ?? [];
                $siswaMap[$s->nomor_registrasi] = [
                    'nomor_registrasi' => $s->nomor_registrasi,
                    'nama_siswa' => $s->nama_lengkap,
                    'kelas' => $s->kelas,
                    'program' => $s->program,
                    'tahun_ajaran' => $s->tahun_ajaran ?: '2026/2027',
                    'jalur_pendaftaran' => $s->jalur_pendaftaran ?: ($existing['jalur_pendaftaran'] ?? $jalur),
                    'gelombang_pendaftaran' => $s->gelombang_pendaftaran ?: ($existing['gelombang_pendaftaran'] ?? 'Gelombang 1'),
                    'kategori_pendampingan' => $s->kategori_pendampingan ?: ($existing['kategori_pendampingan'] ?? null),
                    'sumber' => 'Siswa Aktif',
                ];
            }

            $riwayatAll = RiwayatKategoriInklusi::orderBy('tanggal_penetapan', 'desc')
                ->orderBy('id', 'desc')
                ->get()
                ->groupBy('nomor_registrasi');

            $hasil = collect(array_values($siswaMap))->map(function ($row) use ($riwayatAll) {
                $riwayat = $riwayatAll->get($row['nomor_registrasi'], collect());
                $row['riwayat_kategori'] = $riwayat->values();
                if ($riwayat->isNotEmpty() && empty($row['kategori_pendampingan'])) {
                    $row['kategori_pendampingan'] = $riwayat->first()->kategori_pendampingan;
                }
                return $row;
            });

            if ($jalurFilter) {
                $hasil = $hasil->where('jalur_pendaftaran', $jalurFilter);
            }

            if ($cari !== '') {
                $qLower = mb_strtolower($cari);
                $hasil = $hasil->filter(function ($item) use ($qLower) {
                    return str_contains(mb_strtolower($item['nama_siswa']), $qLower)
                        || str_contains(mb_strtolower($item['nomor_registrasi']), $qLower);
                });
            }

            return response()->json([
                'sukses' => true,
                'data' => $hasil->values(),
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Gagal memuat daftar siswa inklusi: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Mencatat penetapan kategori kebutuhan pendampingan siswa Inklusi beserta riwayat resmi.
     * Admin keuangan dilarang mengubah kategori secara sepihak.
     */
    public function tetapkanKategoriInklusi(Request $request)
    {
        $adminAuth = $request->attributes->get('jwt_payload', []);
        $peranAdmin = strtolower((string) ($adminAuth['peran'] ?? $request->attributes->get('jwt_role', '')));

        if (empty($adminAuth) || $peranAdmin !== 'admin' || str_contains($peranAdmin, 'keuangan') || str_contains($peranAdmin, 'bendahara')) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Akses ditolak: Hanya administrator sekolah yang berwenang dapat menetapkan atau mengubah kategori pendampingan siswa Inklusi.',
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'nomor_registrasi' => 'required|string|max:30',
            'kategori_pendampingan' => 'required|in:A,B,C',
            'tanggal_penetapan' => 'required|date',
            'petugas_penetap' => 'required|string|max:150',
            'catatan_asesmen' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Data penetapan kategori tidak lengkap: ' . $validator->errors()->first(),
            ], 422);
        }

        try {
            $noReg = $request->nomor_registrasi;
            $siswa = DataSiswaAktif::where('nomor_registrasi', $noReg)->first();
            $pendaftar = PendaftaranSiswaBaru::where('nomor_registrasi', $noReg)->first();

            if (!$siswa && !$pendaftar) {
                return response()->json([
                    'sukses' => false,
                    'pesan' => 'Data siswa atau pendaftar tidak ditemukan.',
                ], 404);
            }

            $jalur = $siswa->jalur_pendaftaran ?? $pendaftar->jalur_pendaftaran ?? 'Reguler';
            if ($jalur !== 'Inklusi') {
                return response()->json([
                    'sukses' => false,
                    'pesan' => 'Kategori pendampingan hanya berlaku untuk siswa jalur Inklusi, bukan Reguler.',
                ], 422);
            }

            DB::transaction(function () use ($noReg, $request, $siswa, $pendaftar) {
                RiwayatKategoriInklusi::create([
                    'nomor_registrasi' => $noReg,
                    'kategori_pendampingan' => $request->kategori_pendampingan,
                    'tanggal_penetapan' => $request->tanggal_penetapan,
                    'petugas_penetap' => $request->petugas_penetap,
                    'catatan_asesmen' => $request->catatan_asesmen,
                    'dibuat_pada' => now(),
                ]);

                if ($pendaftar) {
                    $pendaftar->kategori_pendampingan = $request->kategori_pendampingan;
                    $pendaftar->save();
                }
                if ($siswa) {
                    $siswa->kategori_pendampingan = $request->kategori_pendampingan;
                    $siswa->save();
                }
            });

            return response()->json([
                'sukses' => true,
                'pesan' => 'Kategori kebutuhan pendampingan siswa Inklusi berhasil ditetapkan dan dicatat ke riwayat.',
            ], 201);
        } catch (\Throwable $e) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Gagal menetapkan kategori Inklusi: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Resolusi tarif otomatis berdasarkan nomor registrasi siswa untuk modal Terbitkan Tagihan Baru.
     */
    public function resolusiTarifSiswa(Request $request, $nomorRegistrasi)
    {
        try {
            $tahunAjaran = $request->input('tahun_ajaran');
            $hasil = self::resolveTarifUntukSiswa($nomorRegistrasi, $tahunAjaran);

            return response()->json(array_merge(['sukses' => true], $hasil));
        } catch (\Throwable $e) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Gagal menyelesaikan tarif siswa: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Helper terpusat untuk menyelesaikan profil jalur, gelombang, kategori inklusi, dan master tarif siswa.
     */
    public static function resolveTarifUntukSiswa(string $nomorRegistrasi, ?string $tahunAjaranOverride = null): array
    {
        $siswa = DataSiswaAktif::where('nomor_registrasi', $nomorRegistrasi)->first();
        $pendaftar = PendaftaranSiswaBaru::where('nomor_registrasi', $nomorRegistrasi)->first();

        if (!$siswa && !$pendaftar) {
            return [
                'ditemukan' => false,
                'siap_terbit' => false,
                'alasan_blokir' => 'Data siswa / pendaftar dengan nomor registrasi tersebut tidak ditemukan.',
            ];
        }

        $namaSiswa = $siswa->nama_lengkap ?? $pendaftar->nama_lengkap_anak;
        $jenisKelamin = $siswa->jenis_kelamin ?? $pendaftar->jenis_kelamin ?? null;
        $program = $siswa->program ?? $pendaftar->pilihan_program ?? 'Reguler';
        $tahunAjaran = $tahunAjaranOverride ?: ($siswa->tahun_ajaran ?? '2027/2028');

        $jalur = $siswa->jalur_pendaftaran ?? $pendaftar->jalur_pendaftaran ?? null;
        if (!$jalur) {
            $jalur = stripos((string)$program, 'inklusi') !== false ? 'Inklusi' : 'Reguler';
        }

        $gelombang = $siswa->gelombang_pendaftaran ?? $pendaftar->gelombang_pendaftaran ?? 'Gelombang 1';

        $kategoriPendampingan = null;
        if ($jalur === 'Inklusi') {
            $riwayatTerbaru = RiwayatKategoriInklusi::where('nomor_registrasi', $nomorRegistrasi)
                ->orderBy('tanggal_penetapan', 'desc')
                ->orderBy('id', 'desc')
                ->first();

            $kategoriPendampingan = $riwayatTerbaru->kategori_pendampingan
                ?? $siswa->kategori_pendampingan
                ?? $pendaftar->kategori_pendampingan
                ?? null;

            if (!$kategoriPendampingan) {
                return [
                    'ditemukan' => true,
                    'siap_terbit' => false,
                    'alasan_blokir' => 'Kategori kebutuhan pendampingan siswa Inklusi (A/B/C) belum ditetapkan oleh pihak sekolah. Tetapkan kategori terlebih dahulu sebelum menerbitkan tagihan.',
                    'siswa' => [
                        'nomor_registrasi' => $nomorRegistrasi,
                        'nama_siswa' => $namaSiswa,
                        'kelas' => $siswa->kelas ?? 'Calon Siswa (PPDB)',
                        'program' => $program,
                        'tahun_ajaran' => $tahunAjaran,
                        'jalur_pendaftaran' => $jalur,
                        'gelombang_pendaftaran' => $gelombang,
                        'kategori_pendampingan' => null,
                    ],
                    'master_tarif' => null,
                    'komponen_tersedia' => [],
                ];
            }
        }

        $qTarif = MasterTarifSekolah::where('tahun_ajaran', $tahunAjaran)
            ->where('jalur_pendaftaran', $jalur)
            ->where('gelombang_pendaftaran', $gelombang);

        if ($jalur === 'Reguler') {
            $qTarif->whereNull('kategori_pendampingan');
        } else {
            $qTarif->where('kategori_pendampingan', $kategoriPendampingan);
        }

        $tarif = $qTarif->first();

        if (!$tarif) {
            return [
                'ditemukan' => true,
                'siap_terbit' => false,
                'alasan_blokir' => "Master tarif untuk {$tahunAjaran} jalur {$jalur} {$gelombang}" . ($kategoriPendampingan ? " Kategori {$kategoriPendampingan}" : '') . " belum dikonfigurasi.",
                'siswa' => [
                    'nomor_registrasi' => $nomorRegistrasi,
                    'nama_siswa' => $namaSiswa,
                    'kelas' => $siswa->kelas ?? 'Calon Siswa (PPDB)',
                    'program' => $program,
                    'tahun_ajaran' => $tahunAjaran,
                    'jalur_pendaftaran' => $jalur,
                    'gelombang_pendaftaran' => $gelombang,
                    'kategori_pendampingan' => $kategoriPendampingan,
                ],
                'master_tarif' => null,
                'komponen_tersedia' => [],
            ];
        }

        $komponenTersedia = [];
        $adaNominalTerisi = false;

        foreach (self::KOMPONEN_TARIF as $kode => $meta) {
            // Filter komponen berdasarkan jalur
            $untukJalur = $meta['untuk'] ?? null; // null = berlaku untuk semua jalur
            if ($untukJalur !== null && $untukJalur !== $jalur) {
                continue; // skip: komponen tidak relevan untuk jalur ini
            }

            $nominal = $tarif->{$kode};
            $terkonfigurasi = !is_null($nominal);
            if ($terkonfigurasi) {
                $adaNominalTerisi = true;
            }
            $komponenTersedia[] = [
                'kode'            => $kode,
                'label'           => $meta['label'],
                'kategori_tagihan' => $meta['kategori'],
                'nominal'         => $nominal,
                'terkonfigurasi'  => $terkonfigurasi,
                'status_teks'     => $terkonfigurasi ? 'Terkonfigurasi' : 'Belum Dikonfigurasi',
            ];
        }

        return [
            'ditemukan' => true,
            'siap_terbit' => $adaNominalTerisi,
            'alasan_blokir' => $adaNominalTerisi ? null : 'Seluruh komponen nominal pada master tarif ini masih kosong (Belum Dikonfigurasi). Silakan lengkapi di menu Master Tarif terlebih dahulu.',
            'siswa' => [
                'nomor_registrasi' => $nomorRegistrasi,
                'nama_siswa' => $namaSiswa,
                'jenis_kelamin' => $jenisKelamin,
                'kelas' => $siswa->kelas ?? 'Calon Siswa (PPDB)',
                'program' => $program,
                'tahun_ajaran' => $tahunAjaran,
                'jalur_pendaftaran' => $jalur,
                'gelombang_pendaftaran' => $gelombang,
                'kategori_pendampingan' => $kategoriPendampingan,
            ],
            'master_tarif' => $tarif,
            'ringkasan_total' => self::hitungRingkasanTotal($tarif),
            'komponen_tersedia' => $komponenTersedia,
        ];
    }

    /**
     * Menghitung total biaya tahun pertama secara otomatis:
     * SPP (A/B/C atau spp_bulanan) + Sarpras + Operasional + Aktivitas + Seragam (Putra/Putri).
     */
    public static function hitungRingkasanTotal(MasterTarifSekolah $tarif): array
    {
        $sarpras = $tarif->pengembangan_sarpras;
        $ops = $tarif->operasional_pembelajaran_sdm;
        $akt = $tarif->kegiatan_penunjang;
        $putra = $tarif->seragam_putra;
        $putri = $tarif->seragam_putri;

        $komponenDasarLengkap = !is_null($sarpras) && !is_null($ops) && !is_null($akt);
        $dasar = $komponenDasarLengkap ? ($sarpras + $ops + $akt) : null;

        if ($tarif->jalur_pendaftaran === 'Inklusi') {
            $spp = $tarif->spp_bulanan;
            return [
                'spp' => $spp,
                'putra' => ($komponenDasarLengkap && !is_null($spp) && !is_null($putra)) ? ($dasar + $spp + $putra) : null,
                'putri' => ($komponenDasarLengkap && !is_null($spp) && !is_null($putri)) ? ($dasar + $spp + $putri) : null,
            ];
        }

        $hitungSkema = function ($spp) use ($komponenDasarLengkap, $dasar, $putra, $putri) {
            if (is_null($spp)) {
                return null;
            }
            return [
                'spp' => $spp,
                'putra' => ($komponenDasarLengkap && !is_null($putra)) ? ($dasar + $spp + $putra) : null,
                'putri' => ($komponenDasarLengkap && !is_null($putri)) ? ($dasar + $spp + $putri) : null,
            ];
        };

        return [
            'skema_a' => $hitungSkema($tarif->pilihan_skema_a),
            'skema_b' => $hitungSkema($tarif->pilihan_skema_b),
            'skema_c' => $hitungSkema($tarif->pilihan_skema_c),
        ];
    }
}
