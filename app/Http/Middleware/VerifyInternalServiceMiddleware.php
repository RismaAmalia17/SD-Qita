<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class VerifyInternalServiceMiddleware
{
    /**
     * Memastikan endpoint logika bisnis internal PHP/Laravel hanya diakses melalui Express.js API Gateway.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $configuredKey = (string) env('INTERNAL_SERVICE_KEY', 'sd_qita_internal_gateway_2026');
        $incomingKey = (string) $request->header('X-Internal-Service-Key', '');

        if ($configuredKey !== '' && !hash_equals($configuredKey, $incomingKey)) {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Akses ditolak. Endpoint internal PHP/Laravel hanya menerima permintaan melalui Express.js API Gateway.',
            ], 403);
        }

        return $next($request);
    }
}
