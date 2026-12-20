<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProgramUnggulan extends Model
{
    protected $table = 'program_unggulan';
    protected $primaryKey = 'id';
    public $timestamps = false;

    protected $fillable = [
        'judul_program',
        'ringkasan',
        'deskripsi_lengkap',
        'ikon',
        'kategori',
        'urutan',
        'status_aktif',
        'dibuat_pada',
    ];
}
