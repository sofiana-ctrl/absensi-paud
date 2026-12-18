import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { emailDariUsername } from "@/lib/akun";

// Kelola akun guru. Hanya admin yang boleh memanggil. Memakai service role key,
// jadi file ini wajib berjalan di server dan kuncinya tidak boleh diawali NEXT_PUBLIC_.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const USERNAME = /^[a-z0-9._-]{3,30}$/;

function jawab(status: number, isi: unknown) {
  return Response.json(isi, { status, headers: { "Cache-Control": "no-store" } });
}

function klienAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

// Memastikan pemanggil adalah admin yang sedang login.
async function pastikanAdmin(request: Request, admin: SupabaseClient): Promise<string | Response> {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return jawab(401, { error: "Belum login." });
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return jawab(401, { error: "Sesi tidak valid." });
  const { data: profil } = await admin.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (profil?.role !== "admin") return jawab(403, { error: "Hanya admin yang boleh mengelola user." });
  return data.user.id;
}

function bacaTeks(nilai: unknown): string {
  return typeof nilai === "string" ? nilai.trim() : "";
}

export async function POST(request: Request) {
  const admin = klienAdmin();
  if (!admin) return jawab(500, { error: "SUPABASE_SERVICE_ROLE_KEY belum diisi di server." });
  const pemanggil = await pastikanAdmin(request, admin);
  if (typeof pemanggil !== "string") return pemanggil;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const nama = bacaTeks(body?.nama);
  const username = bacaTeks(body?.username).toLocaleLowerCase();
  const sandi = typeof body?.sandi === "string" ? body.sandi : "";
  const kelasId = bacaTeks(body?.kelas_id);

  if (!nama) return jawab(400, { error: "Nama wajib diisi." });
  if (!USERNAME.test(username)) return jawab(400, { error: "Username 3–30 karakter: huruf kecil, angka, titik, strip." });
  if (sandi.length < 6) return jawab(400, { error: "Sandi minimal 6 karakter." });
  if (!UUID.test(kelasId)) return jawab(400, { error: "Kelas tidak valid." });

  const { data: pakai } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
  if (pakai) return jawab(409, { error: "Username sudah digunakan." });

  const { data: dibuat, error } = await admin.auth.admin.createUser({
    email: emailDariUsername(username),
    password: sandi,
    email_confirm: true,
  });
  if (error || !dibuat.user) return jawab(400, { error: error?.message ?? "Gagal membuat akun." });

  const { error: errorProfil } = await admin
    .from("profiles")
    .insert({ id: dibuat.user.id, nama, username, role: "guru", kelas_id: kelasId });
  if (errorProfil) {
    await admin.auth.admin.deleteUser(dibuat.user.id); // batalkan agar tidak ada akun tanpa profil
    return jawab(400, { error: errorProfil.message });
  }
  return jawab(201, { id: dibuat.user.id });
}

export async function PATCH(request: Request) {
  const admin = klienAdmin();
  if (!admin) return jawab(500, { error: "SUPABASE_SERVICE_ROLE_KEY belum diisi di server." });
  const pemanggil = await pastikanAdmin(request, admin);
  if (typeof pemanggil !== "string") return pemanggil;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const id = bacaTeks(body?.id);
  if (!UUID.test(id)) return jawab(400, { error: "ID tidak valid." });

  const { data: target } = await admin.from("profiles").select("role, username").eq("id", id).maybeSingle();
  if (!target || target.role !== "guru") return jawab(404, { error: "Akun guru tidak ditemukan." });

  const nama = bacaTeks(body?.nama);
  const username = bacaTeks(body?.username).toLocaleLowerCase();
  const sandi = typeof body?.sandi === "string" ? body.sandi : "";
  const kelasId = bacaTeks(body?.kelas_id);

  if (!nama) return jawab(400, { error: "Nama wajib diisi." });
  if (!USERNAME.test(username)) return jawab(400, { error: "Username 3–30 karakter: huruf kecil, angka, titik, strip." });
  if (sandi && sandi.length < 6) return jawab(400, { error: "Sandi minimal 6 karakter." });
  if (!UUID.test(kelasId)) return jawab(400, { error: "Kelas tidak valid." });

  if (username !== target.username) {
    const { data: pakai } = await admin.from("profiles").select("id").eq("username", username).neq("id", id).maybeSingle();
    if (pakai) return jawab(409, { error: "Username sudah digunakan." });
  }

  const perubahanAuth: { email?: string; password?: string } = {};
  if (username !== target.username) perubahanAuth.email = emailDariUsername(username);
  if (sandi) perubahanAuth.password = sandi;
  if (Object.keys(perubahanAuth).length > 0) {
    const { error } = await admin.auth.admin.updateUserById(id, { ...perubahanAuth, email_confirm: true });
    if (error) return jawab(400, { error: error.message });
  }

  const { error } = await admin.from("profiles").update({ nama, username, kelas_id: kelasId }).eq("id", id);
  if (error) return jawab(400, { error: error.message });
  return jawab(200, { id });
}

export async function DELETE(request: Request) {
  const admin = klienAdmin();
  if (!admin) return jawab(500, { error: "SUPABASE_SERVICE_ROLE_KEY belum diisi di server." });
  const pemanggil = await pastikanAdmin(request, admin);
  if (typeof pemanggil !== "string") return pemanggil;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const id = bacaTeks(body?.id);
  if (!UUID.test(id)) return jawab(400, { error: "ID tidak valid." });
  if (id === pemanggil) return jawab(400, { error: "Akun admin sendiri tidak bisa dihapus." });

  const { data: target } = await admin.from("profiles").select("role").eq("id", id).maybeSingle();
  if (!target || target.role !== "guru") return jawab(404, { error: "Akun guru tidak ditemukan." });

  // Profil ikut terhapus lewat ON DELETE CASCADE dari auth.users.
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return jawab(400, { error: error.message });
  return jawab(200, { id });
}
