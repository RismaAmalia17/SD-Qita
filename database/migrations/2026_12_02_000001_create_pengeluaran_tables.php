<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('kategori_pengeluaran')) {
            Schema::create('kategori_pengeluaran', function (Blueprint $table) {
                $table->id();
                $table->string('nama_kategori', 120)->unique();
                $table->boolean('status_aktif')->default(true);
                $table->timestamps();
            });
        }

        $kategoriAwal = [
            'ATK dan Administrasi',
            'Operasional Sekolah',
            'Gaji dan Honorarium',
            'Kebersihan',
            'Pemeliharaan dan Perbaikan',
            'Sarana dan Prasarana',
            'Kegiatan Sekolah',
            'Konsumsi',
            'Transportasi',
            'Lain-lain',
        ];

        $now = now();
        foreach ($kategoriAwal as $nama) {
            DB::table('kategori_pengeluaran')->updateOrInsert(
                ['nama_kategori' => $nama],
                ['status_aktif' => 1, 'created_at' => $now, 'updated_at' => $now]
            );
        }

        if (!Schema::hasTable('pengeluaran_sekolah')) {
            Schema::create('pengeluaran_sekolah', function (Blueprint $table) {
                $table->id();
                $table->string('kode_pengeluaran', 40)->unique();
                $table->date('tanggal_pengeluaran')->index();
                $table->foreignId('kategori_pengeluaran_id')
                    ->constrained('kategori_pengeluaran')
                    ->restrictOnDelete();
                $table->string('nama_pengeluaran', 200);
                $table->text('deskripsi')->nullable();
                $table->unsignedBigInteger('nominal');
                $table->string('penerima_vendor', 150)->nullable();
                $table->string('metode_pembayaran', 60)->default('Tunai');
                $table->string('bukti_pengeluaran', 255)->nullable();
                $table->string('bukti_nama_asli', 200)->nullable();
                $table->string('dicatat_oleh', 120)->nullable();
                $table->string('diubah_oleh', 120)->nullable();
                $table->timestamps();
                $table->softDeletes();
            });
        }
    }

    public function down(): void
    {
        // Pertahankan integritas data historis; hanya drop jika memang rollback eksplisit
        Schema::dropIfExists('pengeluaran_sekolah');
        Schema::dropIfExists('kategori_pengeluaran');
    }
};
