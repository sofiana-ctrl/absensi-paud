"use client";

import { useState } from "react";
import OrnamenMainan from "../ornamen-mainan";
import { BTN_GREEN, Icon, IconText, INPUT_CLASS, LABEL_CLASS, Logo } from "../ui";

export interface LoginProps {
  onLogin: (username: string, password: string, role: "guru" | "admin") => Promise<string | null>;
}

export function Login({ onLogin }: LoginProps) {
  const [role, setRole] = useState<"guru" | "admin">("guru");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (loading) return;
    setLoading(true);
    const message = await onLogin(username, password, role);
    setLoading(false);
    if (message) setError(message);
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[linear-gradient(135deg,#2563eb_0%,#6d5ce7_48%,#ec4899_100%)] p-5">
      <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-[#ffd166]/35 blur-2xl" />
      <div className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-[#36d399]/30 blur-2xl" />
      <OrnamenMainan variant="login" />
      <div className="relative z-10 w-full max-w-[420px] overflow-hidden rounded-[2rem] border border-white/60 bg-white/90 shadow-[0_24px_80px_rgba(40,20,90,0.32)] backdrop-blur-xl">
        <div className="h-2 bg-[linear-gradient(90deg,#ffd166,#36d399,#4f86f7,#ec4899)]" />
        <div className="px-8 py-9">
          <div className="flex justify-center"><Logo /></div>
          <h1 className="mt-5 text-center text-xl font-extrabold text-[#2b2440]">KB Harapan Bangsa</h1>
          <p className="mt-1 text-center text-xs text-[#8a83a3]">Sistem Absensi Kelas PAUD</p>
          <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-[#eef1ff] p-1.5">
            {(["guru", "admin"] as const).map((item) => (
              <button key={item} type="button" onClick={() => { setRole(item); setError(""); }} className={`rounded-xl py-2.5 text-xs font-bold capitalize transition ${role === item ? "bg-[linear-gradient(135deg,#4f86f7,#6d5ce7)] text-white shadow-md" : "text-[#6f688a] hover:bg-white"}`}>
                <IconText name="user">{item}</IconText>
              </button>
            ))}
          </div>
          <div className="mt-5">
            <label className="block"><span className={LABEL_CLASS}>Username</span><input className={INPUT_CLASS} placeholder="contoh: sari" value={username} autoComplete="username" onChange={(event) => { setUsername(event.target.value); setError(""); }} onKeyDown={(event) => { if (event.key === "Enter") submit(); }} /></label>
            <label className="block"><span className={LABEL_CLASS}>Sandi</span><div className="relative"><input className={`${INPUT_CLASS} pr-11`} type={showPassword ? "text" : "password"} placeholder="Masukkan sandi" value={password} autoComplete="current-password" onChange={(event) => { setPassword(event.target.value); setError(""); }} onKeyDown={(event) => { if (event.key === "Enter") submit(); }} /><button type="button" aria-label={showPassword ? "Sembunyikan sandi" : "Tampilkan sandi"} onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6d5ce7]"><Icon name="eye" size={17} /></button></div></label>
          </div>
          {error ? <p className="mt-2 text-xs font-semibold text-[#d64b7b]">{error}</p> : null}
          <button type="button" disabled={loading} className={`${BTN_GREEN} mt-5 w-full bg-[linear-gradient(135deg,#36b979,#168f72)] py-3 shadow-[0_8px_20px_rgba(47,182,105,0.25)]`} onClick={submit}><IconText name="logout">{loading ? "Memeriksa…" : "Masuk"}</IconText></button>
        </div>
      </div>
    </div>
  );
}
