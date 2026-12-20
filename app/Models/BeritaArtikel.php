<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BeritaArtikel extends Model
{
    protected $table = 'berita_artikel';
    protected $primaryKey = 'id';
    public $timestamps = false;

    protected $fillable = [
        'judul',
        'slug',
        'ringkasan',
        'konten',
        'kategori',
        'penulis',
        'status_publikasi',
        'dibuat_pada',
    ];
}
