<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class PenggunaAdmin extends Authenticatable
{
    use HasApiTokens;

    protected $table = 'pengguna_admin';
    protected $primaryKey = 'id';
    public $timestamps = false; // Hanya ada dibuat_pada

    protected $fillable = [
        'nama_pengguna',
        'kata_sandi_hash',
        'nama_lengkap',
        'peran',
        'status_aktif',
        'dibuat_pada',
    ];

    protected $hidden = [
        'kata_sandi_hash',
    ];

    public function getAuthPassword()
    {
        return $this->kata_sandi_hash;
    }
}
