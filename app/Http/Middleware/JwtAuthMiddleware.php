<?php

namespace App\Http\Middleware;

use App\Models\PenggunaAdmin;
use App\Models\PendaftaranSiswaBaru;
use App\Services\JwtService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class JwtAuthMiddleware
{
    /**
     * Handle incoming request and verify JWT Token
     */
    public function handle(Request $request, Closure $next, string $peran = 'umum'): Response
    {
        $authHeader = $request->header('Authorization', '');

        if (!str_starts_with($authHeader, 'Bearer ')) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Akses tidak sah. Token JWT tidak ditemukan.',
            ], 401);
        }

        $token = substr($authHeader, 7);
        $payload = JwtService::verifyToken($token);

        if (!$payload) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Token JWT tidak valid atau telah kedaluwarsa. Silakan login kembali.',
            ], 401);
        }

        // Verifikasi Role (Admin vs Siswa)
        $userPeran = $payload['peran'] ?? '';

        if ($peran === 'admin' && $userPeran !== 'admin') {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Akses ditolak. Fitur ini hanya dapat diakses oleh Administrator.',
            ], 403);
        }

        if ($peran === 'siswa' && $userPeran !== 'siswa' && $userPeran !== 'admin') {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Akses ditolak. Fitur ini khusus untuk Siswa / Wali Murid.',
            ], 403);
        }

        // Lampirkan data autentikasi ke request
        $request->attributes->set('jwt_payload', $payload);
        $request->attributes->set('jwt_user_id', $payload['id'] ?? null);
        $request->attributes->set('jwt_role', $userPeran);

        return $next($request);
    }
}
