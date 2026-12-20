import { supabase } from "./supabase";
import type {
  Absensi,
  Database,
  JenisKelamin,
  Kelas,
  Profile,
  Rapor,
  RaporIndikator,
  RaporNilai,
  Semester,
  Siswa,
} from "./data";

const UKURAN_HALAMAN = 1000;

type Baris = Record<string, unknown>;

// Supabase membatasi 1000 baris per permintaan, jadi tabel besar diambil bertahap.
async function ambilSemua(tabel: string, urutan: string): Promise<Baris[]> {
  const hasil: Baris[] = [];
  for (let dari = 0; ; dari += UKURAN_HALAMAN) {
    const { data, error } = await supabase
      .from(tabel)
      .select("*")
      .order(urutan, { ascending: true })
      .range(dari, dari + UKURAN_HALAMAN - 1);
    if (error) throw new Error(`Gagal memuat ${tabel}: ${error.message}`);
    hasil.push(...(data as Baris[]));
    if (data.length < UKURAN_HALAMAN) break;
  }
  return hasil;
}

export function petakanSiswa(r: Baris): Siswa {
  return {
    id: r.id as string,
    kelas_id: r.kelas_id as string,
    nama_lengkap: r.nama_lengkap as string,
    jenis_kelamin: ((r.jenis_kelamin as string | null) ?? "Perempuan") as JenisKelamin,
    tanggal_lahir: (r.tanggal_lahir as string | null) ?? "",
    nama_wali: (r.nama_wali as string | null) ?? "",
    no_telp_wali: (r.no_telp_wali as string | null) ?? "",
    alamat: (r.alamat as string | null) ?? "",
    tanggal_masuk: r.tanggal_masuk as string,
    catatan_kesehatan: (r.catatan_kesehatan as string | null) ?? "-",
    aktif: r.aktif as boolean,
    created_at: r.created_at as string,
  };
}

export function petakanAbsensi(r: Baris): Absensi {
  return {
    id: r.id as string,
    siswa_id: r.siswa_id as string,
    tanggal: r.tanggal as string,
    status: r.status as Absensi["status"],
    dicatat_oleh: (r.dicatat_oleh as string | null) ?? "",
    updated_at: r.updated_at as string,
  };
}

function petakanRapor(r: Baris): Rapor {
  return {
    id: r.id as string,
    siswa_id: r.siswa_id as string,
    semester_id: r.semester_id as string,
    catatan_wali_kelas: (r.catatan_wali_kelas as string | null) ?? "",
    updated_by: (r.updated_by as string | null) ?? "",
    updated_at: r.updated_at as string,
  };
}

// Memuat semua data yang boleh dilihat pengguna yang sedang login (disaring RLS).
export async function muatDatabase(): Promise<Database> {
  const [kelas, profiles, siswa, absensi, semester, indikator, rapor, nilai] = await Promise.all([
    ambilSemua("kelas", "nama"),
    ambilSemua("profiles", "nama"),
    ambilSemua("siswa", "nama_lengkap"),
    ambilSemua("absensi", "tanggal"),
    ambilSemua("semester", "nama"),
    ambilSemua("rapor_indikator", "urutan"),
    ambilSemua("rapor", "updated_at"),
    ambilSemua("rapor_nilai", "rapor_id"),
  ]);

  const urutBidang = ["agama_budi_pekerti", "jati_diri", "literasi"];
  const rapor_indikator = (indikator as unknown as RaporIndikator[]).sort(
    (a, b) => urutBidang.indexOf(a.bidang) - urutBidang.indexOf(b.bidang) || a.urutan - b.urutan,
  );

  return {
    kelas: kelas as unknown as Kelas[],
    profiles: profiles as unknown as Profile[],
    siswa: siswa.map(petakanSiswa),
    absensi: absensi.map(petakanAbsensi),
    semester: (semester as unknown as Semester[]).sort((a, b) => a.nama.localeCompare(b.nama)),
    rapor_indikator,
    rapor: rapor.map(petakanRapor),
    rapor_nilai: nilai as unknown as RaporNilai[],
  };
}

export async function muatProfil(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Profile | null) ?? null;
}

export async function simpanAbsensi(
  siswaId: string,
  tanggal: string,
  status: Absensi["status"],
  guruId: string,
): Promise<Absensi> {
  const { data, error } = await supabase
    .from("absensi")
    .upsert(
      { siswa_id: siswaId, tanggal, status, dicatat_oleh: guruId },
      { onConflict: "siswa_id,tanggal" },
    )
    .select()
    .single();
  if (error) throw new Error(error.message);
  return petakanAbsensi(data as Baris);
}

export interface InputAnak {
  nama_lengkap: string;
  jenis_kelamin: JenisKelamin;
  tanggal_lahir: string;
  nama_wali: string;
  no_telp_wali: string;
  alamat: string;
}

function dataAnak(input: InputAnak) {
  return {
    nama_lengkap: input.nama_lengkap.trim(),
    jenis_kelamin: input.jenis_kelamin,
    tanggal_lahir: input.tanggal_lahir || null, // kolom date tidak menerima string kosong
    nama_wali: input.nama_wali,
    no_telp_wali: input.no_telp_wali,
    alamat: input.alamat,
  };
}

export async function tambahSiswa(kelasId: string, tanggalMasuk: string, input: InputAnak): Promise<Siswa> {
  const { data, error } = await supabase
    .from("siswa")
    .insert({ ...dataAnak(input), kelas_id: kelasId, tanggal_masuk: tanggalMasuk, catatan_kesehatan: "-" })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return petakanSiswa(data as Baris);
}

export async function ubahSiswa(id: string, input: InputAnak): Promise<Siswa> {
  const { data, error } = await supabase.from("siswa").update(dataAnak(input)).eq("id", id).select().single();
  if (error) throw new Error(error.message);
  return petakanSiswa(data as Baris);
}

export async function hapusSiswa(id: string): Promise<void> {
  // Absensi dan rapor anak ikut terhapus (ON DELETE CASCADE di database).
  const { data, error } = await supabase.from("siswa").delete().eq("id", id).select("id");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("Data tidak ditemukan atau Anda tidak berhak menghapusnya.");
}

export async function simpanRaporDb(params: {
  siswaId: string;
  semesterId: string;
  catatan: string;
  guruId: string;
  indikatorIds: string[];
  tercapai: Set<string>;
}): Promise<{ rapor: Rapor; nilai: RaporNilai[] }> {
  const { data, error } = await supabase
    .from("rapor")
    .upsert(
      {
        siswa_id: params.siswaId,
        semester_id: params.semesterId,
        catatan_wali_kelas: params.catatan,
        updated_by: params.guruId,
      },
      { onConflict: "siswa_id,semester_id" },
    )
    .select()
    .single();
  if (error) throw new Error(error.message);
  const rapor = petakanRapor(data as Baris);

  const nilai: RaporNilai[] = params.indikatorIds.map((indikator_id) => ({
    rapor_id: rapor.id,
    indikator_id,
    tercapai: params.tercapai.has(indikator_id),
  }));
  const { error: errorNilai } = await supabase.from("rapor_nilai").upsert(nilai, { onConflict: "rapor_id,indikator_id" });
  if (errorNilai) throw new Error(errorNilai.message);
  return { rapor, nilai };
}

export async function ubahNamaKelas(id: string, nama: string): Promise<void> {
  const { error } = await supabase.from("kelas").update({ nama }).eq("id", id);
  if (error) {
    throw new Error(error.code === "23505" ? "Nama kelas sudah dipakai." : error.message);
  }
}

export async function ubahNamaSiswa(id: string, nama: string): Promise<void> {
  const { error } = await supabase.from("siswa").update({ nama_lengkap: nama }).eq("id", id);
  if (error) throw new Error(error.message);
}

// ---- Kelola user: lewat Route Handler server (butuh service role key) ----

export interface InputGuru {
  nama: string;
  username: string;
  sandi: string;
  kelas_id: string;
}

async function panggilApiGuru(method: "POST" | "PATCH" | "DELETE", body: unknown): Promise<void> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Sesi login habis. Silakan masuk lagi.");
  const respons = await fetch("/api/admin/users", {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  if (!respons.ok) {
    const pesan = (await respons.json().catch(() => null)) as { error?: string } | null;
    throw new Error(pesan?.error ?? "Permintaan gagal.");
  }
}

export const buatGuru = (input: InputGuru) => panggilApiGuru("POST", input);
export const ubahGuru = (id: string, input: Partial<InputGuru>) => panggilApiGuru("PATCH", { id, ...input });
export const hapusGuruDb = (id: string) => panggilApiGuru("DELETE", { id });
