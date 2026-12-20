<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PersyaratanPendaftaran extends Model
{
    protected $table = 'persyaratan_pendaftaran';
    protected $primaryKey = 'id';
    public $timestamps = false;

    protected $fillable = [
        'kategori_peserta',
        'judul_persyaratan',
        'deskripsi',
        'wajib',
        'urutan',
        'dibuat_pada',
    ];
}
