"use client";

import { useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { Avatar, Icon, IconText, BarisKosong, BTN_BLUE, BTN_GREEN, BTN_PINK, BTN_WHITE, CARD_CLASS, INPUT_CLASS, JudulHalaman, LiveBadge, Pill, StatCard, StatusPill } from "../ui";
import { STATUS_LABEL, BIDANG_RAPOR as BIDANG, statusRapor, formatTanggal, formatTanggalLengkap, hitungUsia, unduhCsv, type Database, type StatusHadir } from "@/lib/data";

type GuruContext = Record<string, unknown>;

export function GuruFeature({ context }: { context: GuruContext }) {
  const values = context as {
    db: Database;
    menu: string; profil: { nama: string } | null; kelasSekarang: { nama: string } | undefined; daftarAnak: Array<{ id: string; nama_lengkap: string; nama_wali: string; jenis_kelamin: "Perempuan" | "Laki-laki"; tanggal_lahir: string; no_telp_wali: string; alamat: string; tanggal_masuk: string; catatan_kesehatan: string }>;
    hariIni: string; statusAnak: (id: string, date: string) => StatusHadir | null; tekanStatus: (id: string, status: StatusHadir) => void; bukaFormAnak: (siswa?: unknown) => void; pesanSimpan: string; setPesanSimpan: (value: string) => void; tombolEkspor: (handler: () => void) => ReactNode; bukaHapusAnak: (anak: { id: string; nama_lengkap: string }) => void; bukaRapor: (siswaId: string, semesterId: string) => void; eksporRekap: () => void; eksporRiwayat: () => void; eksporBiodata: () => void; rekap: Array<{ anak: { id: string; nama_lengkap: string; jenis_kelamin: "Perempuan" | "Laki-laki" }; h: number; i: number; s: number; a: number; persen: number }>; daftarTanggal: string[]; jumlahSemuaTanggal: number; filterDari: string; setFilterDari: (value: string) => void; filterSampai: string; setFilterSampai: (value: string) => void; rentangTerbalik: boolean; terapkanFilter: () => void; resetFilter: () => void; filterBelumDiterapkan: boolean; filterAktif: boolean; detailAktif: string; setDetailTanggal: (value: string) => void; tanggalAcuan: string; raporAnakId: string; setRaporSiswaId: (value: string) => void; semesterAktif: string; setSemesterId: (value: string) => void; indikator: Array<{ id: string; bidang: string; deskripsi: string }>; centang: Set<string>; setCentang: Dispatch<SetStateAction<Set<string>>>; catatan: string; setCatatan: (value: string) => void; pesanRapor: string; setPesanRapor: (value: string) => void; simpanRapor: () => void; raporSekarang: { id: string } | undefined;
  };
  const { db, menu, profil, kelasSekarang, daftarAnak, hariIni, statusAnak, tekanStatus, bukaFormAnak, bukaHapusAnak, bukaRapor, pesanSimpan, setPesanSimpan, tombolEkspor, eksporRekap, eksporRiwayat, eksporBiodata, rekap, daftarTanggal, jumlahSemuaTanggal, filterDari, setFilterDari, filterSampai, setFilterSampai, rentangTerbalik, terapkanFilter, resetFilter, filterBelumDiterapkan, filterAktif, detailAktif, setDetailTanggal, tanggalAcuan, raporAnakId, setRaporSiswaId, semesterAktif, setSemesterId, indikator, centang, setCentang, catatan, setCatatan, pesanRapor, setPesanRapor, simpanRapor, raporSekarang } = values;
  const hadirHariIni = daftarAnak.filter((s) => statusAnak(s.id, hariIni) === "H").length;
    const izinSakitHariIni = daftarAnak.filter((s) => ["I", "S"].includes(statusAnak(s.id, hariIni) ?? "")).length;
    const alpaHariIni = daftarAnak.filter((s) => statusAnak(s.id, hariIni) === "A").length;

    if (menu === "dashboard") {
      return (
        <>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#2b2440]">Halo, {profil?.nama ?? ""} <Icon name="user" size={22} /></h1>
          <p className="mt-1 text-xs text-[#8a83a3]">Ringkasan {kelasSekarang?.nama ?? "kelas"} hari ini</p>
          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard angka={daftarAnak.length} label="Total Anak" warna="biru" />
            <StatCard angka={hadirHariIni} label="Hadir" warna="hijau" />
            <StatCard angka={izinSakitHariIni} label="Izin / Sakit" warna="oranye" />
            <StatCard angka={alpaHariIni} label="Alpa" warna="pink" />
          </div>
          <div className={`${CARD_CLASS} mt-5`}>
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#2b2440]"><Icon name="clipboard" size={17} />Daftar Anak</h2>
            <div className="mt-3 divide-y divide-[#f1eef8]">
              {daftarAnak.length === 0 ? (
                <BarisKosong teks="Belum ada anak di kelas ini." />
              ) : (
                daftarAnak.map((anak) => {
                  const status = statusAnak(anak.id, hariIni);
                  return (
                    <div key={anak.id} className="flex items-center gap-3 py-3">
                      <Avatar jenisKelamin={anak.jenis_kelamin} />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-[#2b2440]">{anak.nama_lengkap}</div>
                        <div className="text-[11px] text-[#8a83a3]">Wali: {anak.nama_wali}</div>
                      </div>
                      <StatusPill status={status ? STATUS_LABEL[status] : "Belum diisi"} />
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      );
    }

    if (menu === "absensi") {
      return (
        <>
          <JudulHalaman
            judul="Absensi Harian"
            ikon="check"
            subJudul="Tap huruf untuk memilih status kehadiran"
            aksi={
              <>
                <LiveBadge />
                <button type="button" onClick={() => bukaFormAnak()} className={`${BTN_BLUE} flex items-center gap-1.5`}>
                  <IconText name="plus">Tambah Anak</IconText>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPesanSimpan("Tersimpan ✓");
                    window.setTimeout(() => setPesanSimpan(""), 2500);
                  }}
                  className={`${BTN_GREEN} flex items-center gap-1.5`}
                >
                  <IconText name="save">Simpan</IconText>
                </button>
              </>
            }
          />
          <div className={CARD_CLASS}>
            <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] text-[#6f688a]">
              <LiveBadge />
              <span>Perubahan langsung terlihat di semua perangkat. Kelas lain tidak terpengaruh.</span>
              <span>· Hadir {hadirHariIni} dari {daftarAnak.length}</span>
              {pesanSimpan ? <span className="font-bold text-[#2a9d70]">{pesanSimpan}</span> : null}
            </div>
            <div className="divide-y divide-[#f1eef8]">
              {daftarAnak.length === 0 ? (
                <BarisKosong teks="Belum ada anak di kelas ini. Tambahkan anak terlebih dahulu." />
              ) : (
                daftarAnak.map((anak) => {
                  const status = statusAnak(anak.id, hariIni);
                  return (
                    <div key={anak.id} className="flex flex-wrap items-center gap-x-3 gap-y-2.5 py-3">
                      <Avatar jenisKelamin={anak.jenis_kelamin} />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-[#2b2440]">{anak.nama_lengkap}</div>
                        <div className="text-[11px] text-[#8a83a3]">{kelasSekarang?.nama ?? "-"}</div>
                      </div>
                      <div className="flex w-full gap-2 sm:w-auto sm:gap-1.5">
                        {(["H", "I", "S", "A"] as StatusHadir[]).map((kode) => (
                          <button
                            key={kode}
                            type="button"
                            aria-label={STATUS_LABEL[kode]}
                            onClick={() => tekanStatus(anak.id, kode)}
                            className={`h-11 flex-1 rounded-lg border text-sm font-extrabold transition sm:h-9 sm:w-9 sm:flex-none sm:text-xs ${
                              status === kode
                                ? "border-[#6a5bd6] bg-[#6a5bd6] text-white shadow-sm"
                                : "border-[#e6e3f1] bg-[#f7f6fb] text-[#5d5677] hover:bg-[#efecfa]"
                            }`}
                          >
                            {kode}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          <p className="mt-4 text-center text-[11px] text-[#8a83a3]">H = Hadir · I = Izin · S = Sakit · A = Alpa</p>
        </>
      );
    }

    if (menu === "rekap") {
      return (
        <>
          <JudulHalaman
            judul="Rekap Kehadiran"
            ikon="chart"
            subJudul={`Total kehadiran ${kelasSekarang?.nama ?? "kelas"} (semua hari tercatat)`}
            aksi={tombolEkspor(eksporRekap)}
          />
          <div className={`${CARD_CLASS} overflow-x-auto`}>
            <table className="w-full min-w-[300px] text-left text-xs sm:min-w-[620px]">
              <thead className="text-[#8a83a3]">
                <tr className="border-b border-[#f1eef8]">
                  <th className="pb-3 font-semibold">Nama</th>
                  <th className="pb-3 text-center font-semibold">H</th>
                  <th className="pb-3 text-center font-semibold">I</th>
                  <th className="pb-3 text-center font-semibold">S</th>
                  <th className="pb-3 text-center font-semibold">A</th>
                  <th className="pb-3 font-semibold">Kehadiran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f4f1fa]">
                {rekap.map((baris) => (
                  <tr key={baris.anak.id}>
                    <td className="py-3">
                      <span className="mr-2 hidden align-middle sm:inline-block" aria-hidden><Icon name="child" size={17} /></span>
                      <span className="font-bold text-[#2b2440]">{baris.anak.nama_lengkap}</span>
                    </td>
                    <td className="py-3 text-center font-semibold text-[#2b2440]">{baris.h}</td>
                    <td className="py-3 text-center font-semibold text-[#2b2440]">{baris.i}</td>
                    <td className="py-3 text-center font-semibold text-[#2b2440]">{baris.s}</td>
                    <td className="py-3 text-center font-semibold text-[#2b2440]">{baris.a}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-12 shrink-0 overflow-hidden rounded-full bg-[#efedf7] sm:w-40">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#34c48d] to-[#4f86f7]"
                            style={{ width: `${baris.persen}%` }}
                          />
                        </div>
                        <span className="font-bold text-[#2b2440]">{baris.persen}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rekap.length === 0 ? <BarisKosong teks="Belum ada anak di kelas ini." /> : null}
          </div>
        </>
      );
    }

    if (menu === "riwayat") {
      return (
        <>
          <JudulHalaman
            judul="Riwayat Absensi"
            ikon="calendar"
            subJudul={`Rekap absensi per tanggal · ${kelasSekarang?.nama ?? "kelas"}`}
            aksi={tombolEkspor(eksporRiwayat)}
          />
          <form
            className={`${CARD_CLASS} mb-4`}
            onSubmit={(event) => {
              event.preventDefault();
              terapkanFilter();
            }}
          >
            <div className="flex flex-wrap items-end gap-3">
              <label className="flex w-full flex-col gap-1 text-xs font-semibold text-[#4b4466] sm:w-auto">
                Dari tanggal
                <input
                  type="date"
                  className={`${INPUT_CLASS} w-full sm:w-44`}
                  value={filterDari}
                  max={filterSampai || undefined}
                  onChange={(e) => setFilterDari(e.target.value)}
                />
              </label>
              <label className="flex w-full flex-col gap-1 text-xs font-semibold text-[#4b4466] sm:w-auto">
                Sampai tanggal
                <input
                  type="date"
                  className={`${INPUT_CLASS} w-full sm:w-44`}
                  value={filterSampai}
                  min={filterDari || undefined}
                  onChange={(e) => setFilterSampai(e.target.value)}
                />
              </label>
              <button
                type="submit"
                disabled={rentangTerbalik || !filterBelumDiterapkan}
                className={`${BTN_GREEN} px-4 py-2.5 text-xs disabled:opacity-50`}
              >
                Tampilkan
              </button>
              <button
                type="button"
                disabled={!filterDari && !filterSampai && !filterAktif}
                onClick={resetFilter}
                className={`${BTN_WHITE} px-4 py-2.5 text-xs disabled:opacity-50`}
              >
                Reset filter
              </button>
            </div>
            <p className="mt-3 text-xs text-[#8a83a3]">
              {filterBelumDiterapkan && !rentangTerbalik
                ? "Pilih tanggal, lalu tekan Enter atau klik Tampilkan untuk menerapkan filter."
                : `Menampilkan ${daftarTanggal.length} dari ${jumlahSemuaTanggal} tanggal`}
            </p>
            {rentangTerbalik ? (
              <p className="mt-2 text-xs font-semibold text-[#d64b7b]">Tanggal “Dari” tidak boleh setelah “Sampai”.</p>
            ) : null}
          </form>
          <div className={`${CARD_CLASS} overflow-x-auto`}>
            <table className="w-full min-w-[300px] text-left text-xs sm:min-w-[560px]">
              <thead className="text-[#8a83a3]">
                <tr className="border-b border-[#f1eef8]">
                  <th className="pb-3 font-semibold">Tanggal</th>
                  <th className="pb-3 text-center font-semibold">H</th>
                  <th className="pb-3 text-center font-semibold">I</th>
                  <th className="pb-3 text-center font-semibold">S</th>
                  <th className="pb-3 text-center font-semibold">A</th>
                  <th className="pb-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f4f1fa]">
                {daftarTanggal.map((tanggal) => {
                  const catatan = db.absensi.filter((a) => a.tanggal === tanggal && daftarAnak.some((s) => s.id === a.siswa_id));
                  return (
                    <tr key={tanggal}>
                      <td className="py-3 font-semibold text-[#2b2440]">
                        <span className="sm:hidden">{formatTanggal(tanggal, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>
                        <span className="hidden sm:inline">{formatTanggalLengkap(tanggal)}</span>
                      </td>
                      {(["H", "I", "S", "A"] as StatusHadir[]).map((kode) => (
                        <td key={kode} className="py-3 text-center font-semibold text-[#2b2440]">
                          {catatan.filter((a) => a.status === kode).length}
                        </td>
                      ))}
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setDetailTanggal(tanggal)}
                          className={`${BTN_WHITE} px-3 py-1.5 text-[11px]`}
                        >
                          <span className="inline-flex items-center gap-1.5" aria-label="Lihat detail"><Icon name="eye" size={15} /><span className="hidden sm:inline">Lihat</span></span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {daftarTanggal.length === 0 ? (
              <BarisKosong teks={jumlahSemuaTanggal === 0 ? "Belum ada riwayat absensi." : "Tidak ada absensi pada rentang tanggal ini."} />
            ) : null}
          </div>

          {detailAktif ? (
            <div className={`${CARD_CLASS} mt-5`}>
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#2b2440]"><Icon name="clipboard" size={17} />Detail {formatTanggalLengkap(detailAktif)}</h2>
              <div className="mt-3 divide-y divide-[#f1eef8]">
                {daftarAnak.map((anak) => {
                  const status = statusAnak(anak.id, detailAktif);
                  return (
                    <div key={anak.id} className="flex items-center gap-3 py-2.5">
                      <Avatar jenisKelamin={anak.jenis_kelamin} />
                      <span className="flex-1 text-sm font-semibold text-[#2b2440]">{anak.nama_lengkap}</span>
                      <StatusPill status={status ? STATUS_LABEL[status] : "Belum diisi"} />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </>
      );
    }

    if (menu === "riwayat-rapor") {
      return (
        <RiwayatRapor db={db} daftarAnak={daftarAnak} kelasNama={kelasSekarang?.nama ?? "kelas"} tombolEkspor={tombolEkspor} bukaRapor={bukaRapor} />
      );
    }

    if (menu === "biodata") {
      return (
        <>
          <JudulHalaman
            judul="Biodata Anak"
            ikon="child"
            subJudul={`Data lengkap anak ${kelasSekarang?.nama ?? "kelas"} · ${daftarAnak.length} anak`}
            aksi={
              <>
                <button type="button" onClick={() => bukaFormAnak()} className={`${BTN_GREEN} flex items-center gap-1.5`}>
                  <IconText name="plus">Tambah Anak</IconText>
                </button>
                {tombolEkspor(eksporBiodata)}
              </>
            }
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {daftarAnak.map((anak) => (
              <div key={anak.id} className={`${CARD_CLASS} !p-4`}>
                <div className="flex items-center gap-2.5">
                  <Avatar jenisKelamin={anak.jenis_kelamin} besar />
                  <div>
                    <div className="text-sm font-extrabold text-[#2b2440]">{anak.nama_lengkap}</div>
                    <div className="text-[11px] text-[#8a83a3]">
                      {anak.jenis_kelamin} · {hitungUsia(anak.tanggal_lahir, tanggalAcuan)}
                    </div>
                  </div>
                </div>
                <div className="mt-4 space-y-2 text-[11px]">
                  <div className="flex justify-between gap-2 border-b border-[#f4f1fa] pb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[#8a83a3]"><Icon name="calendar" size={14} />Tanggal Lahir</span>
                    <span className="font-semibold text-[#2b2440]">{formatTanggal(anak.tanggal_lahir)}</span>
                  </div>
                  <div className="flex justify-between gap-2 border-b border-[#f4f1fa] pb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[#8a83a3]"><Icon name="users" size={14} />Orang Tua/Wali</span>
                    <span className="font-semibold text-[#2b2440]">{anak.nama_wali}</span>
                  </div>
                  <div className="flex justify-between gap-2 border-b border-[#f4f1fa] pb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[#8a83a3]"><Icon name="phone" size={14} />No. telepon ortu</span>
                    <span className="font-semibold text-[#2b2440]">{anak.no_telp_wali}</span>
                  </div>
                  <div className="flex justify-between gap-2 border-b border-[#f4f1fa] pb-1.5">
                    <span className="text-[#8a83a3]">Alamat</span>
                    <span className="text-right font-semibold text-[#2b2440]">{anak.alamat}</span>
                  </div>
                  <div className="flex justify-between gap-2 border-b border-[#f4f1fa] pb-1.5">
                    <span className="text-[#8a83a3]">Tanggal masuk</span>
                    <span className="font-semibold text-[#2b2440]">{formatTanggal(anak.tanggal_masuk)}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[#8a83a3]"><Icon name="heart" size={14} />Catatan kesehatan/alergi</span>
                    <span className="font-semibold text-[#2b2440]">{anak.catatan_kesehatan}</span>
                  </div>
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <button type="button" onClick={() => bukaFormAnak(anak)} className={`${BTN_WHITE} px-3 py-1.5 text-[11px]`}>
                    <IconText name="edit">Ubah</IconText>
                  </button>
                  <button type="button" onClick={() => bukaHapusAnak(anak)} className={`${BTN_PINK} px-3 py-1.5 text-[11px]`}>
                    <IconText name="trash">Hapus</IconText>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      );
    }

    const anakRapor = daftarAnak.find((s) => s.id === raporAnakId);
    return (
      <div className="print-area">
        <JudulHalaman
          judul="Rapor Semester"
          ikon="report"
          subJudul="Penilaian setiap anak"
          aksi={
            <>
              <select
                className={`${INPUT_CLASS} w-auto min-w-[150px]`}
                value={raporAnakId}
                onChange={(e) => setRaporSiswaId(e.target.value)}
                aria-label="Pilih anak"
              >
                {daftarAnak.map((anak) => (
                  <option key={anak.id} value={anak.id}>{anak.nama_lengkap}</option>
                ))}
              </select>
              <select
                className={`${INPUT_CLASS} w-auto min-w-[190px]`}
                value={semesterAktif}
                onChange={(e) => setSemesterId(e.target.value)}
                aria-label="Pilih semester"
              >
                {db.semester.map((smt) => (
                  <option key={smt.id} value={smt.id}>{smt.nama}</option>
                ))}
              </select>
              <button type="button" onClick={() => window.print()} className={`${BTN_PINK} flex items-center gap-1.5`}>
                <IconText name="print">Cetak PDF</IconText>
              </button>
            </>
          }
        />
        {anakRapor ? (
          <p className="mb-4 text-xs font-semibold text-[#6f688a]">
            {anakRapor.nama_lengkap} · {kelasSekarang?.nama ?? "-"}
          </p>
        ) : null}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {BIDANG.map((bidang) => {
            const daftarIndikator = indikator.filter((item) => item.bidang === bidang.id);
            const jumlah = daftarIndikator.filter((item) => centang.has(item.id)).length;
            const label = statusRapor(jumlah);
            return (
              <div key={bidang.id} className={`${CARD_CLASS} !p-4`} style={{ borderTop: `4px solid ${bidang.garis}` }}>
                <div className="text-[#5b52c7]" aria-hidden><Icon name={bidang.ikon} size={27} stroke={2.2} /></div>
                <h2 className="mt-2 text-sm font-extrabold text-[#2b2440]">{bidang.judul}</h2>
                <div className="mt-2">
                  <Pill warna={jumlah >= 4 ? "biru" : jumlah === 3 ? "hijau" : jumlah === 2 ? "oranye" : "merah"}>
                    {label}
                  </Pill>
                </div>
                <div className="mt-4 space-y-2.5">
                  {daftarIndikator.map((item) => (
                    <label key={item.id} className="flex items-start gap-2.5 text-[11px] leading-snug text-[#4b4466]">
                      <input
                        type="checkbox"
                        className="mt-0.5 h-4 w-4 shrink-0 accent-[#6a5bd6]"
                        checked={centang.has(item.id)}
                        onChange={() =>
                          setCentang((sebelum) => {
                            const berikut = new Set(sebelum);
                            if (berikut.has(item.id)) berikut.delete(item.id);
                            else berikut.add(item.id);
                            return berikut;
                          })
                        }
                      />
                      <span>{item.deskripsi}</span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-5 rounded-2xl border border-[#f6e7ad] bg-[#fff8dd] p-5">
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#2b2440]"><Icon name="report" size={17} />Catatan Wali Kelas</h2>
          <textarea
            className={`${INPUT_CLASS} mt-3 min-h-[110px] resize-y bg-[#fffdf2]`}
            placeholder="Tulis perkembangan anak semester ini..."
            value={catatan}
            onChange={(e) => {
              setCatatan(e.target.value);
              setPesanRapor("");
            }}
          />
          <div className="mt-3 flex items-center justify-end gap-3">
            {pesanRapor ? <span className="text-xs font-bold text-[#2a9d70]">{pesanRapor}</span> : null}
            <button type="button" onClick={simpanRapor} className={BTN_GREEN}>Simpan Rapor</button>
          </div>
        </div>
        <span className="hidden">{raporSekarang?.id ?? ""}</span>
      </div>
    );
  }

function warnaPredikat(jumlah: number): "biru" | "hijau" | "oranye" | "merah" {
  if (jumlah >= 4) return "biru";
  if (jumlah === 3) return "hijau";
  if (jumlah === 2) return "oranye";
  return "merah";
}

function waktuSimpan(iso: string): string {
  return new Date(iso).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" });
}

// Daftar rapor semester yang sudah disimpan guru, beserta tampilan rapor (hanya baca).
function RiwayatRapor({
  db,
  daftarAnak,
  kelasNama,
  tombolEkspor,
  bukaRapor,
}: {
  db: Database;
  daftarAnak: Array<{ id: string; nama_lengkap: string }>;
  kelasNama: string;
  tombolEkspor: (handler: () => void) => ReactNode;
  bukaRapor: (siswaId: string, semesterId: string) => void;
}) {
  const [semesterFilter, setSemesterFilter] = useState("");
  const [raporDetail, setRaporDetail] = useState("");

  const namaAnak = new Map(daftarAnak.map((anak) => [anak.id, anak.nama_lengkap]));
  const namaSemester = new Map(db.semester.map((m) => [m.id, m.nama]));
  const daftar = db.rapor
    .filter((r) => namaAnak.has(r.siswa_id) && (!semesterFilter || r.semester_id === semesterFilter))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));

  function ringkas(raporId: string) {
    const nilai = new Map(db.rapor_nilai.filter((n) => n.rapor_id === raporId).map((n) => [n.indikator_id, n.tercapai]));
    const per = BIDANG.map((bidang) => {
      const butir = db.rapor_indikator.filter((i) => i.bidang === bidang.id);
      const jumlah = butir.filter((i) => nilai.get(i.id)).length;
      return { bidang, butir, jumlah, total: butir.length, label: statusRapor(jumlah) };
    });
    return { nilai, per };
  }

  function eksporCsv() {
    const baris = daftar.map((r) => {
      const { per } = ringkas(r.id);
      return [
        namaAnak.get(r.siswa_id) ?? "",
        kelasNama,
        namaSemester.get(r.semester_id) ?? "",
        ...per.map((p) => `${p.label} (${p.jumlah}/${p.total})`),
        r.catatan_wali_kelas,
        waktuSimpan(r.updated_at),
      ];
    });
    unduhCsv("riwayat-rapor.csv", ["Nama Anak", "Kelas", "Semester", ...BIDANG.map((b) => b.singkat), "Catatan Wali Kelas", "Terakhir Disimpan"], baris);
  }

  const rapor = db.rapor.find((r) => r.id === raporDetail && namaAnak.has(r.siswa_id));
  if (rapor) {
    const { nilai, per } = ringkas(rapor.id);
    return (
      <div className="print-area">
        <JudulHalaman
          judul="Riwayat Rapor"
          ikon="clipboard"
          subJudul={`${namaAnak.get(rapor.siswa_id) ?? "-"} · ${kelasNama} · ${namaSemester.get(rapor.semester_id) ?? "-"}`}
          aksi={
            <>
              <button type="button" onClick={() => setRaporDetail("")} className={`${BTN_WHITE} flex items-center gap-1.5`}>
                <IconText name="report">Kembali ke daftar</IconText>
              </button>
              <button type="button" onClick={() => bukaRapor(rapor.siswa_id, rapor.semester_id)} className={`${BTN_GREEN} flex items-center gap-1.5`}>
                <IconText name="edit">Ubah rapor</IconText>
              </button>
              <button type="button" onClick={() => window.print()} className={`${BTN_PINK} flex items-center gap-1.5`}>
                <IconText name="print">Cetak PDF</IconText>
              </button>
            </>
          }
        />
        <p className="mb-4 text-xs text-[#6f688a]">Terakhir disimpan {waktuSimpan(rapor.updated_at)}</p>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {per.map(({ bidang, butir, jumlah, label }) => (
            <div key={bidang.id} className={`${CARD_CLASS} !p-4`} style={{ borderTop: `4px solid ${bidang.garis}` }}>
              <div className="text-[#5b52c7]" aria-hidden><Icon name={bidang.ikon} size={27} /></div>
              <h2 className="mt-2 text-sm font-extrabold text-[#2b2440]">{bidang.judul}</h2>
              <div className="mt-2"><Pill warna={warnaPredikat(jumlah)}>{label}</Pill></div>
              <div className="mt-4 space-y-2.5">
                {butir.map((item) => (
                  <label key={item.id} className="flex items-start gap-2.5 text-[11px] leading-snug text-[#4b4466]">
                    <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-[#6a5bd6]" checked={Boolean(nilai.get(item.id))} readOnly disabled />
                    <span>{item.deskripsi}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className={`${CARD_CLASS} mt-4 !bg-[#fff8e1]`}>
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#2b2440]"><Icon name="report" size={17} />Catatan Wali Kelas</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#4b4466]">
            {rapor.catatan_wali_kelas.trim() ? rapor.catatan_wali_kelas : "Belum ada catatan dari wali kelas."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <JudulHalaman
        judul="Riwayat Rapor"
        ikon="clipboard"
        subJudul={`Rapor yang sudah disimpan · ${kelasNama}`}
        aksi={
          <>
            <select className={`${INPUT_CLASS} w-auto min-w-[190px]`} value={semesterFilter} onChange={(e) => setSemesterFilter(e.target.value)} aria-label="Filter semester">
              <option value="">Semua semester</option>
              {db.semester.map((m) => (
                <option key={m.id} value={m.id}>{m.nama}</option>
              ))}
            </select>
            {tombolEkspor(eksporCsv)}
          </>
        }
      />
      <div className="mb-4">
        <Pill warna="ungu">{daftar.length} rapor tersimpan</Pill>
      </div>
      <div className={`${CARD_CLASS} overflow-x-auto`}>
        <table className="w-full min-w-[700px] text-left text-xs">
          <thead className="text-[#8a83a3]">
            <tr className="border-b border-[#f1eef8]">
              <th className="pb-3 font-semibold">Nama</th>
              <th className="pb-3 font-semibold">Semester</th>
              {BIDANG.map((bidang) => (
                <th key={bidang.id} className="pb-3 font-semibold">{bidang.singkat}</th>
              ))}
              <th className="pb-3 font-semibold">Terakhir disimpan</th>
              <th className="pb-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f4f1fa]">
            {daftar.map((r) => {
              const { per } = ringkas(r.id);
              return (
                <tr key={r.id}>
                  <td className="py-3 pr-2">
                    <button type="button" onClick={() => setRaporDetail(r.id)} className="text-left font-bold text-[#2b2440] hover:text-[#6a5bd6]">
                      {namaAnak.get(r.siswa_id)}
                    </button>
                  </td>
                  <td className="py-3 pr-2 text-[#4b4466]">{namaSemester.get(r.semester_id) ?? "-"}</td>
                  {per.map((p) => (
                    <td key={p.bidang.id} className="py-3 pr-2">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <Pill warna={warnaPredikat(p.jumlah)}>{p.label}</Pill>
                        <span className="text-[10px] text-[#8a83a3]">{p.jumlah}/{p.total}</span>
                      </span>
                    </td>
                  ))}
                  <td className="py-3 pr-2 text-[11px] text-[#6f688a]">{waktuSimpan(r.updated_at)}</td>
                  <td className="py-3 text-right">
                    <button type="button" onClick={() => setRaporDetail(r.id)} className={`${BTN_WHITE} px-3 py-1.5 text-[11px]`}>
                      <IconText name="eye">Lihat</IconText>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {daftar.length === 0 ? (
          <BarisKosong teks={semesterFilter ? "Belum ada rapor tersimpan pada semester ini." : "Belum ada rapor yang disimpan. Rapor akan muncul di sini setelah Anda menekan Simpan Rapor di menu Rapor Semester."} />
        ) : null}
      </div>
    </>
  );
}
