// Type alias dan Union type
export type StatusTugas = "Belum Selesai" | "Selesai";
export type FilterStatus = "Semua" | StatusTugas;

// Interface dengan penerapan primitive types (string, number, boolean)
export interface TugasKuliah {
  id: string; // primitive: string
  judul: string; // primitive: string
  mataKuliah: string; // primitive: string
  sks: number; // primitive: number
  deadline: string; // primitive: string (format YYYY-MM-DD)
  selesai: boolean; // primitive: boolean
  status: StatusTugas;
}

// Type alias menggunakan Array
export type DaftarTugas = TugasKuliah[];

// Generics sederhana untuk mencari item berdasarkan ID pada array apa pun yang memiliki properti id
export function cariBerdasarkanId<T extends { id: string }>(
  daftar: T[],
  id: string,
): T | undefined {
  return daftar.find((item) => item.id === id);
}
