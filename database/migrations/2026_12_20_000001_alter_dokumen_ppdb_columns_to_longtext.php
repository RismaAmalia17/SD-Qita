<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tingkatkan kapasitas kolom dokumen PPDB dari TEXT (64 KB) menjadi LONGTEXT (4 GB)
     * agar kompatibel dengan path privat maupun Data URI Base64 tanpa memotong data.
     */
    public function up(): void
    {
        if (!Schema::hasTable('pendaftaran_siswa_baru')) {
            return;
        }

        $koloms = ['dokumen_kk', 'dokumen_akta', 'dokumen_foto', 'dokumen_ijazah_tk'];
        foreach ($koloms as $kolom) {
            if (Schema::hasColumn('pendaftaran_siswa_baru', $kolom)) {
                DB::statement("ALTER TABLE `pendaftaran_siswa_baru` MODIFY COLUMN `{$kolom}` LONGTEXT NULL");
            }
        }
    }

    public function down(): void
    {
        // Pertahankan tipe LONGTEXT pada rollback agar data historis tidak terpotong.
    }
};
