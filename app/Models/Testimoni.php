<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Testimoni extends Model
{
    protected $table = 'testimoni';
    protected $primaryKey = 'id_testimoni';
    public $timestamps = false;

    protected $fillable = [
        'nama_pengirim',
        'kategori_pengirim',
        'isi_testimoni',
        'status_publikasi',
        'tanggal_dibuat',
        'tanggal_diperbarui',
    ];
}
