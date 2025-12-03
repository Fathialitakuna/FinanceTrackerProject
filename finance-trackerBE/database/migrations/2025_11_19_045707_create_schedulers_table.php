<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateSchedulersTable extends Migration
{
    public function up()
    {
        Schema::create('schedulers', function (Blueprint $table) {
            $table->id();

            // User yang punya scheduler
            $table->unsignedBigInteger('user_id');

            // Jumlah nominal
            $table->decimal('jumlah', 15, 2);

            // Jenis: pemasukan / pengeluaran
            $table->enum('jenis', ['pemasukan', 'pengeluaran']);

            // Kategori (bisa kategori pemasukan/pengeluaran)
            $table->unsignedBigInteger('kategori_id');

            // Repeat / jadwal otomatis
            $table->enum('repeat_type', ['daily', 'weekly', 'monthly', 'yearly']);

            $table->date('tanggal_mulai');
            $table->date('tanggal_akhir')->nullable();

            $table->text('catatan')->nullable();

            $table->timestamps();

            // Foreign Keys
            $table->foreign('user_id')
                  ->references('id')->on('users')
                  ->onDelete('cascade');

            $table->foreign('kategori_id')
                  ->references('id')->on('kategoris')
                  ->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('schedulers');
    }
}