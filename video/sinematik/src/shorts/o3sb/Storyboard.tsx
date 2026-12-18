/**
 * O-3 storyboard kareleri (Put Baking Soda in a Balloon. Then What?).
 * Arka planlar Gemini/Nano Banana (public/o3/*.png), Çizgi + şişe + balon kodla üstte.
 * inputProps.k = 0..7 (storyboard satırları).
 */
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { Cizgi, SDefs } from '../ortak';
import { ik, Poz } from '../sessiz/kit';

export const TEZGAH_UST = 1318; // tezgâh yüzeyinin arka kenarı (Çizgi bunun arkasında)
export const SISE = { x: 640, taban: 1425, gov: 230, gw: 112, boyun: 62, bw: 36 };
export const AGIZ: [number, number] = [SISE.x, SISE.taban - SISE.gov - SISE.boyun];
export const CX = 380;
export const CY = 1640;

export const Arka: React.FC<{ ad: string }> = ({ ad }) => (
  <Img src={staticFile(`o3/${ad}.png`)} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1940, objectFit: 'cover' }} />
);

export const Baslik: React.FC<{ s: string; y?: number; renk?: string }> = ({ s, y = 330, renk = '#FFF4DC' }) => (
  <div style={{ position: 'absolute', left: 60, right: 60, top: y, textAlign: 'center', fontFamily: fontDuz, fontSize: 92, lineHeight: 1.05, color: renk, WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 1, whiteSpace: 'pre-line' }}>{s}</div>
);

export const Sise: React.FC<{ kopuk?: number; seviye?: number }> = ({ kopuk = 0, seviye = 0.45 }) => {
  const { x, taban, gov, gw, boyun, bw } = SISE;
  const ust = taban - gov;
  const svY = taban - gov * seviye;
  return (
    <g>
      <ellipse cx={x} cy={taban + 4} rx={gw * 0.62} ry={10} fill="#000" opacity={0.25} />
      <path d={`M${x - gw / 2} ${taban} V${ust + 40} Q${x - gw / 2} ${ust} ${x - bw / 2} ${ust - 10} V${ust - boyun} H${x + bw / 2} V${ust - 10} Q${x + gw / 2} ${ust} ${x + gw / 2} ${ust + 40} V${taban} Z`} fill="#DDEFF5" fillOpacity={0.35} stroke={INK} strokeWidth={4} />
      <path d={`M${x - gw / 2 + 4} ${svY} H${x + gw / 2 - 4} V${taban - 4} H${x - gw / 2 + 4} Z`} fill="#F6E7B0" opacity={0.75} />
      {kopuk > 0 &&
        Array.from({ length: 34 }, (_, i) => {
          const a = (i * 137.5) % 360;
          const rr = ((i * 53) % 100) / 100;
          const cx = x + Math.cos((a * Math.PI) / 180) * (gw / 2 - 14) * rr;
          const cy = svY - ((i * 71) % 100) / 100 * (svY - (ust - boyun + 10)) * kopuk;
          return <circle key={i} cx={cx} cy={cy} r={5 + ((i * 29) % 9)} fill="#FFFDF4" stroke={INK} strokeWidth={1.2} opacity={0.95} />;
        })}
      <rect x={x - bw / 2 - 3} y={ust - boyun - 6} width={bw + 6} height={10} rx={4} fill="#DDEFF5" stroke={INK} strokeWidth={3} />
      <path d={`M${x - gw / 2 + 14} ${ust + 50} V${taban - 20}`} stroke="#fff" strokeWidth={6} opacity={0.5} strokeLinecap="round" />
      <rect x={x - 40} y={taban - 120} width={80} height={46} rx={6} fill="#FFF4DC" stroke={INK} strokeWidth={2.5} />
      <text x={x} y={taban - 88} fontFamily={fontDuz} fontSize={22} textAnchor="middle" fill={INK}>VINEGAR</text>
    </g>
  );
};

/** Balon: (x,y) ağız/düğüm noktası. tip: 'sarkik' (boş, yana sarkar), 'dolu' (yukarı), 'bagli' (düğüm altta, gövde yukarıda). */
export const Balon: React.FC<{ x: number; y: number; tip: 'sarkik' | 'dolu' | 'bagli' | 'yerde'; b?: number; karbonat?: boolean }> = ({ x, y, tip, b = 1, karbonat }) => {
  const renk = '#E8413A';
  if (tip === 'sarkik')
    return (
      <g transform={`translate(${x} ${y})`}>
        <path d="M-14 0 H14 L12 -16 C30 -20 70 -10 78 30 C84 60 58 78 40 66 C22 54 6 20 -12 -16 Z" fill={renk} stroke={INK} strokeWidth={3.5} />
        {karbonat && <path d="M30 40 q14 10 30 4 q-4 16 -20 14 q-12 -4 -10 -18z" fill="#FFFDF4" opacity={0.9} />}
        <path d="M44 20 q10 6 14 20" stroke="#fff" strokeWidth={4} fill="none" opacity={0.5} strokeLinecap="round" />
      </g>
    );
  const rx = 110 * b;
  const ry = 128 * b;
  if (tip === 'yerde')
    return (
      <g transform={`translate(${x} ${y})`}>
        <ellipse cx={0} cy={8} rx={rx * 1.1} ry={14} fill="#000" opacity={0.3} />
        <ellipse cx={0} cy={-ry * 0.82} rx={rx * 1.08} ry={ry * 0.82} fill={renk} stroke={INK} strokeWidth={4} />
        <path d={`M${rx * 0.95} ${-ry * 0.8} l22 -6 l-4 18 z`} fill={renk} stroke={INK} strokeWidth={3} />
        <ellipse cx={-rx * 0.35} cy={-ry * 1.15} rx={rx * 0.22} ry={ry * 0.14} fill="#fff" opacity={0.45} transform={`rotate(-25 ${-rx * 0.35} ${-ry * 1.15})`} />
      </g>
    );
  const yukari = -1;
  const cy = yukari * (14 + ry);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={tip === 'bagli' ? 'M0 0 L-9 14 H9 Z' : 'M-17 4 H17 L14 -16 H-14 Z'} fill={renk} stroke={INK} strokeWidth={3} transform={tip === 'bagli' ? 'rotate(180)' : undefined} />
      <ellipse cx={0} cy={cy} rx={rx} ry={ry} fill={renk} stroke={INK} strokeWidth={4} />
      <ellipse cx={-rx * 0.38} cy={cy - ry * 0.42} rx={rx * 0.22} ry={ry * 0.15} fill="#fff" opacity={0.45} transform={`rotate(-25 ${-rx * 0.38} ${cy - ry * 0.42})`} />
      {tip === 'bagli' && <path d={`M0 0 q-10 40 6 80 q14 30 -4 60`} stroke="#F4EEDD" strokeWidth={3} fill="none" />}
    </g>
  );
};


/* ---------------- detaylar ---------------- */
export const r1 = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Pencereden gelen ışık huzmesi + havadaki toz. */
export const Isik: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="huzme" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFC46B" stopOpacity={0.28} />
        <stop offset="1" stopColor="#FFC46B" stopOpacity={0} />
      </linearGradient>
    </defs>
    <path d="M190 420 L470 420 L900 1330 L560 1330 Z" fill="url(#huzme)" />
    {Array.from({ length: 30 }, (_, i) => (
      <circle key={i} cx={220 + r1(i) * 600} cy={460 + r1(i + 9) * 820} r={1.6 + r1(i + 3) * 2.2} fill="#FFF1C9" opacity={0.25 + r1(i + 5) * 0.45} />
    ))}
  </g>
);

/** Tezgâhtaki eşyalar: karbonat kutusu, kaşık, dökülmüş toz, huni, balon paketi. */
export const Esyalar: React.FC<{ kutu?: boolean; kasik?: boolean; huni?: boolean; paket?: boolean; kopukGol?: boolean; bosBalon?: boolean }> = ({ kutu = true, kasik = true, huni = false, paket = false, kopukGol = false, bosBalon = false }) => (
  <g>
    {kutu && (
      <g transform="translate(790 1418)">
        <ellipse cx={0} cy={4} rx={58} ry={8} fill="#000" opacity={0.25} />
        <path d="M-48 0 V-128 L-40 -140 H40 L48 -128 V0 Z" fill="#F07A3A" stroke={INK} strokeWidth={3.5} />
        <path d="M-48 -128 H48" stroke={INK} strokeWidth={2.5} />
        <rect x={-38} y={-112} width={76} height={70} rx={6} fill="#FFF4DC" stroke={INK} strokeWidth={2} />
        <text x={0} y={-86} fontFamily={fontDuz} fontSize={18} textAnchor="middle" fill={INK}>BAKING</text>
        <text x={0} y={-62} fontFamily={fontDuz} fontSize={18} textAnchor="middle" fill={INK}>SODA</text>
        <circle cx={0} cy={-22} r={10} fill="#FFC46B" stroke={INK} strokeWidth={2} />
        <path d="M-40 -140 L-30 -160 H30 L40 -140" fill="#E0632A" stroke={INK} strokeWidth={3} />
        {[[-20, -150], [0, -156], [18, -149], [8, -162]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="#FFFDF4" />)}
      </g>
    )}
    {kasik && (
      <g transform="translate(520 1428) rotate(-6)">
        <ellipse cx={0} cy={6} rx={70} ry={6} fill="#000" opacity={0.2} />
        <path d="M-70 0 H10" stroke="#B9874E" strokeWidth={9} strokeLinecap="round" />
        <ellipse cx={30} cy={-2} rx={26} ry={13} fill="#C99A62" stroke={INK} strokeWidth={2.5} />
        <ellipse cx={30} cy={-6} rx={18} ry={6} fill="#FFFDF4" />
      </g>
    )}
    {/* dökülmüş karbonat tozu */}
    {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={560 + r1(i + 40) * 170} cy={1432 + r1(i + 41) * 18} r={1.8 + r1(i + 42) * 2.4} fill="#FFFDF4" opacity={0.9} />)}
    {huni && (
      <g transform="translate(300 1436) rotate(-80)">
        <path d="M-34 0 H34 L8 46 V70 H-8 V46 Z" fill="#C9CED8" stroke={INK} strokeWidth={3} />
        <path d="M-26 6 H20" stroke="#fff" strokeWidth={3} opacity={0.6} />
      </g>
    )}
    {paket && (
      <g transform="translate(470 1430) rotate(4)">
        <rect x={-46} y={-40} width={92} height={40} rx={6} fill="#5B4B8A" stroke={INK} strokeWidth={3} />
        <text x={0} y={-14} fontFamily={fontDuz} fontSize={16} textAnchor="middle" fill="#FFF4DC">BALLOONS</text>
        <circle cx={-30} cy={-44} r={10} fill="#3A8FE0" stroke={INK} strokeWidth={2} />
        <circle cx={-12} cy={-46} r={10} fill="#FFC46B" stroke={INK} strokeWidth={2} />
      </g>
    )}
    {kopukGol && (
      <g>
        <path d={`M${SISE.x - 90} ${SISE.taban + 6} q40 -14 90 -6 q50 -8 92 4 q-40 14 -90 10 q-50 4 -92 -8z`} fill="#FFFDF4" opacity={0.85} stroke={INK} strokeWidth={2} />
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={SISE.x - 70 + i * 18} cy={SISE.taban - 2 - r1(i + 60) * 8} r={4 + r1(i + 61) * 4} fill="#FFFDF4" stroke={INK} strokeWidth={1} />)}
      </g>
    )}
    {bosBalon && (
      <g transform="translate(300 1426) rotate(10)">
        <path d="M0 0 C6 -30 54 -34 58 -6 C60 10 40 14 24 8 C14 6 6 6 0 0 Z" fill="#3A8FE0" stroke={INK} strokeWidth={3} />
        <path d="M0 0 l-10 -2 l-2 8 l10 2 z" fill="#3A8FE0" stroke={INK} strokeWidth={2} />
        <path d="M14 -10 q10 -10 22 -10" stroke="#fff" strokeWidth={3} opacity={0.5} fill="none" />
      </g>
    )}
  </g>
);

/** Şişe camındaki buğu damlaları ve yansıma. */
export const Bugu: React.FC = () => (
  <g>
    {Array.from({ length: 16 }, (_, i) => {
      const x = SISE.x - SISE.gw / 2 + 10 + r1(i + 80) * (SISE.gw - 20);
      const y = SISE.taban - 20 - r1(i + 81) * (SISE.gov * 0.5);
      const r = 2 + r1(i + 82) * 3;
      return <g key={i}><circle cx={x} cy={y} r={r} fill="#fff" opacity={0.5} /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.35} fill="#fff" opacity={0.9} /></g>;
    })}
    <path d={`M${SISE.x + SISE.gw / 2 - 14} ${SISE.taban - SISE.gov + 60} V${SISE.taban - 40}`} stroke="#fff" strokeWidth={3} opacity={0.35} strokeLinecap="round" />
  </g>
);

/** Köpük taşması + fışkıran damlacıklar + hareket çizgileri (K3). */
export const Tasma: React.FC = () => {
  const [ax, ay] = AGIZ;
  return (
    <g>
      <path d={`M${ax - 18} ${ay + 6} q-6 30 -4 60 q2 14 -6 26 q-4 10 4 12 q8 -2 6 -14 q-2 -40 10 -84 z`} fill="#FFFDF4" stroke={INK} strokeWidth={2} />
      <path d={`M${ax + 18} ${ay + 6} q8 24 4 44 q-2 10 6 14 q8 -4 2 -16 q-4 -20 -6 -42 z`} fill="#FFFDF4" stroke={INK} strokeWidth={2} />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (-160 + r1(i + 90) * 140) * (Math.PI / 180);
        const d = 40 + r1(i + 91) * 90;
        return <circle key={i} cx={ax + Math.cos(a) * d} cy={ay + 20 + Math.sin(a) * d * 0.4 + 30} r={2.5 + r1(i + 92) * 3.5} fill="#FFFDF4" stroke={INK} strokeWidth={0.8} />;
      })}
      {[[-150, -130], [150, -140], [-140, -260], [140, -270]].map(([dx, dy], i) => (
        <path key={i} d={`M${ax + dx} ${ay + dy} q${-Math.sign(dx) * -14} -10 ${Math.sign(dx) * 18} -26`} stroke="#FFF4DC" strokeWidth={6} fill="none" strokeLinecap="round" />
      ))}
      {/* balonun gerilme çizgileri */}
      <path d={`M${ax - 50} ${ay - 60} q-14 -60 6 -120`} stroke="#B32620" strokeWidth={4} fill="none" opacity={0.6} />
      <path d={`M${ax + 52} ${ay - 70} q12 -50 -4 -110`} stroke="#B32620" strokeWidth={4} fill="none" opacity={0.5} />
    </g>
  );
};

/** Ter damlası (Çizgi'nin başı yanında). */
export const Ter: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <path d={`M${x} ${y} q10 16 0 24 q-10 -8 0 -24z`} fill="#8FD3FF" stroke={INK} strokeWidth={2} />
);

/** CO₂ molekülü simgesi: siyah C, iki yanda kırmızı O. */
export const Molekul: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={-26} cy={0} r={15} fill="#E8413A" stroke={INK} strokeWidth={3} />
    <circle cx={26} cy={0} r={15} fill="#E8413A" stroke={INK} strokeWidth={3} />
    <circle cx={0} cy={0} r={13} fill="#2A2A33" stroke={INK} strokeWidth={3} />
    <circle cx={-30} cy={-5} r={4} fill="#fff" opacity={0.6} />
  </g>
);

export const poz = (o: Partial<Poz> & { sag?: [number, number]; sol?: [number, number] }, x = CX, y = CY, s = 1): Poz => ({
  x, y, s, golge: false,
  kolSag: o.sag ? ik(x, y, s, o.sag[0], o.sag[1], 1) : undefined,
  kolSol: o.sol ? ik(x, y, s, o.sol[0], o.sol[1], -1) : undefined,
  ...o,
});

export const CizgiArkada: React.FC<{ p: Poz }> = ({ p }) => (
  <g>
    <defs>
      <clipPath id="tezgah-arkasi"><rect x={0} y={0} width={1080} height={TEZGAH_UST + 6} /></clipPath>
    </defs>
    <g clipPath="url(#tezgah-arkasi)"><Cizgi {...p} /></g>
  </g>
);

export const Kabarcik: React.FC = () => (
  <g>
    {Array.from({ length: 26 }, (_, i) => {
      const x = 200 + ((i * 263) % 680);
      const y = 1880 - ((i * 397) % 1500);
      const r = 18 + ((i * 31) % 30);
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill="#FFFDF4" fillOpacity={0.25} stroke="#FFFDF4" strokeWidth={3} />
          <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.22} fill="#fff" opacity={0.7} />
          {i % 3 === 0 && <text x={x} y={y - r - 10} fontFamily={fontDuz} fontSize={44} textAnchor="middle" fill="#FFF4DC" stroke={INK} strokeWidth={5} paintOrder="stroke">CO₂</text>}
        </g>
      );
    })}
    {/* sıvı yüzeyindeki köpük katmanı */}
    <path d="M150 1120 q60 -30 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 V1170 H150 Z" fill="#FFFDF4" opacity={0.75} />
    {/* dibe inen karbonat topakları ve çözünme izleri */}
    {Array.from({ length: 7 }, (_, i) => {
      const x = 260 + i * 95;
      const y = 1300 + r1(i + 100) * 420;
      return (
        <g key={`t${i}`}>
          <path d={`M${x} ${y - 90} q8 30 0 60 q-8 20 0 30`} stroke="#FFFDF4" strokeWidth={4} fill="none" opacity={0.45} strokeDasharray="6 8" />
          <path d={`M${x - 14} ${y} l10 -12 l14 4 l6 14 l-10 10 l-16 -2 z`} fill="#FFFDF4" stroke={INK} strokeWidth={2} />
        </g>
      );
    })}
    {[[280, 820], [760, 560], [520, 330], [690, 1500], [330, 1650]].map(([x, y], i) => <Molekul key={`m${i}`} x={x} y={y} s={1.1} />)}
    {/* üstte şişmeye başlayan balonun ağzı */}
    <path d="M400 0 Q540 80 680 0 Z" fill="#E8413A" stroke={INK} strokeWidth={4} />
    <path d="M470 0 Q540 40 610 0" stroke="#fff" strokeWidth={5} opacity={0.4} fill="none" />
    {[300, 540, 780].map((x) => (
      <path key={x} d={`M${x} 1750 V1000 m-26 30 l26 -30 l26 30`} stroke="#FFC46B" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
    ))}
  </g>
);

export const Tebesir: React.FC = () => (
  <g fontFamily={fontDuz} fill="#F4EEDD" textAnchor="middle">
    <text x={540} y={640} fontSize={86}>1 TBSP</text>
    <text x={540} y={730} fontSize={52} opacity={0.85}>≈ 14 g baking soda</text>
    <path d="M540 790 v120 m-34 -34 l34 34 l34 -34" stroke="#FFC46B" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <text x={540} y={1060} fontSize={120} fill="#FFC46B">~4 L</text>
    <text x={540} y={1150} fontSize={60}>of CO₂</text>
    <text x={540} y={1300} fontSize={46} opacity={0.8}>(in theory)</text>
    <text x={540} y={1430} fontSize={34} opacity={0.6}>14 g ÷ 84 g/mol × 24 L/mol</text>
    <text x={540} y={520} fontSize={30} opacity={0.7}>NaHCO₃ + CH₃COOH → CO₂ + H₂O + …</text>
    <path d="M380 1180 q160 18 320 0" stroke="#FFC46B" strokeWidth={5} fill="none" opacity={0.8} strokeLinecap="round" />
    {/* tebeşirle küçük balon çizimi */}
    <g transform="translate(790 900)" opacity={0.85}>
      <ellipse cx={0} cy={-40} rx={34} ry={42} fill="none" stroke="#F4EEDD" strokeWidth={4} />
      <path d="M0 2 l-6 10 h12 z M0 12 q-8 24 4 44" stroke="#F4EEDD" strokeWidth={3} fill="none" />
    </g>
    <path d="M250 1250 q30 -10 60 4 q-20 14 -60 -4z" fill="#F4EEDD" opacity={0.18} />
    {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={200 + r1(i + 120) * 680} cy={1500 + r1(i + 121) * 60} r={1.5 + r1(i + 122) * 2} fill="#F4EEDD" opacity={0.6} />)}
  </g>
);

export const O3Storyboard: React.FC<{ k: number }> = ({ k }) => {
  let arka = 'mutfak';
  let icerik: React.ReactNode = null;
  let baslik = '';
  const [ax, ay] = AGIZ;
  if (k === 0 || k === 7) {
    const p = poz({ goz: k === 0 ? 'acik' : 'mutlu', agiz: k === 0 ? 'o' : 'sirit', kas: 'kalkik', bakis: [1, 0.6], sag: [ax + 30, ay - 20], sol: k === 7 ? [ax - 26, ay - 10] : undefined });
    icerik = (<><Isik /><CizgiArkada p={p} /><Esyalar paket={k === 7} kopukGol={k === 7} bosBalon={k === 7} huni={k === 0} /><Sise /><Bugu /><Balon x={ax} y={ay} tip="sarkik" karbonat /></>);
    baslik = k === 0 ? 'NO BREATH NEEDED' : '';
  } else if (k === 1) {
    const bx = 600, by = 1150;
    const p = poz({ goz: 'acik', agiz: 'sirit', bakis: [1, 0.8], sol: [bx - 6, by + 30], sag: [bx + 10, by - 120] });
    icerik = (
      <>
        <Isik />
        <CizgiArkada p={p} />
        <Esyalar kasik={false} />
        <Sise />
        <Bugu />
        <g transform={`translate(${bx} ${by}) rotate(180)`}><Balon x={0} y={0} tip="sarkik" karbonat /></g>
        <path d={`M${bx - 40} ${by - 60} L${bx + 40} ${by - 60} L${bx + 8} ${by - 8} V${by + 10} H${bx - 8} V${by - 8} Z`} fill="#C9CED8" stroke={INK} strokeWidth={3} />
        <ellipse cx={bx + 14} cy={by - 116} rx={34} ry={14} fill="#B9874E" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={bx + 4 + ((i * 7) % 14)} cy={by - 98 + i * 3.4} r={3} fill="#FFFDF4" />)}
      </>
    );
    baslik = '1 TBSP\nBAKING SODA';
  } else if (k === 2) {
    const p = poz({ goz: 'sok', agiz: 'kocaman', kas: 'kalkik', bakis: [1, -0.4], egim: -6, sag: [560, 1050], sol: [250, 1080] });
    icerik = (<><Isik /><CizgiArkada p={p} /><Ter x={300} y={1010} /><Ter x={460} y={1030} /><Esyalar huni /><Sise kopuk={1} seviye={0.55} /><Bugu /><Balon x={ax} y={ay} tip="dolu" b={1} /><Tasma /></>);
    baslik = 'WHOOSH';
  } else if (k === 3) {
    arka = 'sise-ici';
    icerik = <Kabarcik />;
    baslik = 'CO₂';
  } else if (k === 4) {
    arka = 'kart';
    icerik = <Tebesir />;
    baslik = '';
  } else if (k === 5) {
    const hx = 520, hy = 880;
    const p = poz({ goz: 'acik', agiz: 'o', kas: 'kalkik', bakis: [0.6, -1], sag: [hx, hy] });
    icerik = (
      <>
        <Isik />
        <CizgiArkada p={p} />
        <Esyalar huni kopukGol />
        <Sise />
        <Bugu />
        <Balon x={hx + 4} y={hy - 10} tip="bagli" b={0.9} />
        {[[300, 760, -12], [740, 700, 14], [700, 980, 8]].map(([x, y, r], i) => (
          <text key={i} x={x} y={y} transform={`rotate(${r} ${x} ${y})`} fontFamily={fontDuz} fontSize={70} fill="#FFC46B" stroke={INK} strokeWidth={6} paintOrder="stroke">?</text>
        ))}
        <g transform="translate(790 1210)">
          <circle cx={0} cy={0} r={46} fill="#FFF4DC" stroke={INK} strokeWidth={4} />
          <path d="M0 0 V-30 M0 0 L20 12" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <path d="M-10 -56 h20" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      </>
    );
    baslik = 'FLOAT\nOR SINK?';
  } else if (k === 6) {
    arka = 'zemin';
    const x = 380, y = 1840, s = 1.75;
    const p: Poz = { x, y, s, goz: 'sok', agiz: 'o', kas: 'kalkik', bakis: [0.3, -1], bas: -10, kolSag: [40, 30], kolSol: [30, 20], golge: true };
    icerik = (<><Cizgi {...p} /><Balon x={x + 150} y={y + 4} tip="yerde" b={0.95} /><path d="M640 1540 q30 -30 60 0" stroke="#FFF4DC" strokeWidth={8} fill="none" strokeLinecap="round" /><path d="M600 1500 l-24 -30 M690 1495 l24 -30" stroke="#FFF4DC" strokeWidth={8} strokeLinecap="round" />
        {/* çarpma tozu */}
        {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={430 + r1(i + 140) * 220} cy={1838 - r1(i + 141) * 40} r={4 + r1(i + 142) * 6} fill="#FFF4DC" opacity={0.6} />)}
        {/* teraziyle yoğunluk karşılaştırması */}
        <g transform="translate(880 1020) scale(0.62)">
          <rect x={-150} y={-120} width={300} height={250} rx={24} fill="#FFF4DC" stroke={INK} strokeWidth={4} />
          <path d="M0 -80 V70 M-100 70 H100" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M-110 -40 L110 -80" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M-110 -40 v20 M110 -80 v20" stroke={INK} strokeWidth={3} />
          <path d="M-150 -20 q40 26 80 0 z" fill="#E8413A" stroke={INK} strokeWidth={3} />
          <path d="M70 -60 q40 26 80 0 z" fill="#8FD3FF" stroke={INK} strokeWidth={3} />
          <text x={-110} y={20} fontFamily={fontDuz} fontSize={26} textAnchor="middle" fill={INK}>CO₂</text>
          <text x={-110} y={48} fontFamily={fontDuz} fontSize={20} textAnchor="middle" fill={INK}>1.8 g/L</text>
          <text x={110} y={-8} fontFamily={fontDuz} fontSize={26} textAnchor="middle" fill={INK}>AIR</text>
          <text x={110} y={20} fontFamily={fontDuz} fontSize={20} textAnchor="middle" fill={INK}>1.2 g/L</text>
        </g>
      </>);
    baslik = 'IT SINKS';
  }
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      <div style={{ position: 'absolute', inset: 0, transform: arka === 'mutfak' ? 'scale(1.5)' : undefined, transformOrigin: '540px 1180px' }}>
        <Arka ad={arka} />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <SDefs />
          {icerik}
        </svg>
      </div>
      {baslik && <Baslik s={baslik} y={k === 3 ? 260 : k === 5 ? 150 : 300} />}
      {/* sabit logo katmanı */}
      <div style={{ position: 'absolute', right: 44, top: 60, fontFamily: fontDuz, fontSize: 40, color: '#FFF4DC', opacity: 0.85 }}>ucler.</div>
    </AbsoluteFill>
  );
};
