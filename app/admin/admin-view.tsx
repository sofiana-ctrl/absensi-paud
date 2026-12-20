"use client";

import type { Database } from "@/lib/data";
import { Avatar, Icon, IconText, BTN_BLUE, BTN_WHITE, CARD_CLASS, JudulHalaman, Pill, StatCard } from "../ui";

type AdminContext = {
  db: Database;
  menu: string;
  hariIni: string;
  bukaFormGuru: (profile?: Database["profiles"][number]) => void;
  hapusGuru: (id: string) => void;
  bukaUbahNama: (jenis: "kelas" | "siswa", id: string, nilai: string) => void;
};

export function AdminFeature({ context }: { context: AdminContext }) {
  const { db, menu, hariIni, bukaFormGuru, hapusGuru, bukaUbahNama } = context;
    const daftarGuru = db.profiles.filter((p) => p.role === "guru");
    const hadirSemua = db.absensi.filter((a) => a.tanggal === hariIni && a.status === "H").length;

    if (menu === "dashboard") {
      return (
        <>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#2b2440]">Dashboard Admin <Icon name="home" size={22} /></h1>
          <p className="mt-1 text-xs text-[#8a83a3]">Ringkasan KB Harapan Bangsa</p>
          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard angka={daftarGuru.length} label="Guru" warna="biru" />
            <StatCard angka={db.kelas.length} label="Kelas" warna="hijau" />
            <StatCard angka={db.siswa.filter((s) => s.aktif).length} label="Total Anak" warna="oranye" />
            <StatCard angka={hadirSemua} label="Hadir Hari Ini" warna="pink" />
          </div>
          <div className={`${CARD_CLASS} mt-5`}>
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#2b2440]"><Icon name="school" size={17} />Guru Aktif</h2>
            <div className="mt-3 divide-y divide-[#f1eef8]">
              {daftarGuru.map((guru) => {
                const kelas = db.kelas.find((k) => k.id === guru.kelas_id);
                return (
                  <div key={guru.id} className="flex items-center gap-3 py-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#ffd36e] to-[#ff9f68] text-lg" aria-hidden>
                      <Icon name="user" size={18} />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-bold text-[#2b2440]">{guru.nama}</div>
                      <div className="text-[11px] text-[#8a83a3]">{kelas?.nama ?? "-"}</div>
                    </div>
                    <Pill warna="ungu">
                      {db.siswa.filter((s) => s.kelas_id === guru.kelas_id && s.aktif).length} anak
                    </Pill>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      );
    }

    if (menu === "users") {
      return (
        <>
          <JudulHalaman
            judul="Kelola User"
            ikon="users"
            subJudul="Akun tenaga guru · sandi tidak dapat dilihat, hanya diatur ulang"
            aksi={
              <button type="button" onClick={() => bukaFormGuru()} className={`${BTN_BLUE} flex items-center gap-1.5`}>
                <IconText name="plus">Tambah Guru</IconText>
              </button>
            }
          />
          <div className={`${CARD_CLASS} overflow-x-auto`}>
            <table className="w-full text-left text-xs sm:min-w-[480px]">
              <thead className="text-[#8a83a3]">
                <tr className="border-b border-[#f1eef8]">
                  <th className="pb-3 font-semibold">Nama</th>
                  <th className="hidden pb-3 font-semibold sm:table-cell">Username</th>
                  <th className="pb-3 font-semibold">Kelas</th>
                  <th className="pb-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f4f1fa]">
                {daftarGuru.map((guru) => {
                  const kelas = db.kelas.find((k) => k.id === guru.kelas_id);
                  return (
                    <tr key={guru.id}>
                      <td className="py-3 font-bold text-[#2b2440]">
                        {guru.nama}
                        <div className="mt-0.5 text-[11px] font-normal text-[#8a83a3] sm:hidden">@{guru.username}</div>
                      </td>
                      <td className="hidden py-3 text-[#4b4466] sm:table-cell">{guru.username}</td>
                      <td className="py-3 text-[#4b4466]">{kelas?.nama ?? "-"}</td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1.5">
                          <button type="button" onClick={() => bukaFormGuru(guru)} className={`${BTN_WHITE} px-3 py-1.5 text-[11px]`}>
                            <Icon name="edit" size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => hapusGuru(guru.id)}
                            className="rounded-xl bg-[#f06292] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#dc4f80]"
                          >
                            <Icon name="trash" size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      );
    }

    return (
      <>
        <JudulHalaman judul="Kelola Kelas" ikon="school" subJudul="Dua ruang kelas KB Harapan Bangsa" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {db.kelas.map((kelas, index) => {
            const guru = db.profiles.find((p) => p.kelas_id === kelas.id && p.role === "guru");
            const anakKelas = db.siswa.filter((s) => s.kelas_id === kelas.id && s.aktif);
            const warna = index === 0 ? "#4f86f7" : "#ffa53b";
            return (
              <div key={kelas.id} className={`${CARD_CLASS} !p-4`} style={{ borderTop: `4px solid ${warna}` }}>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-extrabold text-[#2b2440]">
                    <span className="mr-1 inline-flex align-middle"><Icon name="tag" size={15} /></span>{kelas.nama}
                  </h2>
                  <button
                    type="button"
                    aria-label={`Ubah nama ${kelas.nama}`}
                    title="Ubah nama kelas"
                    onClick={() => bukaUbahNama("kelas", kelas.id, kelas.nama)}
                    className={`${BTN_WHITE} px-3 py-1.5 text-[11px]`}
                  >
                    <Icon name="edit" size={14} />
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-[#8a83a3]">
                  {index === 0 ? "Usia 4–5 tahun" : "Usia 5–6 tahun"} · Guru: {guru?.nama ?? "-"}
                </p>
                <div className="mt-4 divide-y divide-[#f4f1fa]">
                  {anakKelas.map((anak) => (
                    <div key={anak.id} className="flex items-center gap-2.5 py-2.5">
                      <Avatar jenisKelamin={anak.jenis_kelamin} />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[#2b2440]">{anak.nama_lengkap}</div>
                        <div className="text-[10px] text-[#8a83a3]">{anak.nama_wali}</div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Ubah nama ${anak.nama_lengkap}`}
                        title="Ubah nama anak"
                        onClick={() => bukaUbahNama("siswa", anak.id, anak.nama_lengkap)}
                        className={`${BTN_WHITE} px-3 py-1.5 text-[11px]`}
                      >
                        <Icon name="edit" size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </>
    );
  }
