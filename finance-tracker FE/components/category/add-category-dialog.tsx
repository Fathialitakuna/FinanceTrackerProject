import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import axios from "axios";
import { toast } from "react-hot-toast";

interface AddCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCategoryAdded?: () => void;
}

export default function AddCategoryDialog({
  open,
  onOpenChange,
  onCategoryAdded,
}: AddCategoryDialogProps) {
  const [nama, setNama] = useState("");
  const [jenis, setJenis] = useState<"pemasukan" | "pengeluaran">("pengeluaran");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) {
      toast.error("Nama kategori tidak boleh kosong");
      return;
    }

    try {
      setLoading(true);
      
      // Ambil token dari localStorage
      const token = localStorage.getItem("token");
      console.log("Token:", token);
      
      if (!token) {
        toast.error("Token autentikasi tidak ditemukan. Silakan login kembali.");
        return;
      }

      var response = await axios.post(
        "http://localhost:8000/api/kategori", 
        {   
          nama: nama, // Sesuai dengan field di Laravel
          jenis: jenis, // Field wajib untuk jenis kategori
      
        },
        {
          headers: {
            'Content-Type': 'application/json;', //agar mengisi dengan json
            Authorization: `Bearer ${token}`, // Tambahkan header Authorization
          },
        }
      );

      console.log(response.request);

      toast.success("Kategori berhasil ditambahkan");
      setNama("");
      setJenis("pengeluaran");
      onCategoryAdded?.();
      onOpenChange(false);
    } catch (error: any) {
      console.error("Error menambah kategori:", error);
      
      if (error.response?.status === 401) {
        toast.error("Tidak diizinkan. Periksa autentikasi Anda.");
      } else if (error.response?.status === 422) {
        toast.error("Error validasi. Periksa input Anda.");
      } else {
        toast.error("Gagal menambah kategori");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah Kategori Baru</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="nama">Nama Kategori</Label>
              <Input
                id="nama"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Makanan, Transportasi, Gaji..."
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="jenis">Jenis Kategori</Label>
              <Select value={jenis} onValueChange={(value: "pemasukan" | "pengeluaran") => setJenis(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih jenis" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pemasukan">Pemasukan</SelectItem>
                  <SelectItem value="pengeluaran">Pengeluaran</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Menyimpan..." : "Tambah"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}