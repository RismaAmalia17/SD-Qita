<?php

namespace App\Services;

class JwtService
{
    /**
     * Dapatkan kunci rahasia JWT dari environment
     */
    private static function getSecret(): string
    {
        return env('JWT_SECRET', 'kunci_rahasia_sd_qita_super_aman_2026');
    }

    /**
     * Buat Token JWT (RFC-7519 HMAC-SHA256)
     */
    public static function createToken(array $payload, int $expiresInSeconds = 86400): string
    {
        $header = [
            'typ' => 'JWT',
            'alg' => 'HS256',
        ];

        $now = time();
        $payload['iat'] = $now;
        $payload['exp'] = $now + $expiresInSeconds;

        $base64UrlHeader = self::base64UrlEncode(json_encode($header));
        $base64UrlPayload = self::base64UrlEncode(json_encode($payload));

        $signature = hash_hmac('sha256', $base64UrlHeader . '.' . $base64UrlPayload, self::getSecret(), true);
        $base64UrlSignature = self::base64UrlEncode($signature);

        return $base64UrlHeader . '.' . $base64UrlPayload . '.' . $base64UrlSignature;
    }

    /**
     * Verifikasi & Decode Token JWT
     */
    public static function verifyToken(string $token): ?array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        [$base64UrlHeader, $base64UrlPayload, $base64UrlSignature] = $parts;

        // Verifikasi Signature
        $expectedSignature = hash_hmac('sha256', $base64UrlHeader . '.' . $base64UrlPayload, self::getSecret(), true);
        $base64UrlExpectedSignature = self::base64UrlEncode($expectedSignature);

        if (!hash_equals($base64UrlExpectedSignature, $base64UrlSignature)) {
            return null; // Signature tidak cocok
        }

        $payload = json_decode(self::base64UrlDecode($base64UrlPayload), true);
        if (!$payload) {
            return null;
        }

        // Cek Waktu Kedaluwarsa (Expired)
        if (isset($payload['exp']) && $payload['exp'] < time()) {
            return null; // Token telah kedaluwarsa
        }

        return $payload;
    }

    private static function base64UrlEncode(string $data): string
    {
        return str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($data));
    }

    private static function base64UrlDecode(string $data): string
    {
        $remainder = strlen($data) % 4;
        if ($remainder) {
            $data .= str_repeat('=', 4 - $remainder);
        }
        return base64_decode(str_replace(['-', '_'], ['+', '/'], $data));
    }
}
