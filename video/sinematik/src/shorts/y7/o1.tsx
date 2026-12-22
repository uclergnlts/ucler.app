/**
 * O-1 "How does a microwave actually heat your food?" — tam animasyon (22 Ara 2026).
 * Arka planlar Nano Banana (public/y7), Çizgi ve bütün hareketli nesneler kodla.
 * Ses: ElevenLabs Jeremy (public/shorts/y7/o1/ses.mp3), kelime zamanları o1-words.json.
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Caption } from '../../components/Caption';
import type { Word } from '../../captions';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { FPS, OFF, SDefs } from '../ortak';
import { Cizgi } from './cizgi7';
import { H2OD, Tanim7 } from './esya7';
import { Fayans, IcCan, MutfakCan } from './fon7';
import { basKonum, ik, lin, Poz, yumusat } from '../sessiz/kit';
import { Baslik, KREM, MERCAN, r1, SARI } from '../y7sb/parcalar';
import { AcilisVurgu, Kedi, zipla7 } from './kedi7';
import WORDS from './o1-words.json';

const words = WORDS as Word[];
const SES = 26.35;
const KUYRUK = 0.53;
export const Y7_O1_FRAMES = Math.round((SES + OFF + KUYRUK) * FPS);

const io = (u: number) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
const ob = (u: number) => { const c = 1.70158; const x = u - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
const tepe = (t: number, a: number, b: number, c: number, d: number) => io(lin(t, a, b)) * (1 - io(lin(t, c, d)));

/** Çekim başlangıçları (ses saniyesi). */
const C = { geri: 0.5, mutfak: 0.82, ic: 2.9, alan: 5.85, isi: 12.75, patates: 14.85, kapak: 19.8, son: 25.1 };

/* ---------------- ortak sahne kabuğu ---------------- */
const Sahne: React.FC<{ ad: string; u: number; ox: number; oy: number; z0?: number; karart?: number; children?: React.ReactNode; on?: React.ReactNode }> = ({ ad, u, ox, oy, z0 = 1, karart = 0, children, on }) => (
  <AbsoluteFill>
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${z0 * (1 + 0.035 * io(u))})`, transformOrigin: `${ox}px ${oy}px` }}>
      <Img src={staticFile(`${ad}.png`)} style={{ position: 'absolute', left: 0, top: -8, width: 1080, height: 1936, objectFit: 'cover' }} />
      {karart > 0 && <div style={{ position: 'absolute', inset: 0, background: `rgba(14,10,30,${karart})` }} />}
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <SDefs />
        <Tanim7 />
        {children}
      </svg>
    </div>
    {on}
  </AbsoluteFill>
);

/** Havada süzülen toz. */
const Toz: React.FC<{ t: number; x0?: number; x1?: number; y0?: number; y1?: number; renk?: string }> = ({ t, x0 = 100, x1 = 980, y0 = 300, y1 = 1500, renk = '#FFE9BF' }) => (
  <g>
    {Array.from({ length: 26 }, (_, i) => {
      const w = x1 - x0, h = y1 - y0;
      const x = x0 + ((r1(i + 300) * w + t * (10 + r1(i + 301) * 18)) % w);
      const y = y0 + ((r1(i + 302) * h - t * (8 + r1(i + 303) * 14) + h * 4) % h);
      return <circle key={i} cx={x} cy={y} r={1.6 + r1(i + 304) * 2.4} fill={renk} opacity={0.25 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2.3 + i))} />;
    })}
  </g>
);

/** Buhar kıvrımları. */
const Buhar: React.FC<{ x: number; y: number; t: number; s?: number; o?: number; n?: number }> = ({ x, y, t, s = 1, o = 0.7, n = 4 }) => (
  <g opacity={o}>
    {Array.from({ length: n }, (_, i) => {
      const ph = (t * 0.7 + i / n) % 1;
      const yy = y - ph * 260 * s;
      const xx = x + (i - (n - 1) / 2) * 34 * s + Math.sin(t * 3 + i * 2) * 14 * s;
      return (
        <path key={i} d={`M${xx} ${yy} c${-22 * s} ${-30 * s} ${22 * s} ${-50 * s} 0 ${-80 * s} c${-22 * s} ${-30 * s} ${22 * s} ${-50 * s} 0 ${-80 * s}`}
          stroke="#FFF6E6" strokeWidth={10 * s} fill="none" strokeLinecap="round" opacity={Math.sin(ph * Math.PI) * 0.8} />
      );
    })}
  </g>
);

/** Çorba kasesi (iç görünüm), döner tablayla birlikte. */
const KASE = { x: 551, y: 1372 };
const Kase: React.FC<{ t: number; don?: number; kaynar?: number; buhar?: number }> = ({ t, don = 0, kaynar = 0, buhar = 0.5 }) => {
  const { x, y } = KASE;
  return (
    <g>
      {/* döner tabla izleri */}
      {[0, 1, 2].map((i) => {
        const a = don + (i * Math.PI * 2) / 3;
        const px = x + Math.cos(a) * 250, py = y + 76 + Math.sin(a) * 82;
        return <ellipse key={i} cx={px} cy={py} rx={16} ry={7} fill="#E9B27A" opacity={Math.sin(a) > -0.2 ? 0.9 : 0.35} />;
      })}
      <ellipse cx={x + 6} cy={y + 64} rx={124} ry={22} fill="#1A0E22" opacity={0.35} />
      <path d={`M${x - 44} ${y + 56} h88 l-8 16 h-72 Z`} fill="#C79A78" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${x - 104} ${y - 14} Q${x - 96} ${y + 64} ${x} ${y + 66} Q${x + 96} ${y + 64} ${x + 104} ${y - 14} Z`} fill="url(#e7-seramik)" stroke={INK} strokeWidth={4} />
      {/* çini desen bandı */}
      <path d={`M${x - 99} ${y + 12} Q${x} ${y + 44} ${x + 99} ${y + 12}`} stroke="#3B7FB5" strokeWidth={5} fill="none" />
      <path d={`M${x - 88} ${y + 31} Q${x} ${y + 62} ${x + 88} ${y + 31}`} stroke="#3B7FB5" strokeWidth={3} fill="none" />
      {Array.from({ length: 9 }, (_, i) => { const u = (i - 4) / 4.4; return <circle key={`c${i}`} cx={x + u * 90} cy={y + 37 - u * u * 16} r={4} fill="#E8734A" />; })}
      <path d={`M${x - 86} ${y + 8} Q${x - 78} ${y + 42} ${x - 46} ${y + 54}`} stroke="#fff" strokeWidth={9} opacity={0.7} fill="none" strokeLinecap="round" />
      <ellipse cx={x} cy={y - 14} rx={104} ry={24} fill="#FBEEDC" stroke={INK} strokeWidth={4} />
      <ellipse cx={x} cy={y - 10} rx={91} ry={17} fill="url(#e7-corba)" stroke="#9A4A16" strokeWidth={2} />
      <path d={`M${x - 72} ${y - 15} Q${x - 30} ${y - 25} ${x + 20} ${y - 23}`} stroke="#FFE0A0" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.85} />
      {/* havuç, bezelye ve maydanoz yüzer */}
      {[[-52, -8, '#FF7A2E', 10], [-18, -4, '#7CC45A', 6], [10, -12, '#FF7A2E', 9], [38, -6, '#7CC45A', 6], [60, -11, '#FFD25E', 7], [-34, -16, '#7CC45A', 5]].map(([dx, dy, r, b], i) => <g key={`s${i}`} transform={`translate(${x + (dx as number) + Math.sin(t * 2 + i) * 4} ${y + (dy as number) + Math.sin(t * 6 + i * 2) * 2 * (0.3 + kaynar)})`}><ellipse rx={b as number} ry={(b as number) * 0.55} fill={r as string} stroke="#7A3A12" strokeWidth={2} /><ellipse cx={-2} cy={-1.5} rx={(b as number) * 0.35} ry={1.6} fill="#fff" opacity={0.7} /></g>)}
      {Array.from({ length: 12 }, (_, i) => {
        const ph = (t * (1.4 + kaynar * 3) + r1(i + 40)) % 1;
        const r = (3 + r1(i + 43) * 7) * (0.3 + kaynar) * Math.sin(ph * Math.PI);
        return <g key={i}><circle cx={x - 70 + r1(i + 41) * 140} cy={y - 12 + (r1(i + 42) - 0.5) * 18} r={r} fill="#FFC27A" stroke="#B85A1C" strokeWidth={1.5} /><circle cx={x - 70 + r1(i + 41) * 140 - r * 0.3} cy={y - 12 + (r1(i + 42) - 0.5) * 18 - r * 0.3} r={r * 0.3} fill="#fff" /></g>;
      })}
      {buhar > 0 && <Buhar x={x} y={y - 30} t={t} s={0.8 + kaynar * 0.6} o={buhar} />}
    </g>
  );
};

/* ---------------- Çizgi (mutfakta, tam boy) ---------------- */
const CZ = { x: 235, y: 1872, s: 1.6 };
const BUTON: [number, number] = [968, 1040];
const KAPAK_C: [number, number] = [700, 968]; // mikrodalga camının ortası

const kol = (tx: number, ty: number, side: 1 | -1 = 1, x = CZ.x, y = CZ.y) => ik(x, y, CZ.s, tx, ty, side);

/** Mutfaktaki Çizgi pozu (zamana bağlı, T = ses saniyesi). */
const mutfakPoz = (T: number): Poz => {
  const base: Poz = { x: CZ.x, y: CZ.y, s: CZ.s, goz: 'acik', agiz: 'duz', kas: 'duz', bakis: [-1, 0.2], golge: true, nefes: true };
  const D: [number, number] = [12, 10];
  const kar = (p: [number, number], q: [number, number], u: number): [number, number] => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  // S2: mikrodalgaya eğilip camı gösterir, sonra başını kaşır
  if (T < C.ic) {
    const goster = tepe(T, 0.75, 1.0, 1.5, 1.75);
    const kasi = tepe(T, 1.6, 1.85, 2.65, 2.9);
    const el = Math.sin(T * 24) * 12 * kasi;
    return {
      ...base, egim: 8 * goster - 3 * kasi, bas: 9 * kasi + 4 * goster,
      goz: goster > 0.4 ? 'sok' : 'acik', agiz: kasi > 0.3 ? 'eksi' : 'o', kas: kasi > 0.3 ? 'catik' : 'kalkik',
      bakis: [1, kasi > 0.3 ? -0.5 : 0.3],
      kolSag: kar(D, kol(520, 1010 + Math.sin(T * 14) * 10, 1), goster),
      kolSol: kar(D, kol(CZ.x - 92 + el, CZ.y - 600 * CZ.s, -1), kasi),
    };
  }
  // S7: kapaktaki ağı gösterir, dalga geri sekince irkilir
  if (T < C.son) {
    const yak = io(lin(T, C.kapak, C.kapak + 0.5));
    const sasir = T > 23.9;
    const irk = tepe(T, 23.9, 24.05, 24.3, 24.7);
    return {
      ...base, y: CZ.y - 34 * irk, egim: 5 * yak - 14 * irk, bas: -4 * yak + Math.sin(T * 3) * 2,
      goz: sasir ? 'sok' : 'acik', agiz: sasir ? 'kocaman' : Math.floor(T * 7) % 3 ? 'o' : 'acik', kas: 'kalkik', bakis: [0.9, sasir ? -0.8 : 0.1],
      kolSag: kar(D, kol(515, 960 + Math.sin(T * 5) * 26, 1), yak * (1 - irk)), kolSol: kar(kar(D, [40, -75], yak), [120, 40], irk),
    };
  }
  // S8: ding -> sevinir, kameraya döner, sonra başlangıca döner (döngü)
  const don = tepe(T, C.son + 0.05, C.son + 0.3, SES + 0.1, SES + 0.5);
  const zip = Math.max(0, Math.sin((T - C.son) * 11)) * don * (T < C.son + 0.9 ? 1 : 0);
  return {
    ...base, y: CZ.y - 50 * zip, goz: don > 0.5 ? 'mutlu' : 'acik', agiz: don > 0.5 ? 'kocaman' : 'o', kas: 'kalkik', bakis: [1 - don, 0.2 - don * 0.3], bas: 6 * don * Math.sin(T * 8),
    kolSag: kar(D, [140, 20], don), kolSol: kar(D, [140, 20], don),
  };
};
const mutfakPozY = yumusat(mutfakPoz, 0);

/** Zemin şeridi ve Çizgi'nin gölgesi (arka planda zemin görünmediği için). */
const Zemin: React.FC = () => <Fayans y={1760} />;

/** Mikrodalga camının içindeki dönen tabak + ışık (mutfak görünümü). */
const CamIci: React.FC<{ t: number; acik: number }> = ({ t, acik }) => (
  <g>
    <defs>
      <clipPath id="y7-cam"><rect x={533} y={800} width={324} height={336} rx={18} /></clipPath>
      <radialGradient id="y7-camisik" cx="0.55" cy="0.55" r="0.6">
        <stop offset="0" stopColor="#FFE7A6" stopOpacity={0.9} />
        <stop offset="1" stopColor="#FF8A3A" stopOpacity={0} />
      </radialGradient>
    </defs>
    <g clipPath="url(#y7-cam)">
      <rect x={533} y={800} width={324} height={336} fill="#2A1630" opacity={0.55 * (1 - acik)} />
      <rect x={533} y={800} width={324} height={336} fill="url(#y7-camisik)" opacity={acik * (0.75 + 0.12 * Math.sin(t * 9))} />
      <g transform={`translate(700 1052) scale(${0.55}) translate(-551 -1372)`}>
        <Kase t={t} don={t * 1.6 * acik} kaynar={0.1} buhar={0.6 * acik} />
      </g>
    </g>
  </g>
);

/** "Ateş yok" simgesi. */
const AtesYok: React.FC<{ x: number; y: number; u: number }> = ({ x, y, u }) => (
  <g transform={`translate(${x} ${y}) scale(${ob(Math.min(1, u * 1.3))})`} opacity={u > 0 ? 1 : 0}>
    <circle cx={0} cy={0} r={92} fill="#1A1433" stroke={KREM} strokeWidth={6} />
    <path d="M0 -58 C30 -20 46 4 34 34 C24 58 -24 58 -34 34 C-44 8 -20 -10 -8 -26 C-6 -8 4 0 10 -4 C14 -22 8 -40 0 -58 Z" fill="#FF8A3A" stroke={INK} strokeWidth={4} />
    <path d="M-66 -66 L66 66" stroke="#E8413A" strokeWidth={16} strokeLinecap="round" />
  </g>
);

const SoruIsaret: React.FC<{ t: number; a: number; x: number; y: number; r: number }> = ({ t, a, x, y, r }) => {
  const g = ob(lin(t, a, a + 0.25));
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 4 + x) * 8}) rotate(${r}) scale(${g})`} opacity={g > 0 ? 1 : 0}>
      <text x={0} y={0} textAnchor="middle" fontFamily={fontDuz} fontSize={96} fill={SARI} stroke={INK} strokeWidth={8} paintOrder="stroke">?</text>
    </g>
  );
};

/* ---------------- S1: ön gösterim (kase taşar, buhar fışkırır) ---------------- */
const OnGosterim: React.FC<{ t: number }> = ({ t }) => (
  <Sahne ad="y7/mw-ic" u={0.5} ox={551} oy={1300} z0={1.12}>
    <rect x={0} y={0} width={1080} height={1920} fill="#FF6A2A" opacity={0.16 + 0.06 * Math.sin(t * 30)} />
    <IcCan t={t + 3} ter={0.9} />
    <Kase t={t + 3} don={t * 2} kaynar={1} buhar={1} />
    {Array.from({ length: 28 }, (_, i) => {
      const a = r1(i + 70) * Math.PI * 2;
      const d = 120 + r1(i + 71) * 320;
      return <H2OD key={i} x={551 + Math.cos(a) * d * 1.2 + Math.sin(t * 40 + i) * 10} y={1050 + Math.sin(a) * d * 0.8 + Math.cos(t * 37 + i) * 10} aci={t * 900 + i * 40} s={1.2 + r1(i + 72) * 0.8} sicak />;
    })}
    {Array.from({ length: 10 }, (_, i) => {
      const yy = 1330 - ((t * 900 + i * 90) % 700);
      return <circle key={`b${i}`} cx={551 + (r1(i + 90) - 0.5) * 260} cy={yy} r={26 + r1(i + 91) * 30} fill="#FFF6E6" opacity={0.35} />;
    })}
  </Sahne>
);

/* ---------------- S2 / S7 / S8: mutfak ---------------- */
const KEDI: [number, number] = [935, 742];
const Mutfak: React.FC<{ T: number }> = ({ T }) => {
  const acik = T < 0.95 ? 0 : 1;
  const kapak = T >= C.kapak && T < C.son;
  const p = mutfakPozY(T);
  const ates = tepe(T, 0.95, 1.2, 1.95, 2.15);
  const ding = T > C.son && T < C.son + 0.6;
  // "ding": kedi irkilip Çizgi'nin kafasına sıçrar, döngüden önce yerine döner
  const git = lin(T, C.son + 0.02, C.son + 0.42), donus = lin(T, SES - 0.02, SES + 0.34);
  const ucus = git > 0 && donus < 1;
  const [hx, hy] = basKonum(p);
  const kk = io(git) * (1 - io(donus));
  const kediX = KEDI[0] + (hx - KEDI[0]) * kk, kediY = KEDI[1] + (hy - 104 - KEDI[1]) * kk - 230 * (Math.sin(git * Math.PI) + Math.sin(donus * Math.PI));
  // S7 büyüteç
  const bu = kapak ? io(lin(T, C.kapak + 0.45, C.kapak + 0.85)) : 0;
  const u = kapak ? lin(T, C.kapak, C.son) : T < C.ic ? lin(T, C.mutfak, C.ic) : lin(T, C.son, SES + 0.8) ;
  return (
    <Sahne ad="y7/mw-mutfak" u={u} ox={kapak ? 700 : 760} oy={kapak ? 960 : 1100} z0={kapak ? 1.0 : 1.0}>
      <MutfakCan t={T} />
      <Toz t={T} x0={80} x1={1000} y0={260} y1={1300} />
      <CamIci t={T} acik={acik} />
      {/* ekran: süre */}
      <rect x={918} y={790} width={104} height={44} rx={6} fill="#120C1E" />
      <text x={970} y={823} textAnchor="middle" fontFamily={fontDuz} fontSize={30} fill={acik ? '#7CF0A0' : '#3E6B4C'}>
        {acik ? `0:${String(Math.max(0, 30 - Math.floor((T - 0.95) * 1.2))).padStart(2, '0')}` : '0:30'}
      </text>
      {/* kedi sıcak mikrodalganın üstünde uyuklar */}
      {!ucus && <Kedi x={KEDI[0]} y={KEDI[1] - zipla7(T, [24.0], 70)} t={T} s={0.95} hal={T > 23.9 && T < C.son ? 'sok' : T < C.ic && T > 1.0 && T < 1.9 ? 'otur' : 'uyku'} bakis={[-0.9, 0.5]} />}
      {/* düğme parlaması */}
      <circle cx={BUTON[0]} cy={BUTON[1]} r={30} fill="#7CF0A0" opacity={tepe(T, 1.05, 1.12, 1.25, 1.5) * 0.7} />
      {/* çalışırken mikrodalga titreşim çizgileri */}
      {acik > 0 && [0, 1, 2].map((i) => (
        <path key={i} d={`M${540 + i * 6} ${760 - i * 14 - ((T * 40) % 14)} q8 -8 16 0 t16 0`} stroke="#FFD08A" strokeWidth={3} fill="none" opacity={0.25} />
      ))}
      <Zemin />
      <ellipse cx={p.x} cy={CZ.y + 6} rx={150} ry={22} fill="#000" opacity={0.35} />
      <Cizgi {...p} />
      {ates > 0 && <AtesYok x={700} y={700} u={ates} />}
      {T < C.ic && <><SoruIsaret t={T} a={1.65} x={420} y={840} r={14} /><SoruIsaret t={T} a={1.85} x={80} y={800} r={-14} /></>}
      {ding && (
        <g opacity={1 - lin(T, C.son + 0.3, C.son + 0.6)}>
          {[0, 1, 2].map((i) => <path key={i} d={`M${920 + i * 34} ${760} l${10 + i * 8} -40`} stroke={SARI} strokeWidth={8} strokeLinecap="round" />)}
          <text x={850} y={720} fontFamily={fontDuz} fontSize={70} fill={SARI} stroke={INK} strokeWidth={8} paintOrder="stroke">DING!</text>
        </g>
      )}
      {bu > 0 && <Buyutec T={T} u={bu} />}
      {ucus && <Kedi x={kediX} y={kediY} t={T} s={0.95} hal={git < 1 || donus > 0 ? 'sok' : 'mutlu'} bakis={[0, 0.6]} aci={git < 1 ? -18 * Math.sin(git * Math.PI) : 4 * Math.sin(T * 11)} golge={false} />}
    </Sahne>
  );
};

/** S7: kapak ağı büyüteci — delikler dalgadan çok küçük, dalga geri seker, ışık geçer. */
const Buyutec: React.FC<{ T: number; u: number }> = ({ T, u }) => {
  const cx = 560, cy = 590, R = 310 * ob(u);
  const ag = cx + 10; // ağın ortası
  const gel = io(lin(T, 20.0, 22.4)); // dalga ağa ulaşır
  const sek = io(lin(T, 23.6, 24.9)); // geri seker
  const isikO = lin(T, 21.5, 22.0);
  const L = 300; // ekrandaki dalga boyu (~12 cm)
  const dalga = (x0: number, x1: number, yon: number) => Array.from({ length: 50 }, (_, i) => {
    const x = x0 + (i / 49) * (x1 - x0);
    return `${i ? 'L' : 'M'}${x} ${cy + Math.sin(((x - cx) / L) * Math.PI * 2 - yon * T * 7) * 90}`;
  }).join(' ');
  const on = cx - R + (ag - 40 - (cx - R)) * gel;
  return (
    <g>
      <defs>
        <clipPath id="y7-buyutec"><circle cx={cx} cy={cy} r={R} /></clipPath>
        <pattern id="y7-ag" x={ag - 35} y={0} width={70} height={36} patternUnits="userSpaceOnUse">
          <rect width={70} height={36} fill="#3B3150" />
          <path d="M0 0 H70 M0 36 H70" stroke="#5C5078" strokeWidth={3} /><circle cx={35} cy={19} r={9} fill="#120C22" /><circle cx={35} cy={18} r={7} fill="#FFB25C" opacity={0.95} /><path d="M12 6 h9 M50 30 h9" stroke="#8A7CAA" strokeWidth={3} strokeLinecap="round" />
        </pattern>
      </defs>
      <path d={`M${cx + R * 0.66} ${cy + R * 0.76} L${KAPAK_C[0] - 30} ${KAPAK_C[1] - 70}`} stroke={KREM} strokeWidth={6} strokeDasharray="14 12" opacity={u} />
      <circle cx={KAPAK_C[0] - 30} cy={KAPAK_C[1] - 70} r={28} fill="none" stroke={KREM} strokeWidth={6} opacity={u} />
      <path d={`M${cx + R * 0.74} ${cy + R * 0.74} l118 118`} stroke={INK} strokeWidth={62} strokeLinecap="round" /><path d={`M${cx + R * 0.78} ${cy + R * 0.78} l106 106`} stroke="#A9683A" strokeWidth={44} strokeLinecap="round" /><path d={`M${cx + R * 0.86} ${cy + R * 0.8} l80 80`} stroke="#EBAF6C" strokeWidth={8} strokeLinecap="round" />
      <circle cx={cx + 6} cy={cy + 10} r={R + 20} fill="#120818" opacity={0.45} /><circle cx={cx} cy={cy} r={R + 20} fill={INK} /><circle cx={cx} cy={cy} r={R + 10} fill="none" stroke="#D9A05A" strokeWidth={11} />
      <g clipPath="url(#y7-buyutec)">
        <rect x={cx - R} y={cy - R} width={R + 10} height={R * 2} fill="#3A1A20" />
        <rect x={ag} y={cy - R} width={R} height={R * 2} fill="#2A2442" />
        <text x={cx - 125} y={cy - 172} textAnchor="middle" fontFamily={fontDuz} fontSize={36} fill={KREM}>INSIDE</text>
        <text x={cx + 138} y={cy - 172} textAnchor="middle" fontFamily={fontDuz} fontSize={36} fill={KREM}>OUTSIDE</text>
        {/* gelen büyük mikrodalga */}
        <path d={dalga(cx - R, on, 1)} stroke={SARI} strokeWidth={16} fill="none" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 12px #FFB25C)' }} />
        {/* geri seken dalga */}
        {sek > 0 && <path d={dalga(ag - 40 - (ag - 40 - (cx - R)) * sek, ag - 40, -1)} stroke="#FFE08A" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.85} />}
        {/* ışık: küçük dalgacıklar deliklerden geçer */}
        {Array.from({ length: 8 }, (_, i) => {
          const yy = cy - 252 + i * 72 + 18;
          const ph = (T * 0.9 + i * 0.13) % 1;
          const x = cx - R + 40 + ph * (R * 2 - 80);
          return (
            <path key={i} d={Array.from({ length: 10 }, (_, k) => `${k ? 'L' : 'M'}${x + k * 6} ${yy + Math.sin(k * 1.6 + T * 30) * 5}`).join(' ')}
              stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={isikO} />
          );
        })}
        {/* metal ağ (delikli) */}
        <rect x={ag - 35} y={cy - R} width={70} height={R * 2} fill="url(#y7-ag)" stroke="#120C22" strokeWidth={4} />
        {/* ölçüler */}
        <g opacity={lin(T, 21.1, 21.5)}>
          <path d={`M${cx - 270} ${cy + 120} h${L - 30} M${cx - 270} ${cy + 105} v30 M${cx - 270 + L - 30} ${cy + 105} v30`} stroke={SARI} strokeWidth={6} />
          <text x={cx - 105} y={cy + 175} textAnchor="middle" fontFamily={fontDuz} fontSize={36} fill={SARI} stroke={INK} strokeWidth={6} paintOrder="stroke">wave ≈ 12 cm</text>
          <path d={`M${ag + 60} ${cy - 92} L${ag + 14} ${cy - 104}`} stroke={KREM} strokeWidth={5} />
          <text x={ag + 66} y={cy - 74} fontFamily={fontDuz} fontSize={32} fill={KREM} stroke={INK} strokeWidth={6} paintOrder="stroke">hole ≈ 1 mm</text>
        </g>
      </g>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={KREM} strokeWidth={10} />
      <path d={`M${cx - R * 0.86} ${cy - R * 0.2} A${R * 0.88} ${R * 0.88} 0 0 1 ${cx - R * 0.36} ${cy - R * 0.8}`} stroke="#fff" strokeWidth={13} fill="none" strokeLinecap="round" opacity={0.4} />
    </g>
  );
};

/* ---------------- sunucu Çizgi (iç görünümlerde, tam boy, sağ altta) ---------------- */
const SN = { x: 930, y: 1888, s: 0.9 };
const sunucuPoz = (T: number): Poz => {
  const b: Poz = { x: SN.x, y: SN.y, s: SN.s, goz: 'acik', agiz: 'duz', kas: 'kalkik', bakis: [-1, -0.4], golge: true, nefes: true };
  const k = (tx: number, ty: number, side: 1 | -1 = 1) => ik(SN.x, SN.y, SN.s, tx, ty, side);
  if (T < C.alan) {
    const goster = io(lin(T, 3.05, 3.35));
    const sok = io(lin(T, 4.4, 4.6));
    const g = k(800, 1310 + Math.sin(T * 6) * 12, -1);
    return { ...b, goz: sok > 0.5 ? 'sok' : 'acik', agiz: sok > 0.5 ? 'o' : 'duz', egim: 6 * sok, bakis: sok > 0.5 ? [-1, -0.8] : [-0.6, -0.5],
      kolSol: [12 + (g[0] - 12) * goster * (1 - sok) + 100 * sok, 10 + (g[1] - 10) * goster * (1 - sok) + 60 * sok], kolSag: [38, -78] };
  }
  if (T < C.isi) {
    const alan = Math.tanh(Math.sin(T * Math.PI * 2 * 0.9) * 4);
    const taklit = io(lin(T, 10.3, 10.7));
    return { ...b, bakis: [-0.9, -0.8 * alan], bas: -alan * 6 * (0.4 + taklit), egim: alan * 7 * taklit, agiz: taklit > 0.5 ? 'sirit' : 'o',
      kolSag: [12 + 150 * taklit * (alan > 0 ? 1 : 0.2), 10 + 30 * taklit], kolSol: [12 + 150 * taklit * (alan < 0 ? 1 : 0.2), 10 + 30 * taklit] };
  }
  if (T < C.patates) {
    const yel = Math.sin(T * 22);
    return { ...b, goz: 'sikis', agiz: 'acik', kas: 'uzgun', bakis: [-0.6, 0], egim: -3,
      kolSag: [150 + yel * 18, 70 + yel * 20], kolSol: [12, 10], bas: yel * 2 };
  }
  const sol = io(lin(T, 15.6, 15.9)) * (1 - io(lin(T, 18.7, 19.0)));
  const orta = io(lin(T, 18.85, 19.15));
  const g1 = k(700, 1250 + Math.sin(T * 5) * 16, -1);
  const g2 = k(690, 1180, -1);
  return { ...b, goz: orta > 0.5 ? 'mutlu' : 'acik', agiz: orta > 0.5 ? 'sirit' : 'o', bakis: [-1, -0.5],
    kolSag: [38, -78], kolSol: sol > 0.01 ? [12 + (g1[0] - 12) * sol, 10 + (g1[1] - 10) * sol] : orta > 0.01 ? [12 + (g2[0] - 12) * orta, 10 + (g2[1] - 10) * orta] : [12, 10] };
};
const sunucuPozY = yumusat(sunucuPoz, 0);
const Sunucu: React.FC<{ T: number }> = ({ T }) => {
  const p = sunucuPozY(T);
  const ter = T >= C.isi && T < C.patates;
  return (
    <g>
      <ellipse cx={p.x} cy={SN.y + 4} rx={90} ry={14} fill="#000" opacity={0.4} />
      <Cizgi {...p} />
      {ter && [0, 1].map((i) => <path key={i} d={`M${SN.x - 60 + i * 120} ${1360 + ((T * 90 + i * 20) % 50)} q8 14 0 22 q-8 -8 0 -22`} fill="#8FD3FF" stroke={INK} strokeWidth={2} />)}
    </g>
  );
};

/* ---------------- S3: magnetron dalgaları doldurur ---------------- */
const IC = { x0: 141, x1: 977, y0: 300, y1: 1590 };
const MAG: [number, number] = [985, 960];

/** Duvarlardan seken dalga: yolu (x, y) noktaları, ilerleme p (0..1+). */
const SekenDalga: React.FC<{ T: number; bas: number; y0: number; egim: number; o?: number }> = ({ T, bas, y0, egim, o = 1 }) => {
  const L = (T - bas) * 1400; // ön cephenin aldığı yol (px)
  if (L <= 0) return null;
  const W = IC.x1 - 40 - (IC.x0 + 20);
  const nokta = (s: number): [number, number] => {
    const k = Math.floor(s / W);
    const r = s - k * W;
    const x = k % 2 === 0 ? IC.x1 - 40 - r : IC.x0 + 20 + r;
    return [x, y0 + s * egim];
  };
  const bas0 = Math.max(0, L - 1800);
  const pts: string[] = [];
  for (let s = bas0, i = 0; s <= L; s += 14, i++) {
    const [x, y] = nokta(s);
    const yy = y + Math.sin(s / 40 - T * 18) * 22;
    pts.push(`${i ? 'L' : 'M'}${x} ${Math.min(IC.y1 - 300, Math.max(IC.y0 + 60, yy))}`);
  }
  return <path d={pts.join(' ')} stroke={SARI} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o} style={{ filter: 'drop-shadow(0 0 10px #FFB25C)' }} />;
};

const Magnetron: React.FC<{ T: number }> = ({ T }) => {
  const t = T - C.ic;
  const n = lin(T, 3.1, 3.5);
  const isi = 0.6 + 0.4 * Math.sin(T * 16);
  return (
    <Sahne ad="y7/mw-ic" u={lin(T, C.ic, C.alan)} ox={600} oy={1000}>
      <IcCan t={T} ter={0.35 + 0.5 * lin(T, 4.4, 5.8)} />
      <Toz t={T} x0={160} x1={960} y0={320} y1={1500} />
      {/* x-ışını görünümünde magnetron (sağ duvarın arkasında) */}
      <g opacity={n}>
        <rect x={MAG[0] - 70} y={MAG[1] - 110} width={140} height={220} rx={16} fill="#3A2A44" stroke={KREM} strokeWidth={5} strokeDasharray="12 8" />
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={MAG[0] - 60} y={MAG[1] - 96 + i * 34} width={120} height={14} rx={4} fill="#5A4664" />)}
        {[-88, 88].map((d) => <g key={d}><rect x={MAG[0] - 56} y={MAG[1] + d - 13} width={112} height={26} rx={6} fill={d < 0 ? '#C8483A' : '#3B7FB5'} stroke={INK} strokeWidth={4} /><text x={MAG[0]} y={MAG[1] + d + 9} textAnchor="middle" fontFamily={fontDuz} fontSize={24} fill="#fff">{d < 0 ? 'N' : 'S'}</text></g>)}
        <circle cx={MAG[0]} cy={MAG[1]} r={56} fill="#C8743A" stroke={INK} strokeWidth={5} />{Array.from({ length: 8 }, (_, i) => <circle key={`o${i}`} cx={MAG[0] + Math.cos(i * 0.785) * 43} cy={MAG[1] + Math.sin(i * 0.785) * 43} r={9} fill="#3A1A20" stroke="#FFC98A" strokeWidth={2} />)}
        {Array.from({ length: 6 }, (_, i) => { const a = T * 9 + i * 1.047; return <circle key={`e${i}`} cx={MAG[0] + Math.cos(a) * 30} cy={MAG[1] + Math.sin(a) * 30} r={5} fill="#8FE3FF" stroke={INK} strokeWidth={1.5} />; })}
        <circle cx={MAG[0]} cy={MAG[1]} r={24} fill={MERCAN} opacity={0.5 + 0.4 * isi} />
        <circle cx={MAG[0]} cy={MAG[1]} r={22} fill={SARI} />
        <circle cx={MAG[0]} cy={MAG[1]} r={90 + 20 * isi} fill={SARI} opacity={0.12} />
        {/* dalga kılavuzu -> mika levha */}
        <path d={`M${MAG[0] - 70} ${MAG[1] - 40} H905`} stroke={SARI} strokeWidth={10} opacity={0.6} strokeDasharray="20 14" strokeDashoffset={-T * 120} />
      </g>
      <Kase t={T} don={t * 1.8} kaynar={0.2 + 0.3 * lin(T, 4.4, 5.8)} buhar={0.4 + 0.4 * lin(T, 4.4, 5.8)} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <SekenDalga key={i} T={T} bas={3.7 + i * 0.28} y0={830 + (i % 3) * 120} egim={(i % 2 ? 1 : -1) * 0.04} o={0.95 - (i % 3) * 0.12} />
      ))}
      {/* etiket */}
      <g opacity={lin(T, 3.15, 3.4)} transform={`translate(0 ${Math.sin(T * 3) * 4})`}>
        <path d={`M${MAG[0] - 40} ${MAG[1] + 120} L860 1260`} stroke={KREM} strokeWidth={5} />
        <rect x={560} y={1246} width={320} height={66} rx={14} fill="#120C22" opacity={0.85} />
        <text x={720} y={1292} textAnchor="middle" fontFamily={fontDuz} fontSize={38} fill={KREM}>MAGNETRON</text>
      </g>
      <Sunucu T={T} />
    </Sahne>
  );
};

/* ---------------- S4-S5: alan döner, moleküller peşinden, çarpışma = ısı ---------------- */
const Molekuller: React.FC<{ T: number }> = ({ T }) => {
  // yavaşlatılmış alan: 1.6 Hz kare dalga, yumuşak geçiş
  const faz = Math.sin(T * Math.PI * 2 * 0.9);
  const alan = Math.tanh(faz * 4); // -1..1
  const kaos = lin(T, C.isi, C.isi + 0.8);
  const isi = lin(T, C.isi + 0.4, C.patates - 0.2);
  const say = lin(T, 7.3, 9.9);
  const sayi = Math.round(2.45e9 * io(say));
  const u = lin(T, C.alan, C.patates);
  return (
    <Sahne ad="y7/mw-ic" u={u} ox={551} oy={1000} z0={1.0} karart={0.62}>
      {/* çorba kesiti: yakın plan pencere */}
      <defs>
        <clipPath id="y7-corba"><rect x={110} y={440} width={860} height={900} rx={60} /></clipPath>
        <radialGradient id="y7-corba-g" cx="0.5" cy="0.5" r="0.7">
          <stop offset="0" stopColor={isi > 0.5 ? '#FF9A4A' : '#F0A35A'} />
          <stop offset="1" stopColor={isi > 0.5 ? '#C2401E' : '#B8642A'} />
        </radialGradient>
      </defs>
      <rect x={110} y={440} width={860} height={900} rx={60} fill="url(#y7-corba-g)" stroke={KREM} strokeWidth={8} />
      <g clipPath="url(#y7-corba)">
        <rect x={110} y={440} width={860} height={900} fill="#FF3A1A" opacity={isi * 0.35 * (0.8 + 0.2 * Math.sin(T * 20))} />
        {/* konveksiyon akıntıları ve kabarcıklar */}
        {[0, 1, 2, 3].map((k) => <path key={`ak${k}`} d={`M${190 + k * 220} 1300 q-90 -260 0 -520 q60 -150 130 -20 q60 300 -30 520`} stroke="#FFE2A0" strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="60 50" strokeDashoffset={-T * (50 + 160 * isi)} opacity={0.28} />)}
        {Array.from({ length: 22 }, (_, i) => { const ph = (T * (0.18 + 0.5 * isi) + r1(i + 260)) % 1, r = 6 + r1(i + 261) * 13; const x = 150 + r1(i + 262) * 780, y = 1330 - ph * 880; return <g key={`kb${i}`} opacity={(0.4 + 0.4 * isi) * Math.sin(ph * Math.PI)}><circle cx={x} cy={y} r={r} fill="#FFF0D0" fillOpacity={0.25} stroke="#FFF0D0" strokeWidth={3} /><circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.24} fill="#fff" /></g>; })}
        <path d={`M110 470 ${Array.from({ length: 22 }, (_, i) => `L${110 + i * 41} ${474 + Math.sin(i * 0.9 + T * (3 + 9 * isi)) * (5 + 7 * isi)}`).join(' ')} V430 H110 Z`} fill="#FFF0D0" opacity={0.35} />
        {Array.from({ length: 16 }, (_, i) => {
          const gx = 250 + (i % 4) * 195, gy = 560 + Math.floor(i / 4) * 195;
          const gecik = r1(i + 120) * 0.25; // biraz geriden gelir
          const f = Math.tanh(Math.sin((T - gecik) * Math.PI * 2 * 0.9) * 4);
          const hedef = 90 + 90 * f; // dipol alana hizalanır: H ucu alan yönüne bakar
          const sallan = kaos * (Math.sin(T * 31 + i * 2.1) * 40 + Math.sin(T * 47 + i) * 25);
          const jx = kaos * Math.sin(T * 53 + i * 3) * 16, jy = kaos * Math.cos(T * 41 + i * 5) * 16;
          return <H2OD key={i} x={gx + jx} y={gy + jy} aci={hedef + sallan} s={1.75} sicak={isi > 0.35} />;
        })}
        {/* yağ halkaları ve sebze parçaları */}
        {Array.from({ length: 7 }, (_, i) => <g key={`s${i}`} transform={`translate(${170 + r1(i + 230) * 740} ${500 + r1(i + 231) * 780}) rotate(${T * 20 + i * 50})`} opacity={0.4}>{i % 2 ? <g><circle r={33} fill="#FF7A2E" stroke="#A8481C" strokeWidth={5} /><circle r={16} fill="#FFA35A" />{[0, 60, 120, 180, 240, 300].map((q) => <path key={q} d="M18 0 h9" stroke="#C8541C" strokeWidth={4} transform={`rotate(${q})`} strokeLinecap="round" />)}</g> : <g><path d="M0 34 V0 M0 10 Q-34 4 -30 -20 Q-8 -20 0 0 Q8 -26 32 -18 Q32 8 0 14" fill="#6FB04A" stroke="#2E5A1E" strokeWidth={5} strokeLinejoin="round" /></g>}</g>).reverse()}
        {/* çarpışma kıvılcımları */}
        {kaos > 0 && Array.from({ length: 10 }, (_, i) => {
          const ph = (T * 3 + r1(i + 150)) % 1;
          const x = 260 + r1(i + 151 + Math.floor(T * 3)) * 560, y = 560 + r1(i + 152 + Math.floor(T * 3)) * 640;
          return <g key={i} opacity={Math.sin(ph * Math.PI) * kaos}><path d={`M${x - 20} ${y} L${x + 20} ${y} M${x} ${y - 20} L${x} ${y + 20}`} stroke="#FFF4B0" strokeWidth={6} strokeLinecap="round" /></g>;
        })}
      </g>
      {/* alan okları (sol/sağ) */}
      {[150, 930].map((x, i) => (
        <g key={i} transform={`translate(${x} 890) scale(1 ${alan})`} opacity={1 - kaos * 0.4}>
          <path d="M0 330 V-300" stroke={SARI} strokeWidth={22} strokeLinecap="round" />
          <path d="M-44 -250 L0 -320 L44 -250" stroke={SARI} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      <text x={540} y={1312} textAnchor="middle" fontFamily={fontDuz} fontSize={40} fill={KREM} stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={1 - kaos}>shown ~1,000,000,000× slower</text>
      {/* sayaç */}
      <g opacity={lin(T, 7.2, 7.4) * (1 - lin(T, C.isi - 0.2, C.isi))}>
        <rect x={110} y={1366} width={620} height={100} rx={24} fill="#120C22" opacity={0.9} stroke={SARI} strokeWidth={4} />
        <text x={420} y={1436} textAnchor="middle" fontFamily={fontDuz} fontSize={54} fill={SARI}>{sayi.toLocaleString('en-US')} /s</text>
      </g>
      {/* termometre */}
      <g transform="translate(1010 1000)" opacity={lin(T, C.isi, C.isi + 0.3)}>
        <rect x={-26} y={-300} width={52} height={330} rx={26} fill="#F4EEDD" stroke={INK} strokeWidth={5} />
        <rect x={-14} y={-280 + 270 * (1 - isi)} width={28} height={290 - 270 * (1 - isi)} rx={14} fill="#E8413A" />
        <circle cx={0} cy={50} r={46} fill="#E8413A" stroke={INK} strokeWidth={5} />
      </g>
      <Sunucu T={T} />
    </Sahne>
  );
};

/* ---------------- S6: patates kesiti — dalgalar derinde zayıflar ---------------- */
const Patates: React.FC<{ T: number }> = ({ T }) => {
  const t = T - C.patates;
  const ic = lin(T, 15.4, 19.6); // ısının içeri ilerlemesi
  const cx = 551, cy = 1040, rx = 330, ry = 250;
  return (
    <Sahne ad="y7/mw-ic" u={lin(T, C.patates, C.kapak)} ox={551} oy={1100} karart={0.35}>
      <defs>
        <radialGradient id="y7-pat" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#F6E7B0" />
          <stop offset={`${Math.max(0.05, 0.9 - ic * 0.55)}`} stopColor="#F6E7B0" />
          <stop offset={`${Math.max(0.3, 0.97 - ic * 0.4)}`} stopColor="#FFB347" />
          <stop offset="1" stopColor="#E8413A" />
        </radialGradient>
        <clipPath id="y7-pat-c"><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath>
      </defs>
      {/* patatesin oturduğu porselen tabak (fondaki kâseyi örter) */}
      <ellipse cx={cx + 8} cy={1392} rx={318} ry={78} fill="#1A0E22" opacity={0.45} />
      <ellipse cx={cx} cy={1372} rx={312} ry={80} fill="url(#e7-seramik)" stroke={INK} strokeWidth={6} /><ellipse cx={cx} cy={1366} rx={284} ry={66} fill="none" stroke="#3B7FB5" strokeWidth={6} />
      <ellipse cx={cx} cy={1360} rx={222} ry={48} fill="#D9BC9C" stroke="#A88468" strokeWidth={4} /><path d={`M${cx - 292} 1360 Q${cx - 240} 1312 ${cx - 120} 1302`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
      <ellipse cx={cx + 10} cy={1330} rx={190} ry={34} fill="#3A1E18" opacity={0.5} />
      <g transform={`rotate(${Math.sin(t * 0.8) * 3} ${cx} ${cy})`}>
        <ellipse cx={cx + 8} cy={cy + 14} rx={rx + 30} ry={ry + 28} fill="#6E4422" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * 6.28; return <path key={`kb${i}`} d={`M${cx + 8 + Math.cos(a) * (rx + 22)} ${cy + 14 + Math.sin(a) * (ry + 20)} l${Math.cos(a + 1.4) * 14} ${Math.sin(a + 1.4) * 12}`} stroke="#A87444" strokeWidth={4} strokeLinecap="round" />; })}
        <ellipse cx={cx} cy={cy} rx={rx + 14} ry={ry + 14} fill="#B07C46" stroke={INK} strokeWidth={5} /><ellipse cx={cx} cy={cy} rx={rx + 7} ry={ry + 7} fill="none" stroke="#E8BE84" strokeWidth={4} strokeDasharray="22 9" />
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#y7-pat)" />
        <g clipPath="url(#y7-pat-c)" opacity={0.5}>
          {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={cx - rx + r1(i + 170) * rx * 2} cy={cy - ry + r1(i + 171) * ry * 2} r={6 + r1(i + 172) * 10} fill="#fff" opacity={0.25} />)}
          {/* nişasta hücreleri ve ısınan kenarda titreyen kabarcıklar */}
          {Array.from({ length: 46 }, (_, i) => { const a = i * 2.4, d = Math.sqrt((i + 0.5) / 46) * 0.93; return <path key={`h${i}`} d="M-17 -9 L-3 -18 L15 -11 L18 6 L4 17 L-14 9 Z" fill="none" stroke={d * 1.05 > 1 - ic * 0.55 ? '#FFE9B0' : '#D9BE74'} strokeWidth={4} strokeLinejoin="round" opacity={0.85} transform={`translate(${cx + Math.cos(a) * d * rx} ${cy + Math.sin(a) * d * ry}) rotate(${i * 37})`} />; })}
          {Array.from({ length: 22 }, (_, i) => { const a = i * 0.29 * 2.1, ph = (T * 1.6 + r1(i + 190)) % 1; return <circle key={`s${i}`} cx={cx + Math.cos(a) * rx * 0.9} cy={cy + Math.sin(a) * ry * 0.9 - ph * 18} r={9 * Math.sin(ph * Math.PI) * lin(T, 16.5, 18)} fill="#FFF4C4" stroke="#C8502A" strokeWidth={3} />; })}
        </g>
      </g>
      {/* sıcak kenardan tüten buhar */}
      <Buhar x={cx} y={cy - ry - 24} t={T} s={1.1} o={0.7 * lin(T, 17, 18.4)} n={6} />
      <clipPath id="y7-firin"><rect x={150} y={300} width={820} height={1290} /></clipPath>
      {/* sol ve sağdan giren dalgalar, derinde sönümlenir */}
      <g clipPath="url(#y7-firin)">{[-1, 1].map((yon) => [0, 1, 2].map((i) => {
        const y = cy - 140 + i * 140;
        const kenar = cx + yon * -rx;
        const pts: string[] = [];
        for (let k = 0; k <= 60; k++) {
          const d = (k / 60) * 520; // dışarıdan içeri mesafe
          const x = cx + yon * -(rx + 220) + yon * d;
          const icerde = Math.max(0, yon * (x - kenar));
          const A = 30 * Math.exp(-icerde / 90);
          pts.push(`${k ? 'L' : 'M'}${x} ${y + Math.sin(d / 36 - T * 10) * A}`);
        }
        return <path key={`${yon}${i}`} d={pts.join(' ')} stroke={SARI} strokeWidth={8} fill="none" strokeLinecap="round" opacity={lin(T, 15.0 + i * 0.1, 15.4 + i * 0.1)} />;
      }))}</g>
      <g opacity={lin(T, 18.6, 18.9)}>
        <text x={cx} y={cy + ry + 196} textAnchor="middle" fontFamily={fontDuz} fontSize={52} fill={MERCAN} stroke={INK} strokeWidth={8} paintOrder="stroke">HOT EDGE</text>
      </g>
      <g opacity={lin(T, 18.9, 19.2)}>
        <text x={cx} y={cy + 16} textAnchor="middle" fontFamily={fontDuz} fontSize={44} fill="#7A5A2A">still cool</text>
      </g>
      <Sunucu T={T} />
    </Sahne>
  );
};

/* ---------------- yazılar ---------------- */
const BASLIK: [number, number, string, number][] = [
  [C.geri + 0.3, C.ic, 'NO FIRE?', 300],
  [C.ic + 0.2, C.alan, 'MICROWAVES', 250],
  [C.alan, C.isi, 'FIELD FLIPS\n2.45 BILLION×/S', 230],
  [14.2, C.patates, 'JOSTLING = HEAT', 250],
  [C.patates + 0.3, C.kapak, 'WEAKER\nWITH DEPTH', 250],
  [C.kapak + 0.6, C.son, 'HOLES < WAVES', 150],
];

/** Efektler: [dosya, ses saniyesi, kazanç]. */
const EFEKT: [string, number, number][] = [
  ['y7/kaynama', 0, 0.5], ['y7/buhar', 0.05, 0.6],
  ['y7/geri-sar', C.geri, 0.55],
  ['y7/mw-beep', 1.05, 0.5],
  ['whoosh', C.ic - 0.1, 0.12],
  ['y7/zap', 3.15, 0.35],
  ['whoosh', C.alan - 0.08, 0.12],
  ['y7/zap', 7.0, 0.25], ['y7/zap', 8.1, 0.25], ['y7/zap', 9.2, 0.25],
  ['y7/titresim', C.isi, 0.55], ['y7/sicak', 14.2, 0.45],
  ['whoosh', C.patates - 0.08, 0.12],
  ['y7/sicak', 16.0, 0.3],
  ['whoosh', C.kapak - 0.08, 0.12],
  ['y7/buyutec', C.kapak + 0.45, 0.5],
  ['y7/sekme', 24.1, 0.45],
  ['y7/mw-ding', C.son, 0.55], ['y7/vii', C.son + 0.05, 0.3], ['y7/boing', C.son + 0.42, 0.45],
];

export const Y7O1: React.FC = () => {
  const f = useCurrentFrame();
  const T = f / FPS - OFF;
  let sahne: React.ReactNode;
  let geri = 0;
  if (T < C.geri) sahne = <OnGosterim t={Math.max(0, T)} />;
  else if (T < C.mutfak) {
    // geri sarma: ön gösterim hızla geri oynar
    geri = lin(T, C.geri, C.mutfak);
    sahne = <OnGosterim t={C.geri * (1 - geri)} />;
  } else if (T < C.ic) sahne = <Mutfak T={T} />;
  else if (T < C.alan) sahne = <Magnetron T={T} />;
  else if (T < C.patates) sahne = <Molekuller T={T} />;
  else if (T < C.kapak) sahne = <Patates T={T} />;
  else sahne = <Mutfak T={T} />;
  const b = BASLIK.find(([a, z]) => T >= a && T < z);
  const mutfakta = (T >= C.mutfak && T < C.ic) || T >= C.kapak;
  const bu = b ? ob(lin(T, b[0], b[0] + 0.22)) : 1;
  // kesimlerde kısa beyaz parlama
  const kesim = [C.mutfak, C.ic, C.alan, C.patates, C.kapak].map((c) => tepe(T, c - 0.03, c, c, c + 0.07)).reduce((a, x) => Math.max(a, x), 0);
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      {sahne}
      <AcilisVurgu f={f} cx={551} cy={1050} bit={C.geri} />
      {geri > 0 && (
        <AbsoluteFill>
          {Array.from({ length: 24 }, (_, i) => <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: ((i * 80 + f * 37) % 1920), height: 6, background: 'rgba(255,255,255,0.18)' }} />)}
          <div style={{ position: 'absolute', left: 60, top: 64, fontFamily: fontDuz, fontSize: 64, color: KREM, background: 'rgba(14,17,23,0.75)', padding: '6px 26px', borderRadius: 16 }}>◀◀</div>
        </AbsoluteFill>
      )}
      {kesim > 0 && <AbsoluteFill style={{ background: '#FFF4DC', opacity: kesim * 0.22 }} />}
      {b && <div style={{ position: 'absolute', inset: 0, transform: `scale(${0.6 + 0.4 * bu})`, transformOrigin: `540px ${b[3] + 60}px` }}><Baslik s={b[2]} y={b[3]} boy={b[2].length > 14 ? 84 : 96} /></div>}
      <Sequence from={Math.round(OFF * FPS)} durationInFrames={Math.round((SES + 0.1) * FPS)}>
        <div style={{ position: 'absolute', left: mutfakta ? 400 : 40, right: mutfakta ? 40 : 290, bottom: 330, display: 'flex', justifyContent: 'center', textAlign: 'center' }}>
          <Caption words={words} color="#fff" accent="#FFD54A" size={70} style={{ fontFamily: fontDuz, transformOrigin: 'center', textShadow: `0 4px 0 ${INK}, 0 0 20px rgba(0,0,0,0.9)`, WebkitTextStroke: `2px ${INK}` }} />
        </div>
      </Sequence>
      <div style={{ position: 'absolute', right: 44, top: 60, fontFamily: fontDuz, fontSize: 40, color: KREM, opacity: 0.85 }}>ucler.</div>
      <Sequence from={Math.round(OFF * FPS)}>
        <Audio src={staticFile('shorts/y7/o1/ses.mp3')} />
      </Sequence>
      <Sequence from={Math.round((C.mutfak + 0.2 + OFF) * FPS)} durationInFrames={Math.round((C.son - C.mutfak) * FPS)}>
        <Audio src={staticFile('sfx/y7/mw-hum.mp3')} loop volume={0.12} />
      </Sequence>
      {EFEKT.map(([ad, sn, v], i) => (
        <Sequence key={`e${i}`} from={Math.max(0, Math.round((sn + OFF) * FPS))} durationInFrames={FPS * 4}>
          <Audio src={staticFile(`sfx/${ad}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
