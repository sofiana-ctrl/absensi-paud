// Pemetaan username -> email internal Supabase Auth (dipakai browser dan server).
// Nilainya harus sama dengan email yang dipakai saat akun dibuat di Supabase.
export const EMAIL_DOMAIN = process.env.NEXT_PUBLIC_EMAIL_DOMAIN ?? "absensi.example.com";

export function emailDariUsername(username: string): string {
  return `${username.trim().toLocaleLowerCase()}@${EMAIL_DOMAIN}`;
}
