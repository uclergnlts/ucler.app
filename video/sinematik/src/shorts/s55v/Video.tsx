/**
 * S-55V (komedi, Üçler 12 Ara 2026 senaryosu "Your Butt Is a 3D Printer"): koca popolu vombat tuvalette ıkınır,
 * küp kaka popo taşınca klozete değil yere düşer (CLUNK + oyun-bloğu sesi), koala oda arkadaşı kapıda donup kalır:
 * "Bro... why does your butt sound like a video game?". Kamera geri çekilir: bütün ev küplerden. Vombat: "In this economy?
 * I'm building my own house." Sonda freeze frame + kaydedilecek bilgi (Yang vd., Soft Matter 2021: günde 80-100 küp).
 * DÖNGÜ: 15.95 sn'de vombat yeniden ıkınmaya döner (tl = t - 18), freeze 16.1-17.7 arası tl = -0.3'te durur; 18 sn = 0 sn.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { fontDuz } from '../../fonts';
import { FPS } from '../ortak';
import { io, lin } from '../sessiz/kit';
import AGIZ from './agiz.json';

export const S55V_SURE = 18;
export const S55V_FRAMES = Math.round(S55V_SURE * FPS);

/* ---------------- zaman ---------------- */
const FREEZE0 = 16.1;
const FREEZE1 = 17.7;
const DONUS = 15.95;
/** Döngü zamanı: açılış (0-3) ve kapanış (15.95-18) aynı ıkınma çekimini paylaşır. */
const tlOf = (t: number) => (t < DONUS ? t : t < FREEZE0 ? t - 16.4 : t < FREEZE1 ? -0.3 : t - 18);
const L1 = 6.3; // koala repliği
const L2 = 13.3; // vombat repliği
const agiz = (t: number, bas: number, dizi: number[]) => {
  const i = Math.floor((t - bas) * FPS);
  if (i < 0 || i >= dizi.length) return 0;
  const a = dizi[i];
  const b = dizi[Math.min(dizi.length - 1, i + 1)];
  const f = (t - bas) * FPS - i;
  return a + (b - a) * f;
};

/* ---------------- yardımcılar ---------------- */
const yay = (t: number, vurus: [number, number][], faz = 0) => {
  let j = 0;
  for (const [ti, A] of vurus) {
    const d = t - ti;
    if (d > 0 && d < 2.2) j += A * Math.exp(-d * 4.8) * Math.sin(d * 24 - faz);
  }
  return j;
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------------- renkler ---------------- */
const OL = '#2A1B12';
const F1 = '#9B7656';
const F2 = '#C7A27D';
const F3 = '#5E4230';
const KUP_A = '#A47A54';
const KUP_B = '#6E4A2E';
const GECE = '#0B0D16';

/* ---------------- dünya ölçüleri ---------------- */
const C = 50; // küp
const ZEMIN = 1000; // banyo zemini
const SEAT_Y = 680;
const SEAT_X0 = 300;
const SEAT_X1 = 565;
const VX = 395; // vombatın oturma noktası
const KX = 1150; // koala
const KUP_X = 205; // düşen küp merkezi x

/* ================================================================ desenler ================================================================ */
const Desenler: React.FC = () => (
  <defs>
    <linearGradient id="v-kg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={KUP_A} />
      <stop offset="1" stopColor={KUP_B} />
    </linearGradient>
    <linearGradient id="v-kga" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#6F5038" />
      <stop offset="1" stopColor="#47301F" />
    </linearGradient>
    {/* kesit küpleri (ön yüz) */}
    <pattern id="v-kup" width={C} height={C} patternUnits="userSpaceOnUse">
      <rect width={C} height={C} fill="#2E1D10" />
      <rect x={1.6} y={1.6} width={C - 3.2} height={C - 3.2} rx={6} fill="url(#v-kg)" />
      <path d={`M5 ${C - 7} V7 Q7 5 9 5 H${C - 7}`} stroke="#D2A97E" strokeWidth={2.2} fill="none" opacity={0.55} strokeLinecap="round" />
      <path d={`M${C - 5} 9 V${C - 7} Q${C - 7} ${C - 5} ${C - 9} ${C - 5} H8`} stroke="#2A170A" strokeWidth={2.6} fill="none" opacity={0.5} strokeLinecap="round" />
      <path d="M14 18 l7 3 M30 30 l5 -6 M19 36 l8 1 M36 14 l3 6" stroke="#E2C29A" strokeWidth={1.6} opacity={0.45} strokeLinecap="round" />
    </pattern>
    {/* oda arka duvarı küpleri: daha koyu */}
    <pattern id="v-kupa" width={C} height={C} patternUnits="userSpaceOnUse">
      <rect width={C} height={C} fill="#23150A" />
      <rect x={1.6} y={1.6} width={C - 3.2} height={C - 3.2} rx={6} fill="url(#v-kga)" />
      <path d={`M5 ${C - 7} V7 Q7 5 9 5 H${C - 7}`} stroke="#A9835C" strokeWidth={2} fill="none" opacity={0.45} strokeLinecap="round" />
      <path d="M14 18 l7 3 M30 30 l5 -6 M19 36 l8 1" stroke="#C9A57E" strokeWidth={1.4} opacity={0.3} strokeLinecap="round" />
    </pattern>
    {/* küp ton çeşitliliği */}
    <pattern id="v-ton" width={C * 7} height={C * 5} patternUnits="userSpaceOnUse">
      {Array.from({ length: 35 }).map((_, i) => {
        const h = hash(i + 3);
        if (h > 0.45) return null;
        return <rect key={i} x={(i % 7) * C + 2} y={Math.floor(i / 7) * C + 2} width={C - 4} height={C - 4} rx={6} fill={h < 0.22 ? '#000' : '#FFE6C4'} opacity={h < 0.22 ? 0.16 : 0.1} />;
      })}
    </pattern>
    <radialGradient id="v-fur" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stopColor={F2} />
      <stop offset="0.55" stopColor={F1} />
      <stop offset="1" stopColor={F3} />
    </radialGradient>
    <radialGradient id="v-popo" cx="0.42" cy="0.28" r="0.82">
      <stop offset="0" stopColor="#D3AE88" />
      <stop offset="0.5" stopColor={F1} />
      <stop offset="1" stopColor="#4B3324" />
    </radialGradient>
    <radialGradient id="v-kgri" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stopColor="#C3C8D2" />
      <stop offset="0.6" stopColor="#8E95A3" />
      <stop offset="1" stopColor="#5C6372" />
    </radialGradient>
    <linearGradient id="v-porselen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="0.6" stopColor="#E4E8EF" />
      <stop offset="1" stopColor="#AEB5C4" />
    </linearGradient>
    <radialGradient id="v-lamba" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#FFE2A8" stopOpacity={0.55} />
      <stop offset="1" stopColor="#FFE2A8" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="v-oda" cx="0.5" cy="0.25" r="0.75">
      <stop offset="0" stopColor="#FFC877" stopOpacity={0.3} />
      <stop offset="1" stopColor="#000" stopOpacity={0.35} />
    </radialGradient>
    <linearGradient id="v-gok" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#0E0B26" />
      <stop offset="0.6" stopColor="#261C4E" />
      <stop offset="1" stopColor="#3B2A66" />
    </linearGradient>
    <linearGradient id="v-toprak" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#4A3222" />
      <stop offset="1" stopColor="#1E130C" />
    </linearGradient>
    <radialGradient id="v-ay" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#FFF4D6" stopOpacity={0.5} />
      <stop offset="1" stopColor="#FFF4D6" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="v-vig" cx="0.5" cy="0.47" r="0.75">
      <stop offset="0.55" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.75} />
    </radialGradient>
    <filter id="v-yum" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
  </defs>
);

/** Küplerden blok (kesit yüzü): ton çeşitliliği ile. */
const Blok: React.FC<{ x: number; y: number; w: number; h: number; arka?: boolean }> = ({ x, y, w, h, arka }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={arka ? 'url(#v-kupa)' : 'url(#v-kup)'} />
    <rect x={x} y={y} width={w} height={h} fill="url(#v-ton)" />
  </g>
);

/** Tek, hacimli küp kaka (ön yüz + üst + yan). Merkez (x,y), boy b. */
const Kup: React.FC<{ x: number; y: number; b?: number; r?: number; sq?: number; parla?: number }> = ({ x, y, b = 50, r = 0, sq = 0, parla = 0 }) => {
  const d = b * 0.24;
  return (
    <g transform={`translate(${x} ${y + (b / 2) * sq}) rotate(${r}) scale(${1 + 0.25 * sq} ${1 - 0.25 * sq})`}>
      <path d={`M${-b / 2} ${-b / 2} l${d} ${-d} h${b} l${-d} ${d} Z`} fill="#C69C70" stroke={OL} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M${b / 2} ${-b / 2} l${d} ${-d} v${b} l${-d} ${d} Z`} fill="#5A3B24" stroke={OL} strokeWidth={3} strokeLinejoin="round" />
      <rect x={-b / 2} y={-b / 2} width={b} height={b} rx={b * 0.1} fill="url(#v-kg)" stroke={OL} strokeWidth={3} />
      <path d={`M${-b * 0.3} ${-b * 0.12} l${b * 0.14} ${b * 0.05} M${b * 0.05} ${b * 0.14} l${b * 0.1} ${-b * 0.1} M${-b * 0.15} ${b * 0.28} l${b * 0.16} 0`} stroke="#E2C29A" strokeWidth={2} opacity={0.6} strokeLinecap="round" />
      <ellipse cx={-b * 0.22} cy={-b * 0.28} rx={b * 0.16} ry={b * 0.06} fill="#fff" opacity={0.25} />
      {parla > 0 && <rect x={-b / 2 - 10} y={-b / 2 - 10 - d} width={b + 20 + d} height={b + 20 + d} rx={6} fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={parla} />}
    </g>
  );
};

/* ================================================================ vombat ================================================================ */
type Goz = 'sikis' | 'rahat' | 'duz' | 'acik' | 'sok';
type VPoz = { strain: number; squash: number; goz: Goz; bak: [number, number]; don: number; agiz: number; dis: boolean; titre: number; kol: number; jig: [number, number][]; kirp: number };

const Vombat: React.FC<{ x: number; y: number; s: number; t: number; p: VPoz }> = ({ x, y, s, t, p }) => {
  const sh = p.titre * Math.sin(t * 97) * 3.2;
  const shy = p.titre * Math.cos(t * 83) * 1.6;
  const j = 0.03 * Math.sin(t * 2 * Math.PI * 0.7) + yay(t, p.jig) + p.titre * 0.02 * Math.sin(t * 61);
  const j2 = 0.03 * Math.sin(t * 2 * Math.PI * 0.7 + 1.1) + yay(t, p.jig, 0.9);
  const sq = p.squash;
  const nf = 1 - 0.55 * p.don; // burun öne çıkıklığı (kameraya dönünce azalır)
  const noseX = 208 - 40 * p.don;
  const eyeX = 128 - 22 * p.don;
  const kafaRot = -3 * p.strain + 2 * Math.sin(t * 1.3) * (1 - p.strain);
  const kol = p.kol;
  // kol: dizden şapkaya
  const paw: [number, number] = [lerp(170, 285, kol), lerp(-92, -250, kol)];
  const dirsek: [number, number] = [lerp(122, 190, kol), lerp(-175, -175, kol)];
  const ayak = Math.sin(t * 2 * Math.PI * 0.8) * 6 * (1 - p.strain);
  const redO = 0.5 * p.strain;
  const gozCiz = (gx: number, gy: number, k: number) => {
    const g = p.goz;
    if (p.kirp > 0.5 && (g === 'acik' || g === 'duz' || g === 'sok'))
      return <path key={k} d={`M${gx - 13} ${gy} q13 6 26 0`} stroke={OL} strokeWidth={5} fill="none" strokeLinecap="round" />;
    if (g === 'sikis') return <path key={k} d={`M${gx - 15} ${gy - 9} l22 9 l-22 9`} stroke={OL} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    if (g === 'rahat') return <path key={k} d={`M${gx - 14} ${gy + 3} q14 -14 28 0`} stroke={OL} strokeWidth={6} fill="none" strokeLinecap="round" />;
    const r = g === 'sok' ? 13 : 10;
    return (
      <g key={k}>
        <ellipse cx={gx} cy={gy} rx={r} ry={r * 1.12} fill="#fff" stroke={OL} strokeWidth={3} />
        <circle cx={gx + p.bak[0] * 4} cy={gy + p.bak[1] * 4} r={g === 'sok' ? 4 : 6.5} fill="#15100C" />
        <circle cx={gx + p.bak[0] * 4 - 2.5} cy={gy + p.bak[1] * 4 - 3} r={2.4} fill="#fff" />
        {g === 'duz' && <path d={`M${gx - r - 3} ${gy - 2} h${2 * r + 6} v${-r - 6} h${-2 * r - 6} Z`} fill={F1} stroke={OL} strokeWidth={3} strokeLinejoin="round" />}
      </g>
    );
  };
  return (
    <g transform={`translate(${x + sh} ${y + shy}) scale(${s * (1 + 0.06 * sq)} ${s * (1 - 0.08 * sq)})`}>
      {/* uzak bacak + uzak kol */}
      <g opacity={0.92}>
        <path d={`M100 -40 L118 ${70 + ayak * 0.6}`} stroke={F3} strokeWidth={48} strokeLinecap="round" />
        <ellipse cx={128} cy={84 + ayak * 0.6} rx={36} ry={18} fill="#3B2A1E" />
        <path d={`M60 -275 L150 -175 L198 -104`} stroke={F3} strokeWidth={40} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* DEV POPO (vombatın arka zırhı): tek parça, yaylı */}
      <g transform={`translate(-95 -80) scale(${1 + 0.5 * j} ${1 - j}) rotate(${j * 30}) translate(95 80)`}>
        <ellipse cx={-95} cy={-80} rx={182} ry={138} fill="url(#v-popo)" stroke={OL} strokeWidth={6} />
        {/* tüy kenarı */}
        <path d="M-262 -60 l-12 8 l12 6 l-10 12 l14 2 M-240 -170 l-8 -12 l14 4 l-2 -14 l12 10" stroke={OL} strokeWidth={4} fill={F1} strokeLinejoin="round" />
        <ellipse cx={-140} cy={-150} rx={70} ry={30} fill="#F3D5B2" opacity={0.28} transform="rotate(-20 -140 -150)" />
        <ellipse cx={-160} cy={-162} rx={22} ry={8} fill="#fff" opacity={0.35} transform="rotate(-20 -160 -162)" />
        {/* alt kıvrım */}
        <path d="M-230 -6 Q-150 52 -40 30" stroke={OL} strokeWidth={5} fill="none" opacity={0.5} strokeLinecap="round" />
        <path d="M-200 30 q30 16 60 10" stroke={OL} strokeWidth={3} fill="none" opacity={0.35} strokeLinecap="round" />
        {/* kısa kuyruk */}
        <path d={`M-268 -112 q-22 ${-6 + 8 * j2} -26 10`} stroke={OL} strokeWidth={14} strokeLinecap="round" fill="none" />
        <path d={`M-268 -112 q-22 ${-6 + 8 * j2} -26 10`} stroke={F1} strokeWidth={8} strokeLinecap="round" fill="none" />
      </g>
      {/* gövde */}
      <g transform={`rotate(-6 20 -200)`}>
        <ellipse cx={20} cy={-205} rx={128} ry={172} fill="url(#v-fur)" stroke={OL} strokeWidth={6} />
        <ellipse cx={70} cy={-180} rx={62} ry={118} fill={F2} opacity={0.75} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${50 + i * 12} ${-120 + i * 26} q10 -6 18 2`} stroke={F3} strokeWidth={3} fill="none" opacity={0.5} strokeLinecap="round" />
        ))}
      </g>
      {/* yakın bacak + ayak bileğinde don */}
      <ellipse cx={72} cy={-38} rx={98} ry={56} fill="url(#v-fur)" stroke={OL} strokeWidth={6} />
      <path d={`M140 -30 L160 ${78 + ayak}`} stroke={OL} strokeWidth={60} strokeLinecap="round" />
      <path d={`M140 -30 L160 ${78 + ayak}`} stroke={F1} strokeWidth={48} strokeLinecap="round" />
      <ellipse cx={176} cy={92 + ayak} rx={42} ry={20} fill="#3B2A1E" stroke={OL} strokeWidth={4} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${200 + i * 3} ${84 + i * 8 + ayak} l14 3`} stroke="#EDE3D2" strokeWidth={4} strokeLinecap="round" />
      ))}
      {/* kırmızı kalpli don, iki ayak bileğinde */}
      <g transform={`translate(${148 + ayak * 0.2} ${56 + ayak * 0.8})`}>
        <path d="M-58 -14 Q-10 -30 40 -14 L46 18 Q-6 34 -62 18 Z" fill="#E2413B" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
        <path d="M-60 16 Q-8 30 44 16" stroke="#fff" strokeWidth={5} fill="none" opacity={0.85} />
        {[[-36, 0], [-8, -6], [20, 2]].map(([hx, hy], i) => (
          <path key={i} d={`M${hx} ${hy + 4} l-6 -6 a3.5 3.5 0 0 1 6 -4 a3.5 3.5 0 0 1 6 4 Z`} fill="#fff" opacity={0.9} />
        ))}
      </g>
      {/* yakın kol */}
      <path d={`M68 -270 L${dirsek[0]} ${dirsek[1]} L${paw[0]} ${paw[1]}`} stroke={OL} strokeWidth={52} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M68 -270 L${dirsek[0]} ${dirsek[1]} L${paw[0]} ${paw[1]}`} stroke={F1} strokeWidth={40} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={paw[0]} cy={paw[1]} r={24} fill={F2} stroke={OL} strokeWidth={4} />
      {[-1, 0, 1].map((i) => (
        <path key={i} d={`M${paw[0] + 14 + i * 2} ${paw[1] + i * 9} l12 ${2 + i * 2}`} stroke="#EDE3D2" strokeWidth={3.5} strokeLinecap="round" />
      ))}
      {/* baş */}
      <g transform={`rotate(${kafaRot} 90 -330)`}>
        {/* kulak */}
        <path d="M-8 -430 Q-20 -476 8 -488 Q34 -480 40 -446 Z" fill={F1} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
        <path d="M4 -440 Q0 -468 12 -476 Q26 -468 28 -448 Z" fill="#6B4B38" />
        <path d="M-30 -380 Q-28 -470 80 -478 Q200 -482 236 -410 Q252 -370 236 -338 Q210 -300 120 -298 Q0 -300 -30 -380 Z" fill="url(#v-fur)" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
        <path d="M-26 -380 Q-24 -466 80 -474 Q198 -478 232 -410 Q248 -370 232 -340 Q208 -304 120 -302 Q2 -304 -26 -380 Z" fill="#FF3B2F" opacity={redO} />
        {/* yanak (ıkınınca şişer) */}
        <ellipse cx={150 - 20 * p.don} cy={-348} rx={46 * (1 + 0.3 * p.strain)} ry={36 * (1 + 0.2 * p.strain)} fill={F2} opacity={0.8} />
        {/* ağız burnu */}
        <ellipse cx={176 - 26 * p.don} cy={-332} rx={56 * nf + 10} ry={24} fill={F2} opacity={0.85} />
        {/* vombatın kocaman, köşeli, tüysüz burnu */}
        <path d={`M${noseX - 44 - 10 * p.don} -424 Q${noseX - 46 - 10 * p.don} -446 ${noseX - 20} -448 H${noseX + 22 + 6 * p.don} Q${noseX + 44 + 6 * p.don} -446 ${noseX + 42 + 6 * p.don} -416 L${noseX + 38 + 6 * p.don} -378 Q${noseX + 34} -362 ${noseX + 12} -362 H${noseX - 26} Q${noseX - 44 - 10 * p.don} -364 ${noseX - 44 - 10 * p.don} -384 Z`} fill="#3A3236" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
        <path d={`M${noseX - 30} -436 Q${noseX} -444 ${noseX + 26} -436`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.28} strokeLinecap="round" />
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={noseX - 26 + i * 16} cy={-410 + (i % 2) * 6} r={2} fill="#5A5055" />
        ))}
        <ellipse cx={noseX + 20 - 22 * p.don} cy={-378} rx={8} ry={5} fill="#0D0A0B" />
        {p.don > 0.3 && <ellipse cx={noseX - 22} cy={-378} rx={8} ry={5} fill="#0D0A0B" />}
        {/* ağız */}
        {p.dis ? (
          <g>
            <rect x={160 - 24 * p.don} y={-350} width={50} height={22} rx={8} fill="#fff" stroke={OL} strokeWidth={4} />
            <path d={`M${168 - 24 * p.don} -339 h34 M${177 - 24 * p.don} -350 v22 M${193 - 24 * p.don} -350 v22`} stroke={OL} strokeWidth={2.5} />
          </g>
        ) : p.agiz > 0.06 ? (
          <ellipse cx={182 - 24 * p.don} cy={-338} rx={16 + 6 * p.agiz} ry={4 + 18 * p.agiz} fill="#3A1414" stroke={OL} strokeWidth={4} />
        ) : (
          <path d={`M${166 - 24 * p.don} -340 h32`} stroke={OL} strokeWidth={5} strokeLinecap="round" />
        )}
        {/* gözler + kaşlar */}
        {p.don > 0.3 && gozCiz(eyeX - 56, -420, 1)}
        {gozCiz(eyeX, -420, 0)}
        {p.goz === 'sikis' ? (
          <path d={`M${eyeX - 26} -452 l40 12`} stroke={OL} strokeWidth={7} strokeLinecap="round" />
        ) : p.goz === 'duz' ? (
          <path d={`M${eyeX - 22} -446 h36`} stroke={OL} strokeWidth={6} strokeLinecap="round" />
        ) : (
          <path d={`M${eyeX - 20} -450 q18 -10 36 0`} stroke={OL} strokeWidth={6} fill="none" strokeLinecap="round" />
        )}
        {/* öfke damarı */}
        {p.strain > 0.55 && (
          <g transform={`translate(60 -420) scale(${0.85 + 0.2 * Math.abs(Math.sin(t * 9))})`} opacity={lin(p.strain, 0.55, 0.8)}>
            {[0, 90, 180, 270].map((a) => (
              <path key={a} d="M6 -18 Q6 -6 18 -6" stroke="#E0262E" strokeWidth={6} fill="none" strokeLinecap="round" transform={`rotate(${a})`} />
            ))}
          </g>
        )}
        {/* baret */}
        <g transform={`translate(0 ${-3 * j})`}>
          <path d="M-20 -470 Q-10 -575 95 -580 Q200 -575 212 -470 Z" fill="#F2C21A" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
          <path d="M60 -578 Q95 -590 130 -578 L126 -472 L64 -472 Z" fill="#FFD84A" stroke={OL} strokeWidth={3} />
          <path d="M-6 -520 Q20 -560 70 -572" stroke="#fff" strokeWidth={7} fill="none" opacity={0.45} strokeLinecap="round" />
          <path d="M-46 -470 H246 Q252 -452 236 -450 H-36 Q-52 -452 -46 -470 Z" fill="#E0AE10" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={198} cy={-505} r={13} fill="#FFF6C8" stroke={OL} strokeWidth={4} />
        </g>
      </g>
    </g>
  );
};

/** Vombat pozu: tl = döngü zamanı (ıkınma kısmı), t = gerçek zaman. */
const vPoz = (t: number, tl: number): VPoz => {
  const jig: [number, number][] = [[3.12, 0.22], [3.56, 0.12], [-0.25, 0.08]];
  const base: VPoz = { strain: 0, squash: 0, goz: 'acik', bak: [1, 0], don: 0, agiz: 0, dis: false, titre: 0, kol: 0, jig, kirp: 0 };
  const ikin = tl < 3.15 || t >= DONUS;
  if (ikin) {
    // ıkınma: dalga dalga artar, 2.6-3.1 en sert
    const dalga = 0.75 + 0.25 * Math.sin(tl * 2 * Math.PI * 1.25);
    const zirve = lin(tl, 2.5, 3.0);
    return { ...base, strain: Math.min(1, 0.72 * dalga + zirve), squash: 0.25 * zirve + 0.06 * Math.sin(tl * 2 * Math.PI * 1.25), goz: 'sikis', dis: true, titre: 0.6 + 0.6 * zirve };
  }
  if (t < 3.6) return { ...base, strain: 1 - lin(t, 3.15, 3.5), squash: -0.15 * (1 - lin(t, 3.15, 3.6)), goz: 'sok', bak: [0, 0], agiz: 0.5 };
  if (t < 4.7) return { ...base, goz: 'rahat', agiz: 0.15 };
  if (t < 5.9) return { ...base, goz: 'duz', bak: [-0.6, 1] };
  if (t < 9.0) return { ...base, goz: 'duz', bak: [1, 0] };
  if (t < 13.0) return { ...base, goz: 'duz', bak: [1, 0], kirp: t > 9.15 && t < 9.32 ? 1 : 0 };
  // replik: kameraya döner, baretine dokunur
  const don = io(lin(t, 13.05, 13.3));
  const kol = io(lin(t, 14.45, 14.75)) * (1 - io(lin(t, 15.55, 15.85)));
  return { ...base, goz: 'duz', bak: [0, 0.1], don, agiz: agiz(t, L2, AGIZ.k2), kol, kirp: t > 14.25 && t < 14.38 ? 1 : 0 };
};

/* ================================================================ koala ================================================================ */
const Koala: React.FC<{ x: number; y: number; s: number; t: number; agz: number; firca: boolean; kirp: boolean; kopuk: number }> = ({ x, y, s, t, agz, firca, kirp, kopuk }) => {
  const nefes = Math.sin(t * 2 * Math.PI * 0.4) * 4;
  const gx = [-88, 14];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={130} ry={18} fill="#000" opacity={0.3} />
      {/* ayaklar */}
      <ellipse cx={-50} cy={-14} rx={46} ry={22} fill="#5C6372" stroke={OL} strokeWidth={5} />
      <ellipse cx={48} cy={-14} rx={46} ry={22} fill="#5C6372" stroke={OL} strokeWidth={5} />
      {/* gövde */}
      <ellipse cx={0} cy={-235 + nefes * 0.3} rx={118} ry={205} fill="url(#v-kgri)" stroke={OL} strokeWidth={6} />
      <ellipse cx={-18} cy={-215} rx={72} ry={145} fill="#ECE8DF" opacity={0.9} />
      {/* havlu (omuzda) */}
      <path d="M40 -400 Q100 -420 120 -360 L118 -210 Q96 -196 78 -214 L80 -350 Q62 -380 34 -372 Z" fill="#8FD3E8" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
      <path d="M86 -240 h30 M86 -226 h30" stroke="#fff" strokeWidth={4} opacity={0.8} />
      {/* kol: fırçayı tutan el ağızda donmuş */}
      <path d="M-70 -350 L-140 -300 L-112 -432" stroke={OL} strokeWidth={50} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-70 -350 L-140 -300 L-112 -432" stroke="#8E95A3" strokeWidth={38} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* baş */}
      <g transform={`translate(0 ${nefes})`}>
        {[[-122, -578], [104, -584]].map(([ex, ey], i) => (
          <g key={i}>
            <circle cx={ex} cy={ey} r={66} fill="#8E95A3" stroke={OL} strokeWidth={6} />
            <circle cx={ex + (i ? 6 : -6)} cy={ey + 4} r={44} fill="#EFEBE3" />
            {Array.from({ length: 7 }).map((_, k) => {
              const a = (k / 7) * Math.PI * 2 + i;
              return <circle key={k} cx={ex + Math.cos(a) * 50} cy={ey + Math.sin(a) * 50} r={9} fill="#EFEBE3" />;
            })}
          </g>
        ))}
        <ellipse cx={-10} cy={-505} rx={124} ry={104} fill="url(#v-kgri)" stroke={OL} strokeWidth={6} />
        {/* gözler: dehşet */}
        {gx.map((ex, i) =>
          kirp ? (
            <path key={i} d={`M${ex - 16} -528 h32`} stroke={OL} strokeWidth={6} strokeLinecap="round" />
          ) : (
            <g key={i}>
              <circle cx={ex} cy={-528} r={24} fill="#fff" stroke={OL} strokeWidth={4} />
              <circle cx={ex - 8} cy={-526} r={5.5} fill="#111" />
            </g>
          ),
        )}
        <path d="M-114 -572 q22 -14 44 -4 M-6 -574 q22 -12 42 0" stroke={OL} strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* burun */}
        <ellipse cx={-36} cy={-488} rx={34} ry={50} fill="#2E2A2E" stroke={OL} strokeWidth={4} />
        <ellipse cx={-46} cy={-506} rx={10} ry={16} fill="#fff" opacity={0.25} />
        {/* ağız + köpük */}
        <ellipse cx={-38} cy={-424} rx={18 + 6 * agz} ry={5 + 16 * agz} fill="#3A1414" stroke={OL} strokeWidth={4} />
        {kopuk > 0 &&
          [[-66, -428, 11], [-58, -412, 9], [-14, -420, 10], [-20, -404, 8], [-40, -404, 9], [-76, -416, 7]].map(([fx, fy, r], i) => (
            <circle key={i} cx={fx} cy={fy} r={r} fill="#fff" stroke="#B8C6D6" strokeWidth={2} />
          ))}
        {/* yavaşça uzayan köpük damlası */}
        {kopuk > 0 && <path d={`M-44 -402 q-6 ${20 + 90 * kopuk} 4 ${26 + 100 * kopuk}`} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />}
        {kopuk > 0 && <circle cx={-40} cy={-376 + 100 * kopuk} r={8} fill="#fff" />}
        {firca && (
          <g transform="rotate(-8 -50 -428)">
            <rect x={-170} y={-436} width={122} height={14} rx={7} fill="#3E8EE8" stroke={OL} strokeWidth={3} />
          </g>
        )}
      </g>
      {/* ağızdaki el (kolun ucu) */}
      <circle cx={-112} cy={-432} r={22} fill="#8E95A3" stroke={OL} strokeWidth={4} />
    </g>
  );
};

/* ================================================================ banyo ================================================================ */
const Banyo: React.FC<{ t: number }> = ({ t }) => {
  const sallan = Math.sin(t * 2 * Math.PI * 0.35) * 3;
  return (
    <g>
      {/* arka duvar */}
      <Blok x={0} y={0} w={1100} h={1000} arka />
      <rect x={0} y={0} width={1100} height={1000} fill="url(#v-oda)" />
      {/* lamba */}
      <g transform={`rotate(${sallan} 560 0)`}>
        <ellipse cx={560} cy={190} rx={420} ry={330} fill="url(#v-lamba)" />
        <path d="M560 0 V150" stroke="#1A1209" strokeWidth={4} />
        <rect x={548} y={146} width={24} height={20} rx={3} fill="#3A3A3A" />
        <circle cx={560} cy={180} r={22} fill="#FFF2C6" />
        <circle cx={560} cy={180} r={40} fill="#FFE2A8" opacity={0.35} />
      </g>
      {/* çerçeve: HOME SWEET HOME */}
      <g transform="translate(560 370)">
        <rect x={-110} y={-70} width={220} height={140} rx={8} fill="#7A4E2A" stroke={OL} strokeWidth={5} />
        <rect x={-94} y={-54} width={188} height={108} rx={4} fill="#F4EBD8" />
        <text x={0} y={-12} textAnchor="middle" fontFamily={fontDuz} fontWeight={900} fontSize={30} fill="#B0412E">HOME</text>
        <text x={0} y={22} textAnchor="middle" fontFamily={fontDuz} fontWeight={900} fontSize={22} fill="#3E6E4E">SWEET HOME</text>
        <path d="M-80 38 h160" stroke="#B0412E" strokeWidth={3} strokeDasharray="6 5" />
      </g>
      {/* raf + ördek + bitki */}
      <rect x={820} y={430} width={210} height={18} rx={4} fill="#8A5A34" stroke={OL} strokeWidth={4} />
      <g transform="translate(870 404)">
        <ellipse cx={0} cy={6} rx={26} ry={20} fill="#FFD23A" stroke={OL} strokeWidth={4} />
        <circle cx={16} cy={-16} r={14} fill="#FFD23A" stroke={OL} strokeWidth={4} />
        <path d="M28 -14 l12 3 l-12 4 Z" fill="#FF8A2A" stroke={OL} strokeWidth={2} />
        <circle cx={19} cy={-19} r={2.6} fill={OL} />
      </g>
      <g transform="translate(975 430)">
        <path d="M-22 0 L-18 -36 H18 L22 0 Z" fill="#D9724A" stroke={OL} strokeWidth={4} />
        {[-30, -8, 14, 32].map((a, i) => (
          <ellipse key={i} cx={Math.sin(a / 20) * 20} cy={-56 - (i % 2) * 10} rx={10} ry={26} fill="#4FA35E" stroke={OL} strokeWidth={3} transform={`rotate(${a} 0 -40)`} />
        ))}
      </g>
      {/* sifon paneli + boru */}
      <rect x={250} y={500} width={86} height={56} rx={8} fill="#F2F4F7" stroke={OL} strokeWidth={4} />
      <rect x={262} y={512} width={28} height={32} rx={5} fill="#DDE2EA" stroke="#8A93A6" strokeWidth={2} />
      <rect x={296} y={512} width={28} height={32} rx={5} fill="#DDE2EA" stroke="#8A93A6" strokeWidth={2} />
      {/* tuvalet kâğıdı */}
      <g transform="translate(720 620)">
        <rect x={-6} y={-30} width={12} height={34} fill="#9AA2B1" />
        <ellipse cx={0} cy={18} rx={34} ry={34} fill="#FBFBFB" stroke={OL} strokeWidth={4} />
        <circle cx={0} cy={18} r={10} fill="#C9B79C" stroke={OL} strokeWidth={2} />
        <path d="M30 26 V96 h-22 V48" fill="#FBFBFB" stroke={OL} strokeWidth={3} />
      </g>
      {/* paspas */}
      <path d="M560 1000 h330 v-8 q-165 -10 -330 0 Z" fill="#5BA7D8" stroke={OL} strokeWidth={3} />
      {/* pompa */}
      <g transform="translate(940 1000)">
        <rect x={-6} y={-200} width={12} height={170} rx={5} fill="#B07A45" stroke={OL} strokeWidth={3} />
        <path d="M-44 0 Q-46 -40 0 -44 Q46 -40 44 0 Z" fill="#D8302A" stroke={OL} strokeWidth={4} />
      </g>
      {/* yan duvar (sağ) + kapı boşluğu */}
      <Blok x={1100} y={0} w={100} h={380} />
      <rect x={1100} y={380} width={100} height={620} fill="#2A1B10" />
      <path d={`M1100 380 v620 M1200 380 v620`} stroke="#1A0F07" strokeWidth={6} />
    </g>
  );
};

/** Klozet: tanksız, yan görünüm (yüz sağa). seatOnde: oturağın önde çizilen kısmı. */
const Klozet: React.FC<{ on?: boolean; titre: number; t: number }> = ({ on, titre, t }) => {
  const dx = titre * Math.sin(t * 90) * 1.5;
  if (on)
    return (
      <g transform={`translate(${dx} 0)`}>
        <path d={`M${SEAT_X0 + 110} ${SEAT_Y} H${SEAT_X1} q6 9 0 18 H${SEAT_X0 + 110}`} fill="#FFFFFF" stroke="#3A3F52" strokeWidth={5} />
      </g>
    );
  return (
    <g transform={`translate(${dx} 0)`}>
      <path d={`M305 698 H560 Q562 800 492 845 L470 860 L486 990 Q488 1000 476 1000 H368 Q356 1000 360 990 L380 860 Q312 830 305 698 Z`} fill="url(#v-porselen)" stroke="#3A3F52" strokeWidth={5} strokeLinejoin="round" />
      <path d="M520 712 Q520 790 470 820" stroke="#fff" strokeWidth={8} fill="none" opacity={0.8} strokeLinecap="round" />
      <path d="M318 720 Q330 800 384 838" stroke="#8C94A6" strokeWidth={5} fill="none" opacity={0.5} strokeLinecap="round" />
      <rect x={SEAT_X0 - 4} y={SEAT_Y} width={SEAT_X1 - SEAT_X0 + 8} height={18} rx={9} fill="#FFFFFF" stroke="#3A3F52" strokeWidth={5} />
    </g>
  );
};

/* ================================================================ ev (küplerden) ================================================================ */
const Ev: React.FC<{ t: number }> = ({ t }) => {
  const odaIsik = (x: number, y: number, w: number, h: number) => (
    <g>
      <Blok x={x} y={y} w={w} h={h} arka />
      <rect x={x} y={y} width={w} height={h} fill="url(#v-oda)" />
      <ellipse cx={x + w / 2} cy={y + 180} rx={w * 0.45} ry={h * 0.4} fill="url(#v-lamba)" />
      <path d={`M${x + w / 2} ${y} v120`} stroke="#1A1209" strokeWidth={4} />
      <circle cx={x + w / 2} cy={y + 140} r={20} fill="#FFF2C6" />
    </g>
  );
  // çatı: kademeli küp sıraları
  const cati: React.ReactNode[] = [];
  for (let i = 0; i < 20; i++) {
    const x0 = -1500 + i * 100;
    const x1 = 2600 - i * 100;
    if (x1 - x0 < 100) break;
    cati.push(<Blok key={i} x={x0} y={-1200 - (i + 1) * C} w={x1 - x0} h={C} />);
  }
  return (
    <g>
      {/* odalar */}
      {odaIsik(-1300, 0, 1200, 1000)}
      {odaIsik(1200, 0, 1200, 1000)}
      {odaIsik(-1300, -1100, 1850, 1000)}
      {odaIsik(650, -1100, 1750, 1000)}
      {/* mutfak: küp buzdolabı, masa, sandalyeler */}
      <Blok x={-1260} y={600} w={200} h={400} />
      <rect x={-1090} y={680} width={10} height={90} rx={4} fill="#E8EEF6" />
      <path d="M-1260 760 h200" stroke="#2E1D10" strokeWidth={6} />
      <Blok x={-900} y={750} w={350} h={50} />
      <Blok x={-880} y={800} w={50} h={200} />
      <Blok x={-620} y={800} w={50} h={200} />
      <Blok x={-1000} y={850} w={50} h={150} />
      <Blok x={-1000} y={700} w={50} h={150} />
      <Blok x={-500} y={850} w={50} h={150} />
      <Blok x={-500} y={700} w={50} h={150} />
      <Kup x={-760} y={725} b={50} />
      <Kup x={-690} y={725} b={50} />
      {/* salon: küp kanepe + TV */}
      <Blok x={1400} y={800} w={550} h={200} />
      <Blok x={1400} y={650} w={550} h={150} />
      <Blok x={1350} y={750} w={50} h={250} />
      <Blok x={1950} y={750} w={50} h={250} />
      <Blok x={2150} y={850} w={200} h={150} />
      <Blok x={2130} y={600} w={240} h={250} />
      <rect x={2148} y={618} width={204} height={164} rx={6} fill="#5FB4FF" opacity={0.85 + 0.1 * Math.sin(t * 7)} />
      <Kup x={2250} y={700} b={60} r={Math.sin(t * 3) * 10} />
      {/* yatak odası: küp yatak + battaniye */}
      <Blok x={-1150} y={-300} w={700} h={200} />
      <Blok x={-1200} y={-500} w={50} h={400} />
      <path d="M-1150 -310 h600 q30 0 30 30 v40 h-630 Z" fill="#E7E2F6" stroke={OL} strokeWidth={5} />
      <path d="M-860 -312 h310 q30 0 30 30 v44 h-340 Z" fill="#7C6CC8" stroke={OL} strokeWidth={5} />
      <ellipse cx={-1060} cy={-328} rx={70} ry={30} fill="#fff" stroke={OL} strokeWidth={4} />
      <Blok x={-350} y={-250} w={100} h={150} />
      <g transform="translate(-100 -700)">
        <rect x={-120} y={-90} width={240} height={180} rx={8} fill="#7A4E2A" stroke={OL} strokeWidth={6} />
        <rect x={-100} y={-70} width={200} height={140} fill="#2E6C8A" />
        <Kup x={0} y={10} b={70} />
        <text x={0} y={70} textAnchor="middle" fontFamily={fontDuz} fontWeight={900} fontSize={22} fill="#FFE18A">MY FIRST</text>
      </g>
      {/* üst sağ: küp deposu (piramit) + halter */}
      {[0, 1, 2, 3, 4, 5].map((r) => (
        <Blok key={r} x={800 + r * 50} y={-150 - r * 50} w={(12 - 2 * r) * 50} h={50} />
      ))}
      <Blok x={1700} y={-400} w={50} h={300} />
      <Blok x={2300} y={-400} w={50} h={300} />
      <Blok x={1700} y={-450} w={650} h={50} />
      <rect x={1780} y={-560} width={480} height={18} rx={9} fill="#9AA2B1" stroke={OL} strokeWidth={4} />
      <Blok x={1760} y={-620} w={50} h={140} />
      <Blok x={2230} y={-620} w={50} h={140} />
      {/* duvarlar ve döşemeler (kesit) */}
      <Blok x={-1400} y={-1200} w={100} h={2200} />
      <Blok x={2400} y={-1200} w={100} h={2200} />
      <Blok x={-100} y={0} w={100} h={1000} />
      <Blok x={550} y={-1100} w={100} h={600} />
      <Blok x={-1400} y={-100} w={3900} h={100} />
      <Blok x={-1400} y={-1200} w={3900} h={100} />
      <Blok x={-1400} y={1000} w={3900} h={100} />
      {/* çatı + baca */}
      {cati}
      <Blok x={1600} y={-2050} w={150} h={600} />
      <Blok x={1575} y={-2100} w={200} h={50} />
      {[0, 1, 2, 3].map((i) => {
        const u = (t * 0.25 + i / 4) % 1;
        return <circle key={i} cx={1675 + Math.sin(u * 6 + i) * 40 + u * 120} cy={-2150 - u * 500} r={40 + u * 90} fill="#C9C2DE" opacity={0.35 * (1 - u)} />;
      })}
    </g>
  );
};

/** Dış dünya: gökyüzü, ay, yıldızlar, çalılar, toprak kesiti + vombat yuvası, küp çit, posta kutusu, tabela. */
const Dis: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-8000} y={-9000} width={18000} height={10100} fill="url(#v-gok)" />
    {Array.from({ length: 140 }).map((_, i) => {
      const x = -4200 + hash(i) * 9400;
      const y = -6500 + hash(i + 500) * 6300;
      const tw = 0.5 + 0.5 * Math.sin(t * (1.5 + hash(i + 9) * 2) + i);
      return <circle key={i} cx={x} cy={y} r={6 + hash(i + 77) * 10} fill="#FFF6DD" opacity={0.25 + 0.6 * tw} />;
    })}
    <circle cx={2050} cy={-2950} r={700} fill="url(#v-ay)" />
    <circle cx={2050} cy={-2950} r={250} fill="#FFF1CC" />
    <circle cx={1970} cy={-3010} r={50} fill="#EADBB2" />
    <circle cx={2140} cy={-2870} r={34} fill="#EADBB2" />
    {/* uzak tepeler + okaliptüs siluetleri */}
    <path d="M-8000 1100 L-8000 300 Q-5000 -200 -2400 350 Q-800 600 600 200 Q2400 -250 4200 320 Q6500 700 10000 200 L10000 1100 Z" fill="#1F1840" />
    {[-2400, -1900, 3300, 3900].map((tx, i) => (
      <g key={i} transform={`translate(${tx} 1100) scale(${1 + 0.2 * (i % 2)})`}>
        <path d="M-20 0 L-12 -700 L12 -700 L20 0 Z" fill="#17122F" />
        {[[-140, -720, 220], [110, -820, 240], [-40, -980, 260], [160, -620, 160]].map(([cx, cy, r], k) => (
          <ellipse key={k} cx={cx} cy={cy} rx={r} ry={r * 0.6} fill="#17122F" />
        ))}
      </g>
    ))}
    {/* zemin + toprak kesiti */}
    <rect x={-8000} y={1100} width={18000} height={6000} fill="url(#v-toprak)" />
    <rect x={-8000} y={1080} width={18000} height={50} fill="#3F7A3A" />
    {Array.from({ length: 90 }).map((_, i) => (
      <path key={i} d={`M${-4400 + i * 100} 1086 l12 -34 l10 30`} stroke="#58A04E" strokeWidth={8} fill="none" />
    ))}
    {Array.from({ length: 60 }).map((_, i) => (
      <ellipse key={i} cx={-4300 + hash(i + 40) * 9000} cy={1250 + hash(i + 90) * 2200} rx={18 + hash(i) * 30} ry={12 + hash(i + 3) * 18} fill="#5C4230" opacity={0.7} />
    ))}
    {/* vombat yuvası: toprağa inen tünel, içinde birkaç küp */}
    <path d="M2800 1100 Q2950 1400 3300 1500 Q3700 1600 3900 1900" stroke="#140C07" strokeWidth={180} fill="none" strokeLinecap="round" />
    <Kup x={3500} y={1550} b={50} />
    <Kup x={3560} y={1560} b={50} />
    {/* küp çit */}
    {[-2900, -2500, -2100, -1700, 2700, 3100, 3500].map((fx, i) => (
      <Blok key={i} x={fx} y={850} w={50} h={250} />
    ))}
    <Blok x={-2900} y={900} w={1250} h={50} />
    <Blok x={2700} y={900} w={850} h={50} />
    {/* posta kutusu */}
    <g transform="translate(3000 1100)">
      <Blok x={-25} y={-300} w={50} h={300} />
      <Blok x={-100} y={-400} w={200} h={100} />
      <rect x={-80} y={-462} width={160} height={52} rx={6} fill="#F4EBD8" stroke={OL} strokeWidth={5} />
      <text x={0} y={-425} textAnchor="middle" fontFamily={fontDuz} fontWeight={900} fontSize={34} fill="#3A2A1C">WOMBAT</text>
    </g>
    {/* tabela */}
    <g transform="translate(-2300 1100) rotate(-4)">
      <rect x={-12} y={-330} width={24} height={330} fill="#7A4E2A" stroke={OL} strokeWidth={4} />
      <rect x={-210} y={-470} width={420} height={160} rx={10} fill="#E9D3A8" stroke={OL} strokeWidth={6} />
      <text x={0} y={-405} textAnchor="middle" fontFamily={fontDuz} fontWeight={900} fontSize={56} fill="#B0412E">100%</text>
      <text x={0} y={-345} textAnchor="middle" fontFamily={fontDuz} fontWeight={900} fontSize={46} fill="#3A2A1C">HANDMADE</text>
    </g>
  </g>
);

/* ================================================================ kamera ================================================================ */
type Kam = { z: number; F: [number, number] };
const K_S0 = (tl: number): Kam => ({ z: 1.36 + 0.03 * tl, F: [440, 560] });
const K_KUP: Kam = { z: 3.0, F: [KUP_X + 60, 900] };
const K_ORTA: Kam = { z: 1.3, F: [440, 600] };
const K_KOALA: Kam = { z: 2.0, F: [KX - 20, 650] };
const K_IKI: Kam = { z: 1.02, F: [700, 640] };
const K_EV: Kam = { z: 0.275, F: [550, -620] };
const K_REP: Kam = { z: 1.62, F: [470, 560] };
const karis = (a: Kam, b: Kam, u: number): Kam => {
  const z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), u));
  // odak, ekran üzerinde doğal kaysın diye zoom ağırlıklı karışım
  const w = (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z || 1);
  const ww = Math.abs(1 / b.z - 1 / a.z) < 1e-6 ? u : w;
  return { z, F: [lerp(a.F[0], b.F[0], ww), lerp(a.F[1], b.F[1], ww)] };
};
const kamera = (t: number, tl: number): Kam => {
  if (t >= DONUS || t < 3.0) return K_S0(tl);
  if (t < 3.6) {
    const a = K_S0(3.0);
    return karis(a, { z: 1.45, F: [380, 720] }, io(lin(t, 3.0, 3.55)));
  }
  if (t < 4.6) return karis({ z: 1.45, F: [380, 720] }, { ...K_KUP, z: K_KUP.z + 0.15 * lin(t, 3.85, 4.6) }, Easing(lin(t, 3.6, 3.82)));
  if (t < 5.85) return karis({ ...K_KUP, z: K_KUP.z + 0.15 }, K_ORTA, io(lin(t, 4.6, 5.15)));
  if (t < 9.05) return karis(K_ORTA, { ...K_KOALA, z: K_KOALA.z + 0.15 * lin(t, 6.1, 9.0) }, io(lin(t, 5.85, 6.1)));
  if (t < 9.5) return { ...K_IKI, z: K_IKI.z + 0.02 * lin(t, 9.05, 9.5) };
  if (t < 13.0) {
    const u = io(lin(t, 9.5, 12.1));
    const k = karis({ ...K_IKI, z: K_IKI.z + 0.02 }, K_EV, u);
    return { ...k, z: k.z * (1 + 0.03 * lin(t, 12.1, 13.0)) };
  }
  return karis({ ...K_EV, z: K_EV.z * 1.03 }, { ...K_REP, z: K_REP.z + 0.08 * lin(t, 13.4, DONUS) }, io(lin(t, 13.0, 13.4)));
};
const Easing = (u: number) => 1 - Math.pow(1 - u, 4);

/* ================================================================ sahne ================================================================ */
const Sahne: React.FC<{ t: number }> = ({ t }) => {
  const tl = tlOf(t);
  const tz = t >= DONUS ? tl : t; // ortam animasyonu
  const k = kamera(t, tl);
  // sarsıntı: küp çarpması
  const sars = t > 3.55 && t < 4.3 ? 22 * Math.exp(-(t - 3.55) * 7) : 0;
  const shX = sars * Math.sin(t * 80);
  const shY = sars * Math.cos(t * 67);
  // whip pan bulanıklığı
  const whip = Math.max(Math.sin(Math.PI * lin(t, 5.85, 6.1)), t > 13.0 && t < 13.4 ? Math.sin(Math.PI * lin(t, 13.0, 13.4)) * 0.6 : 0);
  const p = vPoz(t, tl);
  // düşen küp
  const D0 = 3.12;
  const D1 = 3.55;
  let kup: React.ReactNode = null;
  if (t >= D0 && t < DONUS) {
    const u = Math.min(1, (t - D0) / (D1 - D0));
    const y = lerp(748, ZEMIN - 25, u * u);
    const x = lerp(250, KUP_X, u);
    const r = -90 * io(u);
    const sq = t > D1 ? 0.35 * Math.exp(-(t - D1) * 12) * Math.cos((t - D1) * 40) : 0;
    const parla = t > D1 && t < 4.4 ? 1 - lin(t, 3.6, 4.4) : 0;
    kup = <Kup x={x} y={y} r={r} sq={Math.max(0, sq)} parla={parla} />;
  }
  // koala ayrıntıları
  const firca = t < 6.0;
  const fircaDus = t >= 6.0 && t < DONUS;
  const kopuk = lin(t, 6.0, 9.4);
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
      <Desenler />
      <defs>
        <filter id="v-whip" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={`${whip * 26} ${whip * 2}`} />
        </filter>
      </defs>
      <rect width={1080} height={1920} fill={GECE} />
      <g filter={whip > 0.02 ? 'url(#v-whip)' : undefined}>
        <g transform={`translate(${540 + shX} ${960 + shY}) scale(${k.z}) translate(${-k.F[0]} ${-k.F[1]})`}>
          <Dis t={tz} />
          <Ev t={tz} />
          <Banyo t={tz} />
          {/* salonun kapıdan görünen kısmı ışığı */}
          <Klozet titre={p.titre} t={tz} />
          {/* ter damlaları */}
          {p.strain > 0.4 &&
            [0, 1, 2, 3, 4].map((i) => {
              const per = 0.55;
              const u = ((tl + i * 0.11 + 10) % per) / per;
              const yon = i % 2 ? 1 : -1;
              const x0 = VX + (i % 2 ? 120 : -20);
              const y0 = SEAT_Y - 470;
              return (
                <path
                  key={i}
                  d="M0 -12 Q9 2 0 9 Q-9 2 0 -12 Z"
                  fill="#9ED8FF"
                  stroke={OL}
                  strokeWidth={2}
                  transform={`translate(${x0 + yon * u * 90} ${y0 - 60 * u + 220 * u * u}) scale(${1.4 * (1 - u * 0.4)})`}
                  opacity={1 - u}
                />
              );
            })}
          <Vombat x={VX} y={SEAT_Y} s={0.92} t={tz} p={p} />
          <Klozet on titre={p.titre} t={tz} />
          {/* gaz bulutu */}
          {t > 3.08 && t < 4.4 &&
            [0, 1, 2, 3, 4, 5].map((i) => {
              const u = lin(t, 3.08 + i * 0.04, 4.3);
              const ang = Math.PI * (0.85 + i * 0.07);
              return <circle key={i} cx={VX - 150 + Math.cos(ang) * 240 * Math.sqrt(u)} cy={SEAT_Y + 10 + Math.sin(ang) * 120 * Math.sqrt(u) - 40 * u} r={30 + 70 * u} fill="#A8B88E" opacity={0.55 * (1 - u)} />;
            })}
          {t > 3.08 && t < 3.6 &&
            [0, 1, 2].map((i) => (
              <path key={i} d={`M${VX - 250 - i * 10} ${SEAT_Y - 40 + i * 40} h${-80 - 60 * lin(t, 3.08, 3.4)}`} stroke="#F5EFD8" strokeWidth={8} strokeLinecap="round" opacity={1 - lin(t, 3.3, 3.6)} />
            ))}
          {kup}
          {/* çarpma tozu + oyun bloğu parçacıkları */}
          {t > 3.55 && t < 4.5 &&
            [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const u = lin(t, 3.55, 4.5);
              const yon = i < 4 ? -1 : 1;
              const v = 60 + (i % 4) * 40;
              return <rect key={i} x={KUP_X + yon * (30 + v * u * 1.6) - 7} y={ZEMIN - 14 - 140 * u * (1 - u) * (1 + (i % 3) * 0.5)} width={14} height={14} fill={i % 2 ? '#8A6440' : '#C69C70'} stroke={OL} strokeWidth={2} opacity={1 - u} />;
            })}
          {t > 3.55 && t < 4.2 && <ellipse cx={KUP_X} cy={ZEMIN - 4} rx={40 + 160 * lin(t, 3.55, 4.2)} ry={10 + 20 * lin(t, 3.55, 4.2)} fill="#E8DCC2" opacity={0.5 * (1 - lin(t, 3.55, 4.2))} />}
          {/* koala */}
          {t > 5.6 && t < 12.8 && <Koala x={KX} y={ZEMIN} s={0.95} t={t} agz={agiz(t, L1, AGIZ.k1)} firca={firca} kirp={t > 8.95 && t < 9.1} kopuk={kopuk} />}
          {fircaDus && (() => {
            const u = Math.min(1, (t - 6.0) / 0.38);
            const x = KX - 100 - 40 * u;
            const y = lerp(ZEMIN - 410, ZEMIN - 8, u * u);
            const sek = t > 6.38 ? Math.max(0, Math.sin((t - 6.38) * 18) * Math.exp(-(t - 6.38) * 8)) * 30 : 0;
            return (
              <g transform={`translate(${x} ${y - sek}) rotate(${-8 + 180 * u + (t > 6.38 ? 0 : 0)})`}>
                <rect x={-60} y={-7} width={122} height={14} rx={7} fill="#3E8EE8" stroke={OL} strokeWidth={3} />
                <rect x={44} y={-16} width={18} height={10} fill="#fff" stroke={OL} strokeWidth={2} />
              </g>
            );
          })()}
          {/* iç çekimlerde dışarısı karanlık (sahne gibi); geri çekilişte açılır */}
          {(() => {
            const m = t < 9.5 ? 1 : t < 13.0 ? 1 - lin(t, 9.5, 10.4) : lin(t, 13.1, 13.4);
            const mm = t >= DONUS ? 1 : m;
            if (mm <= 0) return null;
            return <path d="M-20000 -20000 H20000 V20000 H-20000 Z M-100 -100 V20000 H1350 V-100 Z" fillRule="evenodd" fill={GECE} opacity={0.94 * mm} />;
          })()}
        </g>
      </g>
      <rect width={1080} height={1920} fill="url(#v-vig)" />
    </svg>
  );
};

/* ================================================================ yazılar ================================================================ */
const Baslik: React.FC<{ t: number }> = ({ t }) => {
  const tl = tlOf(t);
  let o = 0;
  if (t < 3.0) o = 1 - lin(t, 2.6, 2.95);
  if (t >= DONUS && t < FREEZE0) o = 0;
  if (t >= FREEZE0) o = lin(t, 17.45, 17.7);
  if (o <= 0) return null;
  const b = 1 + 0.015 * Math.sin(tl * 2 * Math.PI * 1.25);
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
      <g opacity={o} transform={`translate(540 250) scale(${b}) translate(-540 -250)`} fontFamily={fontDuz} fontWeight={900} textAnchor="middle">
        <text x={540} y={225} fontSize={84} fill="#fff" stroke="#0B0D16" strokeWidth={14} paintOrder="stroke">YOUR BUTT IS</text>
        <text x={540} y={320} fontSize={84} fill="#FFB04A" stroke="#0B0D16" strokeWidth={14} paintOrder="stroke">A 3D PRINTER</text>
      </g>
    </svg>
  );
};

const Konusma: React.FC<{ t: number; a: number; b: number; s: string; y: number; renk: string }> = ({ t, a, b, s, y, renk }) => {
  if (t < a - 0.05 || t > b + 0.2) return null;
  const o = Math.min(lin(t, a - 0.05, a + 0.08), 1 - lin(t, b, b + 0.2));
  const sc = 0.85 + 0.15 * io(lin(t, a - 0.05, a + 0.15));
  const satirlar = s.split('\n');
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
      <g opacity={o} transform={`translate(540 ${y}) scale(${sc}) translate(-540 ${-y})`}>
        <rect x={110} y={y - 70} width={860} height={satirlar.length * 70 + 50} rx={36} fill="#FFF8E6" stroke="#0B0D16" strokeWidth={6} />
        {satirlar.map((sa, i) => (
          <text key={i} x={540} y={y + i * 70} textAnchor="middle" fontFamily={fontDuz} fontWeight={900} fontSize={54} fill={i === 0 ? renk : '#1B1B24'}>
            {sa}
          </text>
        ))}
      </g>
    </svg>
  );
};

const Bilgi: React.FC<{ t: number }> = ({ t }) => {
  if (t < FREEZE0 - 0.02 || t > FREEZE1) return null;
  const o = Math.min(lin(t, FREEZE0 + 0.05, FREEZE0 + 0.25), 1 - lin(t, FREEZE1 - 0.22, FREEZE1 - 0.02));
  const sc = 0.88 + 0.12 * io(lin(t, FREEZE0 + 0.05, FREEZE0 + 0.35));
  const flas = 1 - lin(t, FREEZE0, FREEZE0 + 0.18);
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
      <rect width={1080} height={1920} fill="#fff" opacity={0.85 * flas} />
      <g opacity={o} transform={`translate(540 420) scale(${sc}) rotate(-2) translate(-540 -420)`}>
        <rect x={80} y={190} width={920} height={470} rx={38} fill="#FFF8E6" stroke="#0B0D16" strokeWidth={7} />
        <text x={540} y={300} textAnchor="middle" fontFamily={fontDuz} fontWeight={900} fontSize={62} fill="#1B1B24">Wombats really</text>
        <text x={540} y={385} textAnchor="middle" fontFamily={fontDuz} fontWeight={900} fontSize={80} fill="#B5562A">POOP CUBES</text>
        <text x={540} y={470} textAnchor="middle" fontFamily={fontDuz} fontWeight={900} fontSize={52} fill="#1E6FB8">80–100 cubes a day</text>
        <text x={540} y={540} textAnchor="middle" fontFamily={fontDuz} fontWeight={700} fontSize={34} fill="#1B1B24">Stiff and soft bands in the gut wall</text>
        <text x={540} y={584} textAnchor="middle" fontFamily={fontDuz} fontWeight={700} fontSize={34} fill="#1B1B24">press the corners into shape.</text>
        <text x={540} y={634} textAnchor="middle" fontFamily={fontDuz} fontWeight={600} fontSize={24} fill="#6A6A78">Yang et al., Soft Matter (2021)</text>
      </g>
    </svg>
  );
};

/* ================================================================ ana bileşen ================================================================ */
export const S55V: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const donuk = t >= FREEZE0 && t < FREEZE1;
  const fz = donuk ? Math.min(lin(t, FREEZE0, FREEZE0 + 0.15), 1 - lin(t, FREEZE1 - 0.2, FREEZE1)) : 0;
  return (
    <AbsoluteFill style={{ background: GECE }}>
      <AbsoluteFill style={{ filter: fz > 0 ? `saturate(${1 - 0.55 * fz}) sepia(${0.3 * fz}) contrast(${1 + 0.12 * fz}) brightness(${1 - 0.25 * fz})` : undefined, transform: `scale(${1 + 0.05 * fz})` }}>
        <Sahne t={t} />
      </AbsoluteFill>
      <Baslik t={t} />
      <Konusma t={t} a={L1} b={L1 + 2.73} s={'Bro... why does your butt\nsound like a video game?'} y={1390} renk="#1B1B24" />
      <Konusma t={t} a={L2} b={L2 + 2.7} s={'In this economy?\nI’m building my own house.'} y={1390} renk="#1B1B24" />
      <Bilgi t={t} />
    </AbsoluteFill>
  );
};
