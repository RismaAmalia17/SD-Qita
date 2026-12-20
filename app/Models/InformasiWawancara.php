<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InformasiWawancara extends Model
{
    protected $table = 'informasi_wawancara';
    protected $primaryKey = 'id';
    public $timestamps = false;

    protected $fillable = [
        'tahapan',
        'deskripsi',
        'lokasi_atau_metode',
        'catatan_khusus',
        'urutan',
        'dibuat_pada',
    ];
}
