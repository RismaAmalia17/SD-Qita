<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MasterTarifSekolah extends Model
{
    protected $table = 'master_tarif_sekolah';
    protected $primaryKey = 'id';

    const CREATED_AT = 'dibuat_pada';
    const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = [
        'tahun_ajaran',
        'jalur_pendaftaran',
        'gelombang_pendaftaran',
        'kategori_pendampingan',
        'spp_bulanan',
        'pengembangan_sarpras',
        'operasional_pembelajaran_sdm',
        'kegiatan_penunjang',
        'seragam_putra',
        'seragam_putri',
        'total_biaya_tahun_pertama',
        'pilihan_skema_a',
        'pilihan_skema_b',
        'pilihan_skema_c',
        'catatan',
        'diperbarui_oleh',
    ];

    protected $casts = [
        'spp_bulanan' => 'integer',
        'pengembangan_sarpras' => 'integer',
        'operasional_pembelajaran_sdm' => 'integer',
        'kegiatan_penunjang' => 'integer',
        'seragam_putra' => 'integer',
        'seragam_putri' => 'integer',
        'total_biaya_tahun_pertama' => 'integer',
        'pilihan_skema_a' => 'integer',
        'pilihan_skema_b' => 'integer',
        'pilihan_skema_c' => 'integer',
    ];
}
