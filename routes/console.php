<?php

use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment('Sistem Informasi SD Qita siap melayani.');
})->purpose('Menampilkan pesan sambutan SD Qita');
