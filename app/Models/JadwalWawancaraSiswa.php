<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class JadwalWawancaraSiswa extends Model
{
    protected $table = 'jadwal_wawancara_siswa';
    protected $primaryKey = 'id';

    const CREATED_AT = 'dibuat_pada';
    const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = [
        'nomor_registrasi',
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
    ];

    public function pendaftaran()
    {
        return $this->belongsTo(PendaftaranSiswaBaru::class, 'nomor_registrasi', 'nomor_registrasi');
    }
}
