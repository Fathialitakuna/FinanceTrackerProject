<?php

namespace App\Http\Controllers;

use App\Models\Pengeluaran;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class PengeluaranController extends Controller
{
    // Menampilkan semua pengeluaran milik user yang login
    public function index()
    {
        $user = Auth::user();

        $pengeluaran = Pengeluaran::where('user_id', $user->id)->get();

        return response()->json($pengeluaran);
    }

    // Menyimpan data pengeluaran baru
    public function store(Request $request)
    {
        $validated = $request->validate([
            'kategori' => 'required|string|max:255',
            'jumlah' => 'required|numeric',
            'tanggal' => 'required|date',
            'catatan' => 'nullable|string',
        ]);

        $validated['user_id'] = Auth::id();

        $pengeluaran = Pengeluaran::create($validated);

        return response()->json([
            'message' => 'Pengeluaran berhasil ditambahkan',
            'data' => $pengeluaran
        ], 201);
    }

    // Menampilkan detail pengeluaran tertentu
    public function show($id)
    {
        $pengeluaran = Pengeluaran::findOrFail($id);

        return response()->json($pengeluaran);
    }

    // Update data pengeluaran
    public function update(Request $request, $id)
    {
        $pengeluaran = Pengeluaran::findOrFail($id);

        $validated = $request->validate([
            'kategori' => 'required|string|max:255',
            'jumlah' => 'required|numeric',
            'tanggal' => 'required|date',
            'catatan' => 'nullable|string',
        ]);

        $pengeluaran->update($validated);

        return response()->json([
            'message' => 'Pengeluaran berhasil diperbarui',
            'data' => $pengeluaran
        ]);
    }

    // Hapus pengeluaran tertentu
    public function destroy($id)
    {
        $pengeluaran = Pengeluaran::findOrFail($id);
        $pengeluaran->delete();

        return response()->json(['message' => 'Pengeluaran berhasil dihapus']);
    }
}
    