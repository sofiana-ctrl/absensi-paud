export type Role = "guru" | "admin";
export type StatusHadir = "H" | "I" | "S" | "A";
export type BidangRapor = "agama_budi_pekerti" | "jati_diri" | "literasi";
export type JenisKelamin = "Perempuan" | "Laki-laki";

export interface Kelas {
  id: string;
  nama: string;
  created_at: string;
}

export interface Profile {
  id: string;
  nama: string;
  username: string;
  role: Role;
  kelas_id: string | null;
  created_at: string;
}

export interface Siswa {
  id: string;
  kelas_id: string;
  nama_lengkap: string;
  jenis_kelamin: JenisKelamin;
  tanggal_lahir: string;
  nama_wali: string;
  no_telp_wali: string;
  alamat: string;
  tanggal_masuk: string;
  catatan_kesehatan: string;
  aktif: boolean;
  created_at: string;
}

export interface Absensi {
  id: string;
  siswa_id: string;
  tanggal: string;
  status: StatusHadir;
  dicatat_oleh: string;
  updated_at: string;
}

export interface Semester {
  id: string;
  nama: string;
  tahun_ajaran: string;
  jenis: string;
}

export interface RaporIndikator {
  id: string;
  bidang: BidangRapor;
  subbidang: string | null;
  deskripsi: string;
  urutan: number;
}

export interface Rapor {
  id: string;
  siswa_id: string;
  semester_id: string;
  catatan_wali_kelas: string;
  updated_by: string;
  updated_at: string;
}

export interface RaporNilai {
  rapor_id: string;
  indikator_id: string;
  tercapai: boolean;
}

export interface Database {
  kelas: Kelas[];
  profiles: Profile[];
  siswa: Siswa[];
  absensi: Absensi[];
  semester: Semester[];
  rapor_indikator: RaporIndikator[];
  rapor: Rapor[];
  rapor_nilai: RaporNilai[];
}

export interface Session {
  profileId: string;
  role: Role;
  kelasId: string | null;
}

export function databaseKosong(): Database {
  return { kelas: [], profiles: [], siswa: [], absensi: [], semester: [], rapor_indikator: [], rapor: [], rapor_nilai: [] };
}

export function todayISO(): string {
  const now = new Date();
  const tahun = now.getFullYear();
  const bulan = String(now.getMonth() + 1).padStart(2, "0");
  const hari = String(now.getDate()).padStart(2, "0");
  return `${tahun}-${bulan}-${hari}`;
}

export function formatTanggal(iso: string, opsi?: Intl.DateTimeFormatOptions): string {
  const [tahun, bulan, hari] = iso.split("-").map(Number);
  if (!tahun || !bulan || !hari) return iso;
  const tanggal = new Date(tahun, bulan - 1, hari);
  return new Intl.DateTimeFormat("id-ID", opsi ?? { day: "numeric", month: "long", year: "numeric" }).format(tanggal);
}

export function formatTanggalLengkap(iso: string): string {
  return formatTanggal(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function hitungUsia(tanggalLahir: string, tanggalAcuan: string): string {
  if (!tanggalLahir) return "-";
  const [tahun, bulan] = tanggalLahir.split("-").map(Number);
  const [tahunAcuan, bulanAcuan] = tanggalAcuan.split("-").map(Number);
  let tahunUsia = tahunAcuan - tahun;
  let bulanUsia = bulanAcuan - bulan;
  if (bulanUsia < 0) {
    tahunUsia -= 1;
    bulanUsia += 12;
  }
  return `${tahunUsia} th ${bulanUsia} bln`;
}

export const STATUS_LABEL: Record<StatusHadir, string> = {
  H: "Hadir",
  I: "Izin",
  S: "Sakit",
  A: "Alpa",
};

export const BIDANG_RAPOR: Array<{ id: "agama_budi_pekerti" | "jati_diri" | "literasi"; judul: string; singkat: string; ikon: "users" | "activity" | "book"; garis: string }> = [
  { id: "agama_budi_pekerti", judul: "Nilai Agama & Budi Pekerti", singkat: "Agama & Budi Pekerti", ikon: "users", garis: "#35c08e" },
  { id: "jati_diri", judul: "Nilai Jati Diri", singkat: "Jati Diri", ikon: "activity", garis: "#ffa53b" },
  { id: "literasi", judul: "Nilai Literasi", singkat: "Literasi", ikon: "book", garis: "#4f86f7" },
];

export function statusRapor(jumlahTerceapai: number): string {
  if (jumlahTerceapai <= 1) return "Belum Berkembang";
  if (jumlahTerceapai === 2) return "Mulai Berkembang";
  if (jumlahTerceapai === 3) return "Berkembang Sesuai Harapan";
  return "Berkembang Sangat Baik";
}

export function unduhCsv(namaFile: string, header: string[], baris: Array<Array<string | number>>): void {
  const sel = (nilai: string | number) => {
    const teks = String(nilai);
    return /[",\n\r]/.test(teks) ? `"${teks.replace(/"/g, '""')}"` : teks;
  };
  const isi = [header, ...baris].map((barisData) => barisData.map(sel).join(",")).join("\r\n");
  const blob = new Blob([`\uFEFF${isi}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const taut = document.createElement("a");
  taut.href = url;
  taut.download = namaFile;
  document.body.appendChild(taut);
  taut.click();
  document.body.removeChild(taut);
  URL.revokeObjectURL(url);
}
