<?php

namespace App\Console;

use App\Models\Scheduler;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;
use App\Models\Pemasukan; 
use App\Models\Pengeluaran;
use Carbon\Carbon;

class Kernel extends ConsoleKernel
{
    /**
     * Define the application's command schedule.
     */
    protected function schedule(Schedule $schedule): void
    {
        // ============================
        // RECURRING PEMASUKAN OTOMATIS
        // ============================
        $schedule->call(function () {

            $recurrings = Scheduler::all();

            foreach ($recurrings as $item) {

                $today = Carbon::today();
                $start = Carbon::parse($item->tanggal_mulai);

                // Cek apakah hari ini sesuai frekuensi
                if ($this->shouldGenerate($start, $today, $item->frekuensi)) {

                    if ($item->jenis == "pemasukan") {
                        Pemasukan::create([
                            'user_id' => $item->user_id,
                            'kategori_id' => $item->kategori_id,
                            'nama' => $item->nama,
                            'jumlah' => $item->jumlah,
                            'tanggal' => $today,
                        ]);
                    } else {
                        Pengeluaran::create([
                            'user_id' => $item->user_id,
                            'kategori_id' => $item->kategori_id,
                            'nama' => $item->nama,
                            'jumlah' => $item->jumlah,
                            'tanggal' => $today,
                        ]);
                    }
                }
            }
        })->daily();
    }


    /**
     * Fungsi pengecekan frekuensi recurring
     */
    private function shouldGenerate($start, $today, $freq)
    {
        return match ($freq) {
            'daily'   => true,
            'weekly'  => $today->isSameDay($start) || $today->dayOfWeek === $start->dayOfWeek,
            'monthly' => $today->day === $start->day,
            'yearly'  => $today->isSameDay($start),
            default   => false,
        };
    }


    /**
     * Register the commands for the application.
     */
    protected function commands(): void
    {
        $this->load(__DIR__.'/Commands');

        require base_path('routes/console.php');
    }
}
