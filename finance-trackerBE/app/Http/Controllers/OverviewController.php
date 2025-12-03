<?php

namespace App\Http\Controllers;

use App\Models\Pemasukan;
use App\Models\Pengeluaran;
use App\Models\Scheduler;
use Illuminate\Support\Facades\Auth;

class OverviewController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        // ================================
        // 1. TOTAL PEMASUKAN & PENGELUARAN BIASA
        // ================================
        $totalIncome = Pemasukan::where('user_id', $user->id)->sum('jumlah');
        $totalExpense = Pengeluaran::where('user_id', $user->id)->sum('jumlah');

        // ================================
        // 2. TOTAL SCHEDULER (pemasukan & pengeluaran)
        // ================================
        $schedulerIncome = Scheduler::where('user_id', $user->id)
            ->where('jenis', 'pemasukan')
            ->sum('jumlah');

        $schedulerExpense = Scheduler::where('user_id', $user->id)
            ->where('jenis', 'pengeluaran')
            ->sum('jumlah');

        // Tambahkan ke total utama
        $totalIncome += $schedulerIncome;
        $totalExpense += $schedulerExpense;

        // Saldo = total pemasukan - total pengeluaran
        $totalBalance = $totalIncome - $totalExpense;

        // ================================
        // 3. RECENT TRANSACTIONS BIASA
        // ================================
        $recentIncome = Pemasukan::where('user_id', $user->id)
            ->orderBy('tanggal', 'desc')
            ->take(5)
            ->get(['id', 'sumber as description', 'jumlah as amount', 'tanggal as date'])
            ->map(function ($item) {
                $item->type = 'income';
                return $item;
            });

        $recentExpense = Pengeluaran::where('user_id', $user->id)
            ->orderBy('tanggal', 'desc')
            ->take(5)
            ->get(['id', 'kategori as description', 'jumlah as amount', 'tanggal as date'])
            ->map(function ($item) {
                $item->type = 'expense';
                return $item;
            });

        // ================================
        // 4. RECENT TRANSACTIONS DARI SCHEDULER
        // ================================
        $recentScheduler = Scheduler::where('user_id', $user->id)
            ->orderBy('tanggal_mulai', 'desc')
            ->take(5)
            ->get(['id', 'catatan as description', 'jumlah as amount', 'tanggal_mulai as date', 'jenis'])
            ->map(function ($item) {
                $item->type = $item->jenis === 'pemasukan' ? 'income' : 'expense';
                return $item;
            });

        // ================================
        // 5. GABUNGKAN SEMUA TRANSAKSI TERBARU
        // ================================
        $recentTransactions = collect()
            ->merge($recentIncome)
            ->merge($recentExpense)
            ->merge($recentScheduler)
            ->sortByDesc('date')
            ->take(5)
            ->values();

        return response()->json([
            'data' => [
                'totalBalance' => $totalBalance,
                'totalIncome' => $totalIncome,
                'totalExpense' => $totalExpense,
                'recentTransactions' => $recentTransactions,
            ],
        ]);
    }
}