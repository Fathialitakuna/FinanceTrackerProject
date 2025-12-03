<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Scheduler extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'jumlah',
        'jenis',
        'kategori_id',
        'repeat_type',
        'tanggal_mulai',
        'tanggal_akhir',
        'catatan',
    ];

   
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function kategori()
    {
        return $this->belongsTo(Kategori::class);
    }
}