<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Membersihkan duplikasi jadwal wawancara akibat kegagalan ENUM 'Jadwalkan Wawancara' sebelumnya
     * serta menyinkronkan status_pendaftaran menjadi 'Jadwal Wawancara' secara aman tanpa kehilangan data.
     */
    public function up(): void
    {
        if (!Schema::hasTable('jadwal_wawancara_siswa') || !Schema::hasTable('pendaftaran_siswa_baru')) {
            return;
        }

        DB::transaction(function () {
            $dupes = DB::select('SELECT nomor_registrasi, MIN(id) as keep_id, COUNT(*) as cnt FROM jadwal_wawancara_siswa GROUP BY nomor_registrasi HAVING cnt > 1');
            foreach ($dupes as $d) {
                DB::table('jadwal_wawancara_siswa')
                    ->where('nomor_registrasi', $d->nomor_registrasi)
                    ->where('id', '!=', $d->keep_id)
                    ->delete();
            }

            // Sinkronkan status pendaftar yang sudah punya jadwal aktif namun masih tertahan di status awal
            $aktifRegs = DB::table('jadwal_wawancara_siswa')
                ->where('status', '!=', 'Dibatalkan')
                ->pluck('nomor_registrasi')
                ->unique()
                ->values()
                ->all();

            if (!empty($aktifRegs)) {
                DB::table('pendaftaran_siswa_baru')
                    ->whereIn('nomor_registrasi', $aktifRegs)
                    ->whereIn('status_pendaftaran', ['Menunggu Pembayaran', 'Menunggu Verifikasi', 'Diverifikasi'])
                    ->update(['status_pendaftaran' => 'Jadwal Wawancara']);
            }
        });
    }

    public function down(): void
    {
        // Pertahankan konsistensi data.
    }
};
