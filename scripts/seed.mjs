// Membuat akun demo, profil, data anak, dan contoh absensi di Supabase.
// Jalankan sekali setelah skema database dibuat:  npm run seed
// Butuh NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local.
import { readFileSync, existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

if (existsSync(".env.local")) {
  for (const baris of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const cocok = baris.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (cocok && !baris.trim().startsWith("#") && !(cocok[1] in process.env)) process.env[cocok[1]] = cocok[2];
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const domain = process.env.NEXT_PUBLIC_EMAIL_DOMAIN || "absensi.example.com";
if (!url || !key) {
  console.error("Isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local dulu.");
  process.exit(1);
}
const db = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
const gagal = (konteks, error) => {
  console.error(`${konteks}: ${error.message}`);
  process.exit(1);
};

// Sandi demo — GANTI sebelum dipakai sungguhan (lewat menu Kelola User atau dashboard Supabase).
const akun = [
  { username: "sari", nama: "Bu Sari", role: "guru", kelas: "Kelompok A", sandi: "guru123" },
  { username: "dewi", nama: "Bu Dewi", role: "guru", kelas: "Kelompok B", sandi: "guru123" },
  { username: "admin", nama: "Admin KB", role: "admin", kelas: null, sandi: "admin123" },
];

const { data: kelas, error: errKelas } = await db.from("kelas").select("id, nama");
if (errKelas) gagal("Membaca kelas", errKelas);
const idKelas = Object.fromEntries(kelas.map((k) => [k.nama, k.id]));
if (!idKelas["Kelompok A"] || !idKelas["Kelompok B"]) gagal("Kelas", new Error("Data kelas belum ada. Jalankan migrasi skema dulu."));

// 1. Akun + profil
const idProfil = {};
for (const a of akun) {
  const email = `${a.username}@${domain}`;
  let userId;
  const { data, error } = await db.auth.admin.createUser({ email, password: a.sandi, email_confirm: true });
  if (error) {
    if (!/already|registered|exists/i.test(error.message)) gagal(`Membuat akun ${a.username}`, error);
    const { data: profil } = await db.from("profiles").select("id").eq("username", a.username).maybeSingle();
    if (!profil) gagal(`Akun ${a.username}`, new Error("Email sudah terdaftar tetapi profil belum ada. Hapus user itu di dashboard lalu ulangi."));
    userId = profil.id;
    console.log(`= akun ${a.username} sudah ada`);
  } else {
    userId = data.user.id;
    console.log(`+ akun ${a.username} dibuat`);
  }
  idProfil[a.username] = userId;
  const { error: errProfil } = await db
    .from("profiles")
    .upsert({ id: userId, nama: a.nama, username: a.username, role: a.role, kelas_id: a.kelas ? idKelas[a.kelas] : null });
  if (errProfil) gagal(`Profil ${a.username}`, errProfil);
}

// 2. Data anak contoh (hanya bila kelas masih kosong)
const anak = [
  ["Kelompok A", "Bima Saputra", "Laki-laki", "2021-03-12", "Ibu Rina", "0812-3456-1000", "Jl. Melati No. 3, Bojonegoro"],
  ["Kelompok A", "Aira Putri", "Perempuan", "2021-06-02", "Ibu Rika", "0812-3456-1037", "Jl. Melati No. 4, Bojonegoro"],
  ["Kelompok A", "Raka Pratama", "Laki-laki", "2021-01-20", "Bapak Dodi", "0812-3456-1074", "Jl. Melati No. 5, Bojonegoro"],
  ["Kelompok A", "Nayla Zahra", "Perempuan", "2021-09-15", "Ibu Sinta", "0812-3456-1111", "Jl. Melati No. 6, Bojonegoro"],
  ["Kelompok A", "Dafa Ramadhan", "Laki-laki", "2021-04-30", "Bapak Yusuf", "0812-3456-1148", "Jl. Melati No. 7, Bojonegoro"],
  ["Kelompok A", "Kayla Anindya", "Perempuan", "2021-11-05", "Ibu Maya", "0812-3456-1185", "Jl. Melati No. 8, Bojonegoro"],
  ["Kelompok B", "Fino Alvaro", "Laki-laki", "2021-02-14", "Ibu Lisa", "0812-3456-1201", "Jl. Melati No. 9, Bojonegoro"],
  ["Kelompok B", "Salwa Aulia", "Perempuan", "2021-08-03", "Ibu Nur", "0812-3456-1202", "Jl. Melati No. 10, Bojonegoro"],
  ["Kelompok B", "Gibran Akbar", "Laki-laki", "2021-05-19", "Bapak Ali", "0812-3456-1203", "Jl. Melati No. 11, Bojonegoro"],
  ["Kelompok B", "Zahra Kamila", "Perempuan", "2021-10-27", "Ibu Tika", "0812-3456-1204", "Jl. Melati No. 12, Bojonegoro"],
];
const { count } = await db.from("siswa").select("id", { count: "exact", head: true });
if (count && count > 0) {
  console.log(`= data anak dilewati (sudah ada ${count} anak)`);
} else {
  const { data: baru, error } = await db
    .from("siswa")
    .insert(anak.map(([k, nama, jk, lahir, wali, telp, alamat]) => ({
      kelas_id: idKelas[k], nama_lengkap: nama, jenis_kelamin: jk, tanggal_lahir: lahir,
      nama_wali: wali, no_telp_wali: telp, alamat, tanggal_masuk: "2025-07-14", catatan_kesehatan: "-",
    })))
    .select("id, nama_lengkap");
  if (error) gagal("Menambah anak", error);
  console.log(`+ ${baru.length} anak contoh ditambahkan`);

  // 3. Contoh absensi 7–13 Desember 2026
  const id = Object.fromEntries(baru.map((s) => [s.nama_lengkap, s.id]));
  const tglA = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13"];
  const polaA = {
    "Bima Saputra": "HHHHHHH", "Aira Putri": "HSHSHSH", "Raka Pratama": "HHHHHHH",
    "Nayla Zahra": "IHIHIH-", "Dafa Ramadhan": "HHHHHH-", "Kayla Anindya": "HHHHHH-",
  };
  const tglB = tglA.slice(0, 4);
  const polaB = { "Fino Alvaro": "HHHH", "Salwa Aulia": "HSHH", "Gibran Akbar": "HHIH", "Zahra Kamila": "HHHH" };
  const absensi = [];
  const isi = (pola, tanggal, guru) => {
    for (const [nama, urut] of Object.entries(pola)) {
      [...urut].forEach((status, i) => {
        if (status !== "-") absensi.push({ siswa_id: id[nama], tanggal: tanggal[i], status, dicatat_oleh: idProfil[guru] });
      });
    }
  };
  isi(polaA, tglA, "sari");
  isi(polaB, tglB, "dewi");
  const { error: errAbs } = await db.from("absensi").insert(absensi);
  if (errAbs) gagal("Menambah absensi", errAbs);
  console.log(`+ ${absensi.length} catatan absensi contoh ditambahkan`);
}

console.log("\nSelesai. Login demo: sari / dewi (sandi guru123), admin (sandi admin123). Segera ganti sandinya.");
