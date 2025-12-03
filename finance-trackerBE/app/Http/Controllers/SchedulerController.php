<?php

namespace App\Http\Controllers;

use App\Models\Scheduler;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SchedulerController extends Controller
{
    // GET /scheduler → ambil semua scheduler user + kategori
    public function index()
    {
        return Scheduler::with('kategori')
            ->where('user_id', Auth::id())
            ->get();
    }

    // POST /scheduler → tambah scheduler baru
    public function store(Request $request)
    {
        $validated = $request->validate([
            'jumlah' => 'required|numeric',
            'jenis' => 'required|in:pemasukan,pengeluaran',
            'kategori_id' => 'required|integer|exists:kategoris,id',
            'repeat_type' => 'required|in:daily,weekly,monthly,yearly',
            'tanggal_mulai' => 'required|date',
            'tanggal_akhir' => 'nullable|date|after_or_equal:tanggal_mulai',
            'catatan' => 'nullable|string',
        ]);

        $validated['user_id'] = Auth::id();

        $scheduler = Scheduler::create($validated)->load('kategori');

        return response()->json([
            'message' => 'Scheduler berhasil ditambahkan',
            'data' => $scheduler
        ], 201);
    }

    // PUT /scheduler/{id} → update scheduler
    public function update(Request $request, $id)
    {
        $scheduler = Scheduler::where('user_id', Auth::id())->findOrFail($id);

        $validated = $request->validate([
            'jumlah' => 'required|numeric',
            'jenis' => 'required|in:pemasukan,pengeluaran',
            'kategori_id' => 'required|integer|exists:kategoris,id',
            'repeat_type' => 'required|in:daily,weekly,monthly,yearly',
            'tanggal_mulai' => 'required|date',
            'tanggal_akhir' => 'nullable|date|after_or_equal:tanggal_mulai',
            'catatan' => 'nullable|string',
        ]);

        $scheduler->update($validated);

        return response()->json([
            'message' => 'Scheduler berhasil diperbarui',
            'data' => $scheduler->load('kategori')
        ]);
    }

    // DELETE /scheduler/{id}
    public function destroy($id)
    {
        $scheduler = Scheduler::where('user_id', Auth::id())->findOrFail($id);
        $scheduler->delete();

        return response()->json([
            'message' => 'Scheduler berhasil dihapus'
        ]);
    }

    // GET /scheduler/{id}
    public function show($id)
    {
        $scheduler = Scheduler::where('user_id', Auth::id())
            ->with('kategori')
            ->findOrFail($id);

        return $scheduler;
    }
}