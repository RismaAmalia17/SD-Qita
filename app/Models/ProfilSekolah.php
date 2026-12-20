<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProfilSekolah extends Model
{
    protected $table = 'profil_sekolah';
    protected $primaryKey = 'id';

    const CREATED_AT = 'dibuat_pada';
    const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = [
        'nama_sekolah',
        'npsn',
        'akreditasi',
        'visi',
        'misi',
        'sejarah_singkat',
        'alamat_lengkap',
        'nomor_telepon',
        'email_resmi',
        'nama_kepala_sekolah',
        'sambutan_kepala_sekolah',
        'foto_kepala_sekolah',
    ];
}
