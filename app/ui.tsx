"use client";

import type { ReactNode } from "react";
import type { JenisKelamin } from "@/lib/data";

export type IconName = "menu" | "close" | "home" | "check" | "chart" | "calendar" | "child" | "report" | "users" | "school" | "user" | "logout" | "plus" | "save" | "download" | "eye" | "edit" | "trash" | "clipboard" | "book" | "activity" | "phone" | "heart" | "print" | "tag";

export function Icon({ name, size = 18, stroke = 2 }: { name: IconName; size?: number; stroke?: number }) {
  const paths: Record<IconName, ReactNode> = {
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    close: <><path d="M6 6l12 12M18 6 6 18" /></>,
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9" /><path d="M9 20v-6h6v6" /></>,
    check: <><path d="m5 12 4 4L19 6" /><circle cx="12" cy="12" r="9" /></>,
    chart: <><path d="M4 19V5" /><path d="M4 19h17" /><path d="m8 16 3-4 3 2 5-7" /></>,
    calendar: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
    child: <><circle cx="12" cy="6" r="3" /><path d="M7 21v-5a5 5 0 0 1 10 0v5M9 12h6" /></>,
    report: <><path d="M6 3h9l3 3v15H6z" /><path d="M15 3v4h4M9 12h6M9 16h6" /></>,
    users: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3 20a6 6 0 0 1 12 0M15 15a5 5 0 0 1 6 5" /></>,
    school: <><path d="m3 10 9-6 9 6-9 6z" /><path d="M6 12v6h12v-6M3 20h18" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-5" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    save: <><path d="M5 3h12l2 2v16H5z" /><path d="M8 3v6h8V3M8 21v-6h8v6" /></>,
    download: <><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></>,
    eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
    edit: <><path d="m4 16-.8 4.8L8 20l11-11-4-4zM13 6l4 4" /></>,
    trash: <><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V3h6v4" /></>,
    clipboard: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V2h6v2M8 10h8M8 14h6" /></>,
    book: <><path d="M4 4a3 3 0 0 1 3-1h12v17H7a3 3 0 0 0-3 3zM4 4v16" /></>,
    activity: <><path d="M3 12h4l2-7 4 14 2-7h6" /></>,
    phone: <><path d="M6 3h3l2 5-2 2a14 14 0 0 0 5 5l2-2 5 2v3a2 2 0 0 1-2 2C10 20 4 14 4 5a2 2 0 0 1 2-2Z" /></>,
    heart: <><path d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.8 2.8Z" /></>,
    print: <><path d="M6 9V3h12v6M6 17H4a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2" /><path d="M6 14h12v7H6z" /></>,
    tag: <><path d="M20 13 13 20l-9-9V4h7z" /><circle cx="8" cy="8" r="1" /></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function IconText({ name, children }: { name: IconName; children: ReactNode }) {
  return <span className="inline-flex items-center gap-1.5"><Icon name={name} size={16} />{children}</span>;
}

export { IconText };


export type GuruMenu = "dashboard" | "absensi" | "rekap" | "riwayat" | "biodata" | "rapor" | "riwayat-rapor";
export type AdminMenu = "dashboard" | "users" | "kelas";

export const BTN_GREEN =
  "rounded-xl bg-gradient-to-r from-[#36c98b] to-[#20a878] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-[#2fb97e] hover:to-[#168f6e] disabled:cursor-not-allowed disabled:opacity-50";
export const BTN_BLUE =
  "rounded-xl bg-gradient-to-r from-[#55a7ff] to-[#6d5ce7] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-[#428fe8] hover:to-[#5b4bca] disabled:cursor-not-allowed disabled:opacity-50";
export const BTN_PINK =
  "rounded-xl bg-gradient-to-r from-[#ff79b0] to-[#e0529c] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-[#f2639f] hover:to-[#c94186] disabled:cursor-not-allowed disabled:opacity-50";
export const BTN_WHITE =
  "rounded-xl border border-[#e2dff0] bg-white px-4 py-2.5 text-sm font-semibold text-[#4b4466] transition hover:bg-[#f7f5fc] disabled:cursor-not-allowed disabled:opacity-50";
export const INPUT_CLASS =
  "w-full rounded-xl border border-[#ddd8f5] bg-[linear-gradient(135deg,#fffaff,#f1f5ff)] px-3.5 py-2.5 text-sm text-[#2b2440] outline-none transition placeholder:text-[#aaa4bf] focus:border-[#7c6ce7] focus:bg-white focus:shadow-[0_0_0_3px_rgba(124,108,231,0.12)]";
export const CARD_CLASS =
  "rounded-2xl border border-white/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(249,247,255,0.94))] p-5 shadow-[0_8px_24px_rgba(102,86,190,0.10)]";
export const LABEL_CLASS = "mb-1.5 block text-xs font-bold text-[#2b2440]";

export function Logo({ kecil = false }: { kecil?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#ffd166] via-[#ff9f68] to-[#ff75a8] shadow-lg shadow-[#ff9f68]/25 ${
          kecil ? "h-9 w-9 text-lg" : "h-14 w-14 text-3xl"
        }`}
      >
        <span aria-hidden className="font-bold text-white">KB</span>
      </div>
      <div className="leading-tight">
        <div className={`font-extrabold tracking-tight ${kecil ? "text-sm text-white" : "text-xl text-[#2b2440]"}`}>
          KB Harapan <br /> Bangsa
        </div>
        <div className={`mt-0.5 text-[10px] ${kecil ? "text-white/75" : "text-[#8a83a3]"}`}>Sistem Absensi</div>
      </div>
    </div>
  );
}

export function Avatar({ jenisKelamin, besar = false }: { jenisKelamin: JenisKelamin; besar?: boolean }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#ffc3da] via-[#f5a4df] to-[#b99cf6] ${
        besar ? "h-11 w-11 text-2xl" : "h-9 w-9 text-lg"
      }`}
      aria-hidden
    >
      <Icon name="child" size={besar ? 24 : 20} stroke={jenisKelamin === "Perempuan" ? 2.2 : 1.8} />
    </div>
  );
}

export function StatCard({
  angka,
  label,
  warna,
}: {
  angka: number | string;
  label: string;
  warna: "biru" | "hijau" | "oranye" | "pink";
}) {
  const gradasi: Record<string, string> = {
    biru: "from-[#55a7ff] via-[#6d8cf5] to-[#7561df]",
    hijau: "from-[#5cdb9e] via-[#36c98b] to-[#20a878]",
    oranye: "from-[#ffd166] via-[#ffb347] to-[#ff8a3d]",
    pink: "from-[#ff93bd] via-[#f45fa8] to-[#d94d9a]",
  };
  return (
    <div className={`rounded-2xl bg-gradient-to-br ${gradasi[warna]} px-5 py-4 text-white shadow-sm`}>
      <div className="text-3xl font-extrabold leading-none">{angka}</div>
      <div className="mt-2 text-sm font-semibold text-white/95">{label}</div>
    </div>
  );
}

export function Pill({
  children,
  warna = "ungu",
}: {
  children: ReactNode;
  warna?: "ungu" | "hijau" | "oranye" | "merah" | "biru" | "abu";

}) {
  const gaya: Record<string, string> = {
    ungu: "bg-[#f0edff] text-[#6a5bd6]",
    hijau: "bg-[#e7f8ef] text-[#25946a]",
    oranye: "bg-[#fff3e3] text-[#c88318]",
    merah: "bg-[#ffe9ef] text-[#d64b7b]",
    biru: "bg-[#e8f1ff] text-[#3b72cf]",
    abu: "bg-[#f1f0f6] text-[#817b96]",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${gaya[warna]}`}>
      {children}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const warna: Record<string, "ungu" | "hijau" | "oranye" | "merah" | "biru" | "abu"> = {
    Hadir: "hijau",
    Izin: "oranye",
    Sakit: "merah",
    Alpa: "abu",
    "Belum diisi": "ungu",
  };
  return <Pill warna={warna[status] ?? "abu"}>{status}</Pill>;
}

export function Modal({
  judul,
  onTutup,
  children,
  lebar = "400px",
}: {
  judul: ReactNode;
  onTutup: () => void;
  children: ReactNode;
  lebar?: string;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1d1733]/55 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onTutup();
      }}
    >
      <div
        className="max-h-[90dvh] w-full overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
        style={{ maxWidth: lebar }}
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-5 text-base font-extrabold text-[#2b2440]">{judul}</div>
        {children}
      </div>
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="mb-3.5 block">
      <span className={LABEL_CLASS}>{label}</span>
      {children}
    </label>
  );
}

const menuGuru: Array<{ id: GuruMenu; label: string; icon: IconName }> = [
  { id: "dashboard", label: "Dashboard", icon: "home" },
  { id: "absensi", label: "Absensi", icon: "check" },
  { id: "rekap", label: "Rekap Kehadiran", icon: "chart" },
  { id: "riwayat", label: "Riwayat Absensi", icon: "calendar" },
  { id: "biodata", label: "Biodata Anak", icon: "child" },
  { id: "rapor", label: "Rapor Semester", icon: "report" },
  { id: "riwayat-rapor", label: "Riwayat Rapor", icon: "clipboard" },
];

const menuAdmin: Array<{ id: AdminMenu; label: string; icon: IconName }> = [
  { id: "dashboard", label: "Dashboard", icon: "home" },
  { id: "users", label: "Kelola User", icon: "users" },
  { id: "kelas", label: "Kelola Kelas", icon: "school" },
];

export function Sidebar({
  role,
  nama,
  subJudul,
  aktif,
  onNavigasi,
  onKeluar,
  laci = false,
}: {
  laci?: boolean;
  role: "guru" | "admin";
  nama: string;
  subJudul: string;
  aktif: string;
  onNavigasi: (menu: string) => void;
  onKeluar: () => void;
}) {
  const menu = role === "guru" ? menuGuru : menuAdmin;
  return (
    <aside
      className={`flex flex-col bg-gradient-to-b from-[#3b82f6] via-[#5d6ae8] to-[#7c4ddb] text-white ${
        laci
          ? "h-full w-[260px] max-w-[82vw] overflow-y-auto px-4 py-5 shadow-2xl"
          : "relative z-10 hidden w-[170px] shrink-0 px-3 py-4 lg:sticky lg:top-0 lg:flex lg:h-screen lg:self-start"
      }`}
    >
      <Logo kecil />
      <nav className="mt-8 flex flex-col gap-1.5">
        {menu.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigasi(item.id)}
            className={`flex items-center gap-2 rounded-xl px-3 text-left font-bold transition ${
              laci ? "py-3 text-sm" : "py-2.5 text-[12px]"
            } ${
              aktif === item.id
                ? "bg-white text-[#5b52c7] shadow-sm"
                : "text-white/95 hover:bg-white/15"
            }`}
          >
            <span aria-hidden className="text-sm">
              <Icon name={item.icon} size={16} />
            </span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto">
        <div className="flex items-center gap-2 rounded-xl bg-white/15 p-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#ffe08a] via-[#ffb86b] to-[#ff8f9e] shadow-sm" aria-hidden>
            <Icon name="user" size={17} />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-xs font-bold">{nama}</div>
            <div className="truncate text-[10px] text-white/80">{subJudul}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onKeluar}
          className="mt-3 w-full rounded-xl border border-dashed border-white/70 py-2 text-xs font-bold text-white/95 transition hover:bg-white/15"
        >
           <span className="inline-flex items-center justify-center gap-1.5"><Icon name="logout" size={15} /> Keluar</span>
        </button>
      </div>
    </aside>
  );
}

export function JudulHalaman({
  judul,
  ikon,
  subJudul,
  aksi,
}: {
  judul: string;
  ikon: IconName;
  subJudul: string;
  aksi?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-extrabold sm:text-2xl tracking-tight text-[#2b2440]">
          {judul} <Icon name={ikon} size={22} />
        </h1>
        <p className="mt-1 text-xs text-[#8a83a3]">{subJudul}</p>
      </div>
      {aksi ? <div className="flex flex-wrap items-center gap-2">{aksi}</div> : null}
    </div>
  );
}

export function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f8ef] px-3 py-1.5 text-xs font-bold text-[#2a9d70]">
      <span className="h-2 w-2 rounded-full bg-[#36c98b]" aria-hidden />
      Live
    </span>
  );
}

export function BarisKosong({ teks }: { teks: string }) {
  return <div className="px-4 py-8 text-center text-sm text-[#9a94ae]">{teks}</div>;
}
