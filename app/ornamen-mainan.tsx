import type { CSSProperties, ReactNode } from "react";

// Ornamen latar bertema mainan anak. Murni SVG (tanpa gambar eksternal), tidak bisa diklik,
// dan disembunyikan dari pembaca layar. Dipasang di belakang konten oleh AppShell dan halaman login.

type Posisi = { konten: string; login: string };
type Item = { id: string; ukuran: Posisi; rot: number; tunda: number; gambar: ReactNode; hp?: boolean };

function Balon({ x, y, w, h, warna }: { x: number; y: number; w: number; h: number; warna: string }) {
  return (
    <svg x={x} y={y} width={w} height={h} viewBox="0 0 60 100">
      <path d="M30 6C48 6 56 22 54 38C52 52 40 62 30 63C20 62 8 52 6 38C4 22 12 6 30 6Z" fill={warna} />
      <path d="M26 63L30 70L34 63Z" fill={warna} />
      <ellipse cx="20" cy="26" rx="5" ry="9" fill="#fff" fillOpacity=".45" transform="rotate(20 20 26)" />
      <path d="M30 70C22 80 38 88 30 100" fill="none" stroke="#b9b1d8" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const TrioBalon = (
  <svg viewBox="0 0 150 115" className="h-full w-full">
    <Balon x={0} y={18} w={52} h={87} warna="#ff8fc0" />
    <Balon x={46} y={0} w={58} h={97} warna="#ffd166" />
    <Balon x={98} y={24} w={50} h={83} warna="#7aa7ff" />
  </svg>
);

const Bintang = (
  <svg viewBox="0 0 100 100" className="h-full w-full">
    <polygon
      points="50,8 61,38 93,40 68,60 77,92 50,74 23,92 32,60 7,40 39,38"
      fill="#ffd166"
      stroke="#ffc233"
      strokeWidth="4"
      strokeLinejoin="round"
    />
    <circle cx="44" cy="40" r="4" fill="#fff" fillOpacity=".6" />
  </svg>
);

function Balok({ x, y, r, warna, huruf }: { x: number; y: number; r: number; warna: string; huruf: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r} 40 40)`}>
      <rect width="80" height="80" rx="12" fill={warna} />
      <rect x="6" y="6" width="68" height="68" rx="8" fill="#fff" fillOpacity=".28" />
      <text x="40" y="58" textAnchor="middle" fontSize="48" fontWeight="800" fill="#fff" fontFamily="Arial, Helvetica, sans-serif">
        {huruf}
      </text>
    </g>
  );
}

const BalokTumpuk = (
  <svg viewBox="0 0 172 156" className="h-full w-full">
    <Balok x={0} y={74} r={0} warna="#ff8fc0" huruf="A" />
    <Balok x={90} y={74} r={0} warna="#7aa7ff" huruf="B" />
    <Balok x={42} y={0} r={-8} warna="#ffb36b" huruf="C" />
  </svg>
);

const Roket = (
  <svg viewBox="0 0 60 110" className="h-full w-full">
    <path d="M30 4C46 22 48 52 44 80H16C12 52 14 22 30 4Z" fill="#fff" stroke="#d9d3f2" strokeWidth="2" />
    <path d="M30 4C37 12 41 21 43 30H17C19 21 23 12 30 4Z" fill="#ff7a8a" />
    <circle cx="30" cy="48" r="8" fill="#7aa7ff" stroke="#fff" strokeWidth="3" />
    <path d="M16 62L4 88L16 80Z" fill="#ff7a8a" />
    <path d="M44 62L56 88L44 80Z" fill="#ff7a8a" />
    <path d="M21 82Q30 108 39 82Z" fill="#ffb36b" />
    <path d="M25 82Q30 98 35 82Z" fill="#ffe08a" />
  </svg>
);

const Beruang = (
  <svg viewBox="0 0 100 100" className="h-full w-full">
    <circle cx="22" cy="24" r="14" fill="#d9a066" />
    <circle cx="22" cy="24" r="7" fill="#f3cf9f" />
    <circle cx="78" cy="24" r="14" fill="#d9a066" />
    <circle cx="78" cy="24" r="7" fill="#f3cf9f" />
    <circle cx="50" cy="55" r="37" fill="#d9a066" />
    <ellipse cx="50" cy="68" rx="17" ry="13" fill="#f3cf9f" />
    <ellipse cx="50" cy="61" rx="6" ry="4.5" fill="#5b3f2a" />
    <circle cx="36" cy="46" r="4" fill="#5b3f2a" />
    <circle cx="64" cy="46" r="4" fill="#5b3f2a" />
    <path d="M50 65V71M50 71Q44 77 39 72M50 71Q56 77 61 72" fill="none" stroke="#5b3f2a" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="27" cy="62" r="5" fill="#ff8fa3" fillOpacity=".45" />
    <circle cx="73" cy="62" r="5" fill="#ff8fa3" fillOpacity=".45" />
  </svg>
);

const Bebek = (
  <svg viewBox="0 0 112 100" className="h-full w-full">
    <path d="M6 40Q14 36 24 48Q14 56 6 40Z" fill="#ffc233" />
    <ellipse cx="52" cy="68" rx="40" ry="27" fill="#ffd84d" />
    <circle cx="78" cy="34" r="23" fill="#ffd84d" />
    <path d="M96 32Q112 34 110 42Q104 48 94 44Z" fill="#ff9f43" />
    <circle cx="84" cy="28" r="3.4" fill="#2b2440" />
    <path d="M30 66Q46 50 66 68Q48 82 30 66Z" fill="#ffc233" />
  </svg>
);

const Bola = (
  <svg viewBox="0 0 100 100" className="h-full w-full">
    <path d="M50 50L50 10A40 40 0 0 1 84.64 30Z" fill="#ff7a8a" />
    <path d="M50 50L84.64 30A40 40 0 0 1 84.64 70Z" fill="#ffd166" />
    <path d="M50 50L84.64 70A40 40 0 0 1 50 90Z" fill="#7aa7ff" />
    <path d="M50 50L50 90A40 40 0 0 1 15.36 70Z" fill="#7ee0b5" />
    <path d="M50 50L15.36 70A40 40 0 0 1 15.36 30Z" fill="#ff8fc0" />
    <path d="M50 50L15.36 30A40 40 0 0 1 50 10Z" fill="#a99bff" />
    <circle cx="50" cy="50" r="6" fill="#fff" />
    <ellipse cx="36" cy="26" rx="7" ry="4" fill="#fff" fillOpacity=".55" transform="rotate(-30 36 26)" />
  </svg>
);

const Layangan = (
  <svg viewBox="0 0 70 130" className="h-full w-full">
    <polygon points="35,4 8,36 35,36" fill="#ff8fc0" />
    <polygon points="35,4 62,36 35,36" fill="#ffd166" />
    <polygon points="8,36 35,78 35,36" fill="#7aa7ff" />
    <polygon points="62,36 35,78 35,36" fill="#7ee0b5" />
    <path d="M35 4V78M8 36H62" stroke="#fff" strokeOpacity=".7" strokeWidth="2" />
    <path d="M35 78C25 90 45 98 35 108C28 116 40 120 35 128" fill="none" stroke="#b9b1d8" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="33" cy="92" rx="6" ry="3.5" fill="#ff8fc0" />
    <ellipse cx="38" cy="110" rx="6" ry="3.5" fill="#ffd166" />
  </svg>
);

const Awan = (
  <svg viewBox="0 0 120 64" className="h-full w-full">
    <g fill="#e6e1fb" stroke="#e6e1fb" strokeWidth="6">
      <circle cx="34" cy="38" r="18" />
      <circle cx="60" cy="28" r="24" />
      <circle cx="88" cy="38" r="18" />
      <rect x="34" y="38" width="54" height="18" />
    </g>
    <g fill="#fff">
      <circle cx="34" cy="38" r="18" />
      <circle cx="60" cy="28" r="24" />
      <circle cx="88" cy="38" r="18" />
      <rect x="34" y="38" width="54" height="18" />
    </g>
  </svg>
);

// Posisi memakai persen/tepi layar agar tetap terlihat di area kosong dan mengintip dari balik kartu.
const DAFTAR: Item[] = [
  { id: "awan-1", ukuran: { konten: "left-[26%] -top-2 w-32", login: "left-[34%] top-[4%] w-32" }, rot: 0, tunda: 0, gambar: Awan , hp: true },
  { id: "layangan", ukuran: { konten: "right-[11%] -top-1 w-14", login: "right-[9%] top-[7%] w-16" }, rot: -10, tunda: 1, gambar: Layangan , hp: true },
  { id: "balon", ukuran: { konten: "-right-2 top-[16%] w-24", login: "left-[6%] top-[9%] w-28" }, rot: 6, tunda: 2, gambar: TrioBalon , hp: true },
  { id: "roket", ukuran: { konten: "right-[1.5%] bottom-[26%] w-14", login: "left-[19%] top-[3%] w-12" }, rot: 22, tunda: 3, gambar: Roket },
  { id: "balok", ukuran: { konten: "right-[2%] -bottom-3 w-36", login: "right-[21%] -bottom-2 w-36" }, rot: 0, tunda: 1, gambar: BalokTumpuk },
  { id: "bola", ukuran: { konten: "right-[24%] -bottom-4 w-20", login: "left-[25%] -bottom-3 w-20" }, rot: 10, tunda: 2, gambar: Bola , hp: true },
  { id: "bebek", ukuran: { konten: "left-[40%] -bottom-3 w-24", login: "right-[7%] bottom-[7%] w-28" }, rot: -4, tunda: 3, gambar: Bebek },
  { id: "beruang", ukuran: { konten: "left-[15%] -bottom-4 w-28", login: "left-[7%] -bottom-3 w-32" }, rot: 4, tunda: 0, gambar: Beruang , hp: true },
  { id: "bintang-1", ukuran: { konten: "right-[31%] top-[1.5%] w-8", login: "left-[14%] top-[34%] w-8" }, rot: 12, tunda: 1, gambar: Bintang },
  { id: "bintang-2", ukuran: { konten: "left-[30%] bottom-[5%] w-7", login: "right-[16%] top-[30%] w-7" }, rot: -14, tunda: 2, gambar: Bintang , hp: true },
  { id: "bintang-3", ukuran: { konten: "right-[6%] bottom-[44%] w-6", login: "right-[28%] top-[12%] w-6" }, rot: 8, tunda: 3, gambar: Bintang },
];

export default function OrnamenMainan({ variant = "konten" }: { variant?: "konten" | "login" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 select-none overflow-hidden print:hidden ${variant === "login" ? "opacity-90" : "opacity-70 max-md:opacity-50"}`}
    >
      {DAFTAR.map((item) => (
        <div
          key={item.id}
          className={`ornamen-ambang absolute ${item.ukuran[variant]} ${item.hp ? "" : "max-md:hidden"}`}
          style={{ "--rot": `${item.rot}deg`, animationDelay: `-${item.tunda * 1.7}s` } as CSSProperties}
        >
          <div className="max-md:origin-center max-md:scale-75">{item.gambar}</div>
        </div>
      ))}
    </div>
  );
}
