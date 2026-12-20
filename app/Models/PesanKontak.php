<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PesanKontak extends Model
{
    protected $table = 'pesan_kontak';
    protected $primaryKey = 'id';
    public $timestamps = false;

    protected $fillable = [
        'nama_pengirim',
        'email',
        'nomor_telepon',
        'subjek',
        'isi_pesan',
        'status_dibaca',
        'dibuat_pada',
    ];
}
