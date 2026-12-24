export type KategoriPengeluaran =
  | 'Makan & Minum'
  | 'Transportasi'
  | 'Tagihan'
  | 'Belanja'
  | 'Lainnya';

export type MetodeBayar = 'QRIS' | 'Tunai' | 'Transfer' | 'E-Wallet';

export interface PengeluaranInsert {
  judul: string;
  kategori: KategoriPengeluaran;
  nominal: number;
  metode_bayar: MetodeBayar;
  catatan?: string | null;
}