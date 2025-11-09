<?php

namespace App\Http\Controllers;

use App\Models\Pemasukan;
use App\Models\Pengeluaran;
use Illuminate\Support\Facades\Auth;

class OverviewController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        // Ambil total pemasukan & pengeluaran milik user login
        $totalIncome = Pemasukan::where('user_id', $user->id)->sum('jumlah');
        $totalExpense = Pengeluaran::where('user_id', $user->id)->sum('jumlah');
        $totalBalance = $totalIncome - $totalExpense;

        // Gabungkan 5 transaksi terbaru dari kedua tabel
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

        // Gabungkan dan urutkan semua transaksi terbaru
        $recentTransactions = $recentIncome
            ->merge($recentExpense)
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
