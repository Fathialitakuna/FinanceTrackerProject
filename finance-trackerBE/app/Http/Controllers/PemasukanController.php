<?php

namespace App\Http\Controllers;

use App\Models\Pemasukan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class PemasukanController extends Controller
{
    // Menampilkan semua pemasukan milik user yang login
    public function index()
    {
        $user = Auth::user();

        $pemasukan = Pemasukan::where('user_id', $user->id)->get();

        return response()->json($pemasukan);
    }

    // Menyimpan data pemasukan baru
    public function store(Request $request)
    {
        $validated = $request->validate([
            'sumber' => 'required|string|max:255',
            'jumlah' => 'required|numeric',
            'tanggal' => 'required|date',
            'catatan' => 'nullable|string',
        ]);

        $validated['user_id'] = Auth::id();

        $pemasukan = Pemasukan::create($validated);

        return response()->json([
            'message' => 'Pemasukan berhasil ditambahkan',
            'data' => $pemasukan
        ], 201);
    }

    // Menampilkan detail pemasukan tertentu
    public function show($id)
    {
        $pemasukan = Pemasukan::findOrFail($id);

        return response()->json($pemasukan);
    }

    // Update pemasukan tertentu
    public function update(Request $request, $id)
    {
        $pemasukan = Pemasukan::findOrFail($id);

        $validated = $request->validate([
            'sumber' => 'required|string|max:255',
            'jumlah' => 'required|numeric',
            'tanggal' => 'required|date',
            'catatan' => 'nullable|string',
        ]);

        $pemasukan->update($validated);

        return response()->json([
            'message' => 'Pemasukan berhasil diperbarui',
            'data' => $pemasukan
        ]);
    }

    // Hapus pemasukan tertentu
    public function destroy($id)
    {
        $pemasukan = Pemasukan::findOrFail($id);
        $pemasukan->delete();

        return response()->json(['message' => 'Pemasukan berhasil dihapus']);
    }
}
