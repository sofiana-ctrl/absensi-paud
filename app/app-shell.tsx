"use client";

import { startTransition, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Login } from "./login/login-form";
import { GuruFeature } from "./guru/guru-view";
import { AdminFeature } from "./admin/admin-view";
import {
  databaseKosong,
  formatTanggal,
  formatTanggalLengkap,
  hitungUsia,
  todayISO,
  unduhCsv,
  type Database,
  type JenisKelamin,
  type Profile,
  type Session,
  type Siswa,
  type StatusHadir,
} from "@/lib/data";
import OrnamenMainan from "./ornamen-mainan";
import { supabase } from "@/lib/supabase";
import { emailDariUsername } from "@/lib/akun";
import {
  buatGuru,
  hapusGuruDb,
  hapusSiswa,
  muatDatabase,
  muatProfil,
  petakanAbsensi,
  petakanSiswa,
  simpanAbsensi,
  simpanRaporDb,
  tambahSiswa,
  ubahGuru,
  ubahNamaKelas,
  ubahNamaSiswa,
  ubahSiswa,
} from "@/lib/api";
import {
  Icon,
  IconText,
  BTN_PINK,
  BTN_GREEN,
  BTN_WHITE,
  Field,
  INPUT_CLASS,
  Modal,
  Sidebar,
} from "./ui";

interface FormAnak {
  nama_lengkap: string;
  tanggal_lahir: string;
  nama_wali: string;
  no_telp_wali: string;
  jenis_kelamin: JenisKelamin;
  alamat: string;
}

interface FormGuru {
  nama: string;
  username: string;
  sandi: string;
  kelas_id: string;
}

const formAnakKosong: FormAnak = {
  nama_lengkap: "",
  tanggal_lahir: "",
  nama_wali: "",
  no_telp_wali: "",
  jenis_kelamin: "Perempuan",
  alamat: "",
};

const formGuruKosong: FormGuru = { nama: "", username: "", sandi: "", kelas_id: "" };

const GURU_MENUS = new Set(["dashboard", "absensi", "rekap", "riwayat", "biodata", "rapor", "riwayat-rapor"]);
const ADMIN_MENUS = new Set(["dashboard", "users", "kelas"]);

export default function AppShell() {
  const router = useRouter();
  const pathname = usePathname();
  const [db, setDb] = useState<Database>(() => databaseKosong());
  const [session, setSession] = useState<Session | null>(null);
  const menu = pathname.split("/")[2] || "dashboard";
  const [ready, setReady] = useState(false);
  const [hariIni, setHariIni] = useState("");
  const [tanggalAcuan, setTanggalAcuan] = useState("");

  const [pesanSimpan, setPesanSimpan] = useState("");
  const [modalAnak, setModalAnak] = useState(false);
  const [editSiswaId, setEditSiswaId] = useState<string | null>(null);
  const [formAnak, setFormAnak] = useState<FormAnak>(formAnakKosong);
  const [errorAnak, setErrorAnak] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);
  const [laciBuka, setLaciBuka] = useState(false);
  const [hapusAnak, setHapusAnak] = useState<{ id: string; nama: string } | null>(null);
  const [errorHapus, setErrorHapus] = useState("");

  // Laci menu (layar kecil): tutup dengan tombol Esc dan cegah halaman di belakangnya ikut tergulir.
  useEffect(() => {
    if (!laciBuka) return;
    const tutup = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLaciBuka(false);
    };
    const overflowAwal = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", tutup);
    return () => {
      window.removeEventListener("keydown", tutup);
      document.body.style.overflow = overflowAwal;
    };
  }, [laciBuka]);

  const [detailTanggal, setDetailTanggal] = useState("");
  const [filterDari, setFilterDari] = useState("");
  const [filterSampai, setFilterSampai] = useState("");
  // filterDari/filterSampai = isian kalender; rentangDari/rentangSampai = filter yang sudah diterapkan (Enter / Tampilkan)
  const [rentangDari, setRentangDari] = useState("");
  const [rentangSampai, setRentangSampai] = useState("");
  const [raporSiswaId, setRaporSiswaId] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [centang, setCentang] = useState<Set<string>>(new Set());
  const [catatan, setCatatan] = useState("");
  const [pesanRapor, setPesanRapor] = useState("");

  const [modalGuru, setModalGuru] = useState(false);
  const [editGuruId, setEditGuruId] = useState<string | null>(null);
  const [formGuru, setFormGuru] = useState<FormGuru>(formGuruKosong);
  const [errorGuru, setErrorGuru] = useState("");
  const [ubahNama, setUbahNama] = useState<{ jenis: "kelas" | "siswa"; id: string; nilai: string; error: string } | null>(null);
  const [sandiTerlihat, setSandiTerlihat] = useState<Set<string>>(new Set());

  useEffect(() => {
    let aktif = true;
    const hari = todayISO();

    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const user = data.session?.user;
        if (user) {
          const profilDb = await muatProfil(user.id);
          if (profilDb) {
            const isi = await muatDatabase();
            if (!aktif) return;
            startTransition(() => {
              setDb(isi);
              setSession({ profileId: profilDb.id, role: profilDb.role, kelasId: profilDb.kelas_id });
            });
          } else {
            await supabase.auth.signOut();
          }
        }
      } catch (error) {
        console.error("Gagal memulihkan sesi:", error);
      }
      if (!aktif) return;
      startTransition(() => {
        setHariIni(hari);
        setTanggalAcuan(hari);
        setReady(true);
      });
    })();

    const { data: langganan } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") startTransition(() => setSession(null));
    });
    return () => {
      aktif = false;
      langganan.subscription.unsubscribe();
    };
  }, []);

  // Realtime: perubahan absensi dan siswa (sudah disaring RLS) langsung tampil tanpa muat ulang.
  const sesiId = session?.profileId;
  useEffect(() => {
    if (!sesiId) return;
    const kanal = supabase
      .channel("absensi-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "absensi" }, (payload) => {
        if (payload.eventType === "DELETE") {
          const idHapus = (payload.old as { id?: string }).id;
          setDb((data) => ({ ...data, absensi: data.absensi.filter((a) => a.id !== idHapus) }));
          return;
        }
        const baris = petakanAbsensi(payload.new as Record<string, unknown>);
        setDb((data) => ({
          ...data,
          absensi: [
            ...data.absensi.filter((a) => a.id !== baris.id && !(a.siswa_id === baris.siswa_id && a.tanggal === baris.tanggal)),
            baris,
          ],
        }));
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "siswa" }, (payload) => {
        if (payload.eventType === "DELETE") {
          const idHapus = (payload.old as { id?: string }).id;
          setDb((data) => ({ ...data, siswa: data.siswa.filter((s) => s.id !== idHapus) }));
          return;
        }
        const baris = petakanSiswa(payload.new as Record<string, unknown>);
        setDb((data) => ({
          ...data,
          siswa: data.siswa.some((s) => s.id === baris.id)
            ? data.siswa.map((s) => (s.id === baris.id ? baris : s))
            : [...data.siswa, baris],
        }));
      })
      .subscribe();
    return () => {
      supabase.removeChannel(kanal);
    };
  }, [sesiId]);

  useEffect(() => {
    if (!ready) return;
    const anakId = raporSiswaId || db.siswa.find((s) => s.kelas_id === session?.kelasId && s.aktif)?.id || "";
    const semesterAktifId = semesterId || db.semester[0]?.id || "";
    const rapor = db.rapor.find((r) => r.siswa_id === anakId && r.semester_id === semesterAktifId);
    const nilai = new Set(db.rapor_nilai.filter((n) => n.rapor_id === rapor?.id && n.tercapai).map((n) => n.indikator_id));
    const catatanRapor = rapor?.catatan_wali_kelas ?? "";
    startTransition(() => {
      setCentang(nilai);
      setCatatan(catatanRapor);
    });
  }, [ready, raporSiswaId, semesterId, db.rapor, db.rapor_nilai, db.siswa, db.semester, session?.kelasId]);

  useEffect(() => {
    if (!ready) return;
    if (!session) {
      if (pathname !== "/login") router.replace("/login");
    } else if (pathname === "/login" || !pathname.startsWith(`/${session.role}`)) {
      router.replace(`/${session.role}/dashboard`);
    }
  }, [pathname, ready, router, session]);

  // Perubahan lokal pada state; penyimpanan ke Supabase dilakukan oleh fungsi masing-masing.
  function mutasi(ubah: (data: Database) => Database) {
    setDb(ubah);
  }

  async function segarkan() {
    try {
      setDb(await muatDatabase());
    } catch (error) {
      console.error("Gagal memuat ulang data:", error);
    }
  }

  async function keluar() {
    setLaciBuka(false);
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch (error) {
      console.error("Gagal keluar:", error);
    }
    // Pengalihan ke /login dilakukan oleh efek di atas begitu session kosong.
    setSession(null);
    setDb(databaseKosong());
    setRaporSiswaId("");
    setSemesterId("");
  }

  function navigasi(item: string) {
    if (!session) return;
    setLaciBuka(false);
    router.push(`/${session.role}/${item}`);
  }

  async function masuk(usernameInput: string, passwordInput: string, role: "guru" | "admin"): Promise<string | null> {
    const gagal = "Username atau sandi salah. Ulangi isian.";
    if (!usernameInput.trim() || !passwordInput) return gagal;
    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailDariUsername(usernameInput),
      password: passwordInput,
    });
    if (error || !data.user) return gagal;
    try {
      const profilDb = await muatProfil(data.user.id);
      if (!profilDb || profilDb.role !== role) {
        await supabase.auth.signOut();
        return gagal;
      }
      const isi = await muatDatabase();
      setDb(isi);
      setSession({ profileId: profilDb.id, role: profilDb.role, kelasId: profilDb.kelas_id });
      router.replace(`/${profilDb.role}/dashboard`);
      return null;
    } catch {
      await supabase.auth.signOut();
      return "Gagal memuat data. Periksa koneksi lalu coba lagi.";
    }
  }

  const profil = session ? db.profiles.find((p) => p.id === session.profileId) ?? null : null;

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#3b82f6_0%,#6d5ce7_50%,#ec4899_100%)]">
        <div className="text-sm font-semibold text-white/90">Memuat KB Harapan Bangsa…</div>
      </div>
    );
  }

  if (!session || !profil) return <Login onLogin={masuk} />;

  const allowedMenus = session.role === "guru" ? GURU_MENUS : ADMIN_MENUS;
  if (!allowedMenus.has(menu)) return null;

  const kelasSekarang = db.kelas.find((k) => k.id === session.kelasId);
  const daftarAnak = db.siswa.filter((s) => s.kelas_id === session.kelasId && s.aktif);

  function statusAnak(siswaId: string, tanggal: string): StatusHadir | null {
    return db.absensi.find((a) => a.siswa_id === siswaId && a.tanggal === tanggal)?.status ?? null;
  }

  function tekanStatus(siswaId: string, status: StatusHadir) {
    if (!session) return;
    const tanggal = hariIni;
    const guruId = session.profileId;
    // Tampilkan langsung (optimistis), lalu simpan ke Supabase.
    mutasi((data) => {
      const ada = data.absensi.find((a) => a.siswa_id === siswaId && a.tanggal === tanggal);
      const waktu = new Date().toISOString();
      if (ada) {
        return { ...data, absensi: data.absensi.map((a) => (a.id === ada.id ? { ...a, status, dicatat_oleh: guruId, updated_at: waktu } : a)) };
      }
      return {
        ...data,
        absensi: [...data.absensi, { id: `sementara-${siswaId}-${tanggal}`, siswa_id: siswaId, tanggal, status, dicatat_oleh: guruId, updated_at: waktu }],
      };
    });
    setPesanSimpan("");
    simpanAbsensi(siswaId, tanggal, status, guruId)
      .then((baris) =>
        mutasi((data) => ({
          ...data,
          absensi: [...data.absensi.filter((a) => !(a.siswa_id === siswaId && a.tanggal === tanggal)), baris],
        })),
      )
      .catch((error: Error) => {
        setPesanSimpan(`Gagal menyimpan: ${error.message}`);
        void segarkan();
      });
  }

  function bukaFormAnak(siswa?: Siswa) {
    setErrorAnak("");
    setEditSiswaId(siswa?.id ?? null);
    setFormAnak(
      siswa
        ? {
            nama_lengkap: siswa.nama_lengkap,
            tanggal_lahir: siswa.tanggal_lahir,
            nama_wali: siswa.nama_wali,
            no_telp_wali: siswa.no_telp_wali,
            jenis_kelamin: siswa.jenis_kelamin,
            alamat: siswa.alamat,
          }
        : formAnakKosong,
    );
    setModalAnak(true);
  }

  async function simpanAnak() {
    if (!session || !kelasSekarang) return;
    if (!formAnak.nama_lengkap.trim()) {
      setErrorAnak("Nama wajib diisi, ulangi isian.");
      return;
    }
    setMenyimpan(true);
    try {
      if (editSiswaId) {
        const baru = await ubahSiswa(editSiswaId, formAnak);
        mutasi((data) => ({ ...data, siswa: data.siswa.map((s) => (s.id === baru.id ? baru : s)) }));
      } else {
        const baru = await tambahSiswa(kelasSekarang.id, hariIni, formAnak);
        mutasi((data) => ({ ...data, siswa: data.siswa.some((s) => s.id === baru.id) ? data.siswa : [...data.siswa, baru] }));
      }
      setModalAnak(false);
    } catch (error) {
      setErrorAnak(`Gagal menyimpan: ${(error as Error).message}`);
    } finally {
      setMenyimpan(false);
    }
  }

  const rekap = daftarAnak.map((anak) => {
    const catatan = db.absensi.filter((a) => a.siswa_id === anak.id);
    const hitung = (status: StatusHadir) => catatan.filter((a) => a.status === status).length;
    const h = hitung("H");
    const i = hitung("I");
    const s = hitung("S");
    const a = hitung("A");
    const total = h + i + s + a;
    return { anak, h, i, s, a, persen: total === 0 ? 0 : Math.round((h / total) * 100) };
  });

  const semuaTanggal = Array.from(
    new Set(
      db.absensi
        .filter((a) => daftarAnak.some((s) => s.id === a.siswa_id))
        .map((a) => a.tanggal),
    ),
  ).sort().reverse();

  // Filter rentang tanggal untuk Riwayat Absensi (format ISO, jadi bisa dibandingkan sebagai teks).
  const rentangTerbalik = Boolean(filterDari && filterSampai && filterDari > filterSampai);
  const daftarTanggal = semuaTanggal.filter((tanggal) => (!rentangDari || tanggal >= rentangDari) && (!rentangSampai || tanggal <= rentangSampai));
  const filterBelumDiterapkan = filterDari !== rentangDari || filterSampai !== rentangSampai;
  const filterAktif = Boolean(rentangDari || rentangSampai);

  function terapkanFilter() {
    if (rentangTerbalik) return;
    setRentangDari(filterDari);
    setRentangSampai(filterSampai);
  }

  function resetFilter() {
    setFilterDari("");
    setFilterSampai("");
    setRentangDari("");
    setRentangSampai("");
  }
  const jumlahSemuaTanggal = semuaTanggal.length;

  const detailAktif = daftarTanggal.includes(detailTanggal) ? detailTanggal : daftarTanggal[0] || "";
  const raporAnakId = raporSiswaId || daftarAnak[0]?.id || "";
  const semesterAktif = semesterId || db.semester[0]?.id || "";

  function eksporRekap() {
    unduhCsv(
      `rekap-kehadiran-${kelasSekarang?.nama ?? "kelas"}-${hariIni}.csv`,
      ["Nama", "H", "I", "S", "A", "Kehadiran"],
      rekap.map((r) => [r.anak.nama_lengkap, r.h, r.i, r.s, r.a, `${r.persen}%`]),
    );
  }

  function eksporRiwayat() {
    unduhCsv(
      `riwayat-absensi-${kelasSekarang?.nama ?? "kelas"}-${hariIni}.csv`,
      ["Tanggal", "H", "I", "S", "A"],
      daftarTanggal.map((tanggal) => {
        const catatan = db.absensi.filter((a) => a.tanggal === tanggal && daftarAnak.some((s) => s.id === a.siswa_id));
        return [
          formatTanggalLengkap(tanggal),
          catatan.filter((a) => a.status === "H").length,
          catatan.filter((a) => a.status === "I").length,
          catatan.filter((a) => a.status === "S").length,
          catatan.filter((a) => a.status === "A").length,
        ];
      }),
    );
  }

  function eksporBiodata() {
    unduhCsv(
      `biodata-anak-${kelasSekarang?.nama ?? "kelas"}-${hariIni}.csv`,
      ["Nama", "Jenis Kelamin", "Tanggal Lahir", "Usia", "Orang Tua/Wali", "No. Telepon Orang Tua", "Alamat", "Tanggal Masuk", "Catatan Kesehatan/Alergi"],
      daftarAnak.map((s) => [
        s.nama_lengkap,
        s.jenis_kelamin,
        formatTanggal(s.tanggal_lahir),
        hitungUsia(s.tanggal_lahir, tanggalAcuan),
        s.nama_wali,
        s.no_telp_wali,
        s.alamat,
        formatTanggal(s.tanggal_masuk),
        s.catatan_kesehatan,
      ]),
    );
  }

  const indikator = db.rapor_indikator;
  const raporSekarang = db.rapor.find((r) => r.siswa_id === raporAnakId && r.semester_id === semesterAktif);

  async function simpanRapor() {
    if (!session || !raporAnakId || !semesterAktif) return;
    try {
      const { rapor, nilai } = await simpanRaporDb({
        siswaId: raporAnakId,
        semesterId: semesterAktif,
        catatan,
        guruId: session.profileId,
        indikatorIds: indikator.map((item) => item.id),
        tercapai: centang,
      });
      mutasi((data) => ({
        ...data,
        rapor: [...data.rapor.filter((r) => r.id !== rapor.id), rapor],
        rapor_nilai: [...data.rapor_nilai.filter((n) => n.rapor_id !== rapor.id), ...nilai],
      }));
      setPesanRapor("Rapor tersimpan ✓");
    } catch (error) {
      setPesanRapor(`Gagal menyimpan rapor: ${(error as Error).message}`);
    }
  }

  function bukaFormGuru(profile?: Profile) {
    setErrorGuru("");
    setEditGuruId(profile?.id ?? null);
    const kelasAwal = db.kelas[0]?.id ?? "";
    setFormGuru(
      profile
        ? { nama: profile.nama, username: profile.username, sandi: "", kelas_id: profile.kelas_id ?? kelasAwal }
        : { ...formGuruKosong, kelas_id: kelasAwal },
    );
    setModalGuru(true);
  }

  async function simpanGuru() {
    const baru = !editGuruId;
    if (!formGuru.nama.trim() || !formGuru.username.trim() || (baru && !formGuru.sandi)) {
      setErrorGuru(baru ? "Nama, username, dan sandi wajib diisi." : "Nama dan username wajib diisi.");
      return;
    }
    if (formGuru.sandi && formGuru.sandi.length < 6) {
      setErrorGuru("Sandi minimal 6 karakter.");
      return;
    }
    const username = formGuru.username.trim().toLocaleLowerCase();
    const bentrok = db.profiles.some((p) => p.username.toLocaleLowerCase() === username && p.id !== editGuruId);
    if (bentrok) {
      setErrorGuru("Username sudah digunakan.");
      return;
    }
    setMenyimpan(true);
    try {
      const isi = { nama: formGuru.nama.trim(), username, sandi: formGuru.sandi, kelas_id: formGuru.kelas_id };
      if (editGuruId) await ubahGuru(editGuruId, isi);
      else await buatGuru(isi);
      await segarkan();
      setModalGuru(false);
    } catch (error) {
      setErrorGuru((error as Error).message);
    } finally {
      setMenyimpan(false);
    }
  }

  function bukaUbahNama(jenis: "kelas" | "siswa", id: string, nilai: string) {
    setUbahNama({ jenis, id, nilai, error: "" });
  }

  async function simpanNama() {
    if (!ubahNama) return;
    const nilai = ubahNama.nilai.trim();
    if (!nilai) {
      setUbahNama({ ...ubahNama, error: "Nama wajib diisi." });
      return;
    }
    setMenyimpan(true);
    try {
      if (ubahNama.jenis === "kelas") {
        await ubahNamaKelas(ubahNama.id, nilai);
        mutasi((data) => ({ ...data, kelas: data.kelas.map((k) => (k.id === ubahNama.id ? { ...k, nama: nilai } : k)) }));
      } else {
        await ubahNamaSiswa(ubahNama.id, nilai);
        mutasi((data) => ({ ...data, siswa: data.siswa.map((s) => (s.id === ubahNama.id ? { ...s, nama_lengkap: nilai } : s)) }));
      }
      setUbahNama(null);
    } catch (error) {
      setUbahNama((sebelum) => (sebelum ? { ...sebelum, error: `Gagal menyimpan: ${(error as Error).message}` } : sebelum));
    } finally {
      setMenyimpan(false);
    }
  }

  function bukaHapusAnak(anak: { id: string; nama_lengkap: string }) {
    setErrorHapus("");
    setHapusAnak({ id: anak.id, nama: anak.nama_lengkap });
  }

  async function konfirmasiHapusAnak() {
    if (!hapusAnak) return;
    const id = hapusAnak.id;
    setMenyimpan(true);
    setErrorHapus("");
    try {
      await hapusSiswa(id);
      const idRapor = new Set(db.rapor.filter((r) => r.siswa_id === id).map((r) => r.id));
      mutasi((data) => ({
        ...data,
        siswa: data.siswa.filter((s) => s.id !== id),
        absensi: data.absensi.filter((a) => a.siswa_id !== id),
        rapor: data.rapor.filter((r) => r.siswa_id !== id),
        rapor_nilai: data.rapor_nilai.filter((n) => !idRapor.has(n.rapor_id)),
      }));
      if (raporSiswaId === id) setRaporSiswaId("");
      setHapusAnak(null);
    } catch (error) {
      setErrorHapus(`Gagal menghapus: ${(error as Error).message}`);
    } finally {
      setMenyimpan(false);
    }
  }

  // Dari Riwayat Rapor: buka rapor anak dan semester tersebut di menu Rapor Semester.
  function bukaRapor(siswaId: string, idSemester: string) {
    setRaporSiswaId(siswaId);
    setSemesterId(idSemester);
    navigasi("rapor");
  }

  async function hapusGuru(id: string) {
    if (!window.confirm("Hapus akun guru ini?")) return;
    try {
      await hapusGuruDb(id);
      mutasi((data) => ({ ...data, profiles: data.profiles.filter((p) => p.id !== id) }));
    } catch (error) {
      window.alert(`Gagal menghapus: ${(error as Error).message}`);
    }
  }

  function tombolEkspor(handler: () => void) {
    return (
      <button type="button" onClick={handler} className={`${BTN_WHITE} flex items-center gap-1.5`}>
        <IconText name="download">CSV</IconText>
      </button>
    );
  }

  const featureContext = { db, menu, profil, kelasSekarang, daftarAnak, hariIni, statusAnak, tekanStatus, bukaFormAnak, pesanSimpan, setPesanSimpan, tombolEkspor, eksporRekap, eksporRiwayat, eksporBiodata, rekap, daftarTanggal, jumlahSemuaTanggal, filterDari, setFilterDari, filterSampai, setFilterSampai, rentangTerbalik, terapkanFilter, resetFilter, filterBelumDiterapkan, filterAktif, detailAktif, setDetailTanggal, tanggalAcuan, raporAnakId, setRaporSiswaId, semesterAktif, setSemesterId, indikator, centang, setCentang, catatan, setCatatan, pesanRapor, setPesanRapor, simpanRapor, raporSekarang, sandiTerlihat, setSandiTerlihat, bukaFormGuru, hapusGuru, bukaUbahNama, bukaHapusAnak, bukaRapor };

  return (
    <div className="relative flex min-h-screen bg-[#f5f3ff]">
      <OrnamenMainan />
      <Sidebar
        role={session.role}
        nama={profil.nama}
        subJudul={session.role === "admin" ? "Administrator" : `Guru ${kelasSekarang?.nama ?? ""}`}
        aktif={menu}
        onNavigasi={navigasi}
        onKeluar={keluar}
      />
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 bg-gradient-to-r from-[#3b82f6] to-[#7c4ddb] px-4 py-2.5 text-white shadow-md lg:hidden">
          <button
            type="button"
            aria-label="Buka menu"
            onClick={() => setLaciBuka(true)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 transition hover:bg-white/25"
          >
            <Icon name="menu" size={22} />
          </button>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-sm font-extrabold">KB Harapan Bangsa</div>
            <div className="truncate text-[11px] text-white/80">{profil.nama}</div>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 sm:p-6">{session.role === "guru" ? <GuruFeature context={featureContext} /> : <AdminFeature context={featureContext} />}</main>
      </div>

      {laciBuka ? (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <Sidebar
            laci
            role={session.role}
            nama={profil.nama}
            subJudul={session.role === "admin" ? "Administrator" : `Guru ${kelasSekarang?.nama ?? ""}`}
            aktif={menu}
            onNavigasi={navigasi}
            onKeluar={keluar}
          />
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setLaciBuka(false)}
            className="flex-1 bg-[#1d1733]/55 backdrop-blur-[2px]"
          />
        </div>
      ) : null}

      {modalAnak ? (
        <Modal
          judul={editSiswaId ? <IconText name="edit">Ubah Biodata Anak</IconText> : <IconText name="child">Tambah Anak Baru</IconText>}
          onTutup={() => setModalAnak(false)}
        >
          <Field label="Nama Lengkap Anak">
            <input
              className={INPUT_CLASS}
              placeholder="contoh: Aira Putri"
              value={formAnak.nama_lengkap}
              onChange={(e) => {
                setFormAnak({ ...formAnak, nama_lengkap: e.target.value });
                setErrorAnak("");
              }}
            />
          </Field>
          <Field label="Tanggal Lahir">
            <input
              type="date"
              className={INPUT_CLASS}
              value={formAnak.tanggal_lahir}
              onChange={(e) => setFormAnak({ ...formAnak, tanggal_lahir: e.target.value })}
            />
          </Field>
          <Field label="Nama Orang Tua / Wali">
            <input
              className={INPUT_CLASS}
              placeholder="contoh: Ibu Rika"
              value={formAnak.nama_wali}
              onChange={(e) => setFormAnak({ ...formAnak, nama_wali: e.target.value })}
            />
          </Field>
          <Field label="No. Telepon Orang Tua">
            <input
              className={INPUT_CLASS}
              placeholder="contoh: 0812-3456-7890"
              value={formAnak.no_telp_wali}
              onChange={(e) => setFormAnak({ ...formAnak, no_telp_wali: e.target.value })}
            />
          </Field>
          <Field label="Jenis Kelamin">
            <select
              className={INPUT_CLASS}
              value={formAnak.jenis_kelamin}
              onChange={(e) => setFormAnak({ ...formAnak, jenis_kelamin: e.target.value as JenisKelamin })}
            >
              <option value="Perempuan">Perempuan</option>
              <option value="Laki-laki">Laki-laki</option>
            </select>
          </Field>
          <Field label="Alamat">
            <input
              className={INPUT_CLASS}
              placeholder="contoh: Jl. Melati No. 5"
              value={formAnak.alamat}
              onChange={(e) => setFormAnak({ ...formAnak, alamat: e.target.value })}
            />
          </Field>
          <Field label="Kelompok">
            <input className={`${INPUT_CLASS} bg-[#efedf7] text-[#6f688a]`} value={kelasSekarang?.nama ?? ""} readOnly />
          </Field>
          <div className="rounded-xl bg-[#eef4ff] p-3 text-[11px] leading-relaxed text-[#3b6ac9]">
            Anak baru yang bergabung langsung masuk ke kelas guru yang login. Data ini juga muncul di Absensi dan Rapor Semester.
          </div>
          {errorAnak ? <p className="mt-2 text-xs font-semibold text-[#d64b7b]">{errorAnak}</p> : null}
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setModalAnak(false)} className={BTN_WHITE}>Batal</button>
            <button type="button" onClick={simpanAnak} disabled={menyimpan} className={BTN_GREEN}>
              {editSiswaId ? "Simpan Perubahan" : "Simpan Anak"}
            </button>
          </div>
        </Modal>
      ) : null}

      {hapusAnak ? (
        <Modal judul={<IconText name="trash">Hapus Anak</IconText>} onTutup={() => setHapusAnak(null)}>
          <p className="text-sm leading-relaxed text-[#4b4466]">
            Hapus <span className="font-extrabold text-[#2b2440]">{hapusAnak.nama}</span> dari daftar? Data berikut ikut terhapus permanen dan tidak bisa dikembalikan:
          </p>
          <ul className="mt-3 space-y-1 rounded-xl bg-[#fff1f5] px-4 py-3 text-xs text-[#a3335a]">
            <li>Biodata anak</li>
            <li>{db.absensi.filter((a) => a.siswa_id === hapusAnak.id).length} catatan absensi</li>
            <li>{db.rapor.filter((r) => r.siswa_id === hapusAnak.id).length} rapor semester</li>
          </ul>
          {errorHapus ? <p className="mt-3 text-xs font-semibold text-[#d64b7b]">{errorHapus}</p> : null}
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setHapusAnak(null)} className={BTN_WHITE}>Batal</button>
            <button type="button" onClick={konfirmasiHapusAnak} disabled={menyimpan} className={BTN_PINK}>{menyimpan ? "Menghapus…" : "Ya, hapus"}</button>
          </div>
        </Modal>
      ) : null}

      {ubahNama ? (
        <Modal
          judul={<IconText name="edit">{ubahNama.jenis === "kelas" ? "Ubah Nama Kelas" : "Ubah Nama Anak"}</IconText>}
          onTutup={() => setUbahNama(null)}
        >
          <Field label={ubahNama.jenis === "kelas" ? "Nama kelas" : "Nama lengkap anak"}>
            <input
              className={INPUT_CLASS}
              autoFocus
              value={ubahNama.nilai}
              onChange={(e) => setUbahNama({ ...ubahNama, nilai: e.target.value, error: "" })}
              onKeyDown={(e) => {
                if (e.key === "Enter") void simpanNama();
              }}
            />
          </Field>
          {ubahNama.error ? <p className="mt-1 text-xs font-semibold text-[#d64b7b]">{ubahNama.error}</p> : null}
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setUbahNama(null)} className={BTN_WHITE}>Batal</button>
            <button type="button" onClick={simpanNama} disabled={menyimpan} className={BTN_GREEN}>{menyimpan ? "Menyimpan…" : "Simpan"}</button>
          </div>
        </Modal>
      ) : null}

      {modalGuru ? (
        <Modal judul={editGuruId ? <IconText name="edit">Ubah Guru</IconText> : <IconText name="plus">Tambah Guru</IconText>} onTutup={() => setModalGuru(false)}>
          <Field label="Nama">
            <input
              className={INPUT_CLASS}
              placeholder="contoh: Bu Sari"
              value={formGuru.nama}
              onChange={(e) => setFormGuru({ ...formGuru, nama: e.target.value })}
            />
          </Field>
          <Field label="Username">
            <input
              className={INPUT_CLASS}
              placeholder="contoh: sari"
              value={formGuru.username}
              onChange={(e) => setFormGuru({ ...formGuru, username: e.target.value })}
            />
          </Field>
          <Field label="Sandi">
            <div className="relative">
              <input
                type={sandiTerlihat.has("form") ? "text" : "password"}
                className={`${INPUT_CLASS} pr-11`}
                placeholder={editGuruId ? "Kosongkan jika tidak diubah" : "Minimal 6 karakter"}
                value={formGuru.sandi}
                onChange={(e) => setFormGuru({ ...formGuru, sandi: e.target.value })}
              />
              <button
                type="button"
                aria-label="Tampilkan sandi"
                onClick={() =>
                  setSandiTerlihat((sebelum) => {
                    const berikut = new Set(sebelum);
                    if (berikut.has("form")) berikut.delete("form");
                    else berikut.add("form");
                    return berikut;
                  })
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-base leading-none"
              >
                <Icon name="eye" size={17} />
              </button>
            </div>
          </Field>
          <Field label="Kelas">
            <select
              className={INPUT_CLASS}
              value={formGuru.kelas_id}
              onChange={(e) => setFormGuru({ ...formGuru, kelas_id: e.target.value })}
            >
              {db.kelas.map((kelas) => (
                <option key={kelas.id} value={kelas.id}>{kelas.nama}</option>
              ))}
            </select>
          </Field>
          {errorGuru ? <p className="mt-1 text-xs font-semibold text-[#d64b7b]">{errorGuru}</p> : null}
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setModalGuru(false)} className={BTN_WHITE}>Batal</button>
            <button type="button" onClick={simpanGuru} disabled={menyimpan} className={BTN_GREEN}>{menyimpan ? "Menyimpan…" : "Simpan"}</button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
