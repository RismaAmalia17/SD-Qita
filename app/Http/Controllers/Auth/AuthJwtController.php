<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\PenggunaAdmin;
use App\Models\PendaftaranSiswaBaru;
use App\Services\JwtService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthJwtController extends Controller
{
    /**
     * Login Terpadu Satu Pintu dengan Keamanan JWT (Admin & Siswa/Wali Murid)
     */
    public function loginTerpadu(Request $request)
    {
        $identitas = trim(
            $request->input('identitas') ??
            $request->input('email') ??
            $request->input('nama_pengguna') ??
            $request->input('nomor_registrasi') ??
            ''
        );
        $kataSandi = trim($request->input('kata_sandi') ?? $request->input('password') ?? '');

        if (empty($identitas) || empty($kataSandi)) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Email / Nama Pengguna / No. Registrasi dan Kata Sandi wajib diisi.',
            ], 400);
        }

        $idLower = strtolower($identitas);
        $noRegBersih = strtoupper($identitas);

        // =========================================================================
        // 1. CEK HAK AKSES ADMIN (VERIFIKASI HASH DATABASE SAJA)
        // =========================================================================
        $admin = PenggunaAdmin::where('status_aktif', 1)
            ->whereRaw('LOWER(TRIM(nama_pengguna)) = ?', [$idLower])
            ->first();

        $sandiAdminCocok = false;
        if ($admin && !empty($admin->kata_sandi_hash)) {
            $hashAdmin = (string) $admin->kata_sandi_hash;
            $hashAdminNorm = str_replace('$2b$', '$2y$', $hashAdmin);
            if (
                password_verify($kataSandi, $hashAdmin) ||
                password_verify($kataSandi, $hashAdminNorm)
            ) {
                $sandiAdminCocok = true;
            }
        }

        if ($sandiAdminCocok && $admin) {
            $tokenPayload = [
                'id' => $admin->id,
                'nama_pengguna' => $admin->nama_pengguna,
                'nama_lengkap' => $admin->nama_lengkap,
                'peran' => $admin->peran ?: 'admin',
            ];

            $token = JwtService::createToken($tokenPayload, 86400 * 7); // 7 hari

            return response()->json([
                'sukses' => true,
                'pesan' => 'Login berhasil sebagai Pengelola Administrasi SD Qita.',
                'peran' => $tokenPayload['peran'],
                'redirect' => '/admin/dashboard',
                'token' => $token,
                'pengguna' => $tokenPayload,
            ]);
        }

        // =========================================================================
        // 2. CEK HAK AKSES SISWA / WALI MURID (VERIFIKASI HASH DATABASE SAJA)
        // =========================================================================
        $kandidatSiswa = PendaftaranSiswaBaru::where(function ($q) use ($noRegBersih, $identitas, $idLower) {
            $q->where('nomor_registrasi', $noRegBersih)
                ->orWhere('nik_anak', $identitas)
                ->orWhereRaw('LOWER(TRIM(nama_orang_tua_wali)) = ?', [$idLower])
                ->orWhereRaw('LOWER(TRIM(nama_lengkap_anak)) = ?', [$idLower]);
        })
            ->whereNotNull('kata_sandi')
            ->where('kata_sandi', '!=', '')
            ->orderBy('id', 'desc')
            ->get();

        $siswa = null;
        $sandiSiswaCocok = false;

        foreach ($kandidatSiswa as $kandidat) {
            $hashSiswa = (string) ($kandidat->kata_sandi ?? '');
            if ($hashSiswa === '') {
                continue;
            }
            $hashSiswaNorm = str_replace('$2b$', '$2y$', $hashSiswa);
            if (
                password_verify($kataSandi, $hashSiswa) ||
                password_verify($kataSandi, $hashSiswaNorm)
            ) {
                $siswa = $kandidat;
                $sandiSiswaCocok = true;
                break;
            }
        }

        if ($sandiSiswaCocok && $siswa) {
            $tokenPayload = [
                'id' => $siswa->id,
                'nomor_registrasi' => $siswa->nomor_registrasi,
                'nama_lengkap' => $siswa->nama_lengkap_anak,
                'nama_panggilan' => $siswa->nama_panggilan,
                'pilihan_program' => $siswa->pilihan_program,
                'status_pendaftaran' => $siswa->status_pendaftaran,
                'nama_orang_tua' => $siswa->nama_orang_tua_wali,
                'peran' => 'siswa',
            ];

            $token = JwtService::createToken($tokenPayload, 86400 * 7);

            return response()->json([
                'sukses' => true,
                'pesan' => 'Login berhasil sebagai Siswa / Wali Murid.',
                'peran' => 'siswa',
                'redirect' => '/siswa/dashboard',
                'token' => $token,
                'pengguna' => $tokenPayload,
            ]);
        }

        return response()->json([
            'sukses' => false,
            'pesan' => 'Email/Username/No. Registrasi atau Kata Sandi salah. Silakan periksa kembali data Anda.',
        ], 401);
    }

    /**
     * Verifikasi Sesi JWT Pengguna
     */
    public function verifikasiSesi(Request $request)
    {
        $authHeader = $request->header('Authorization', '');
        if (str_starts_with($authHeader, 'Bearer ')) {
            $token = substr($authHeader, 7);
            $payload = JwtService::verifyToken($token);

            if ($payload) {
                return response()->json([
                    'sukses' => true,
                    'peran' => $payload['peran'] ?? 'siswa',
                    'pengguna' => $payload,
                ]);
            }
        }

        return response()->json([
            'sukses' => false,
            'pesan' => 'Sesi kedaluwarsa atau token tidak valid.',
        ], 401);
    }

    /**
     * Logout
     */
    public function logout(Request $request)
    {
        return response()->json([
            'sukses' => true,
            'pesan' => 'Logout berhasil. Sesi telah diakhiri.',
        ]);
    }
}
