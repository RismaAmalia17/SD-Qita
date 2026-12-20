<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PengeluaranSekolah extends Model
{
    use SoftDeletes;

    protected $table = 'pengeluaran_sekolah';

    protected $fillable = [
        'kode_pengeluaran',
        'tanggal_pengeluaran',
        'kategori_pengeluaran_id',
        'nama_pengeluaran',
        'deskripsi',
        'nominal',
        'penerima_vendor',
        'metode_pembayaran',
        'bukti_pengeluaran',
        'bukti_nama_asli',
        'dicatat_oleh',
        'diubah_oleh',
    ];

    protected $casts = [
        'tanggal_pengeluaran' => 'date:Y-m-d',
        'nominal' => 'integer',
    ];

    public function kategori()
    {
        return $this->belongsTo(KategoriPengeluaran::class, 'kategori_pengeluaran_id');
    }
}
