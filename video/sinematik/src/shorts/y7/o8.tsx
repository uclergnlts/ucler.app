/**
 * O-8 "Egg in vinegar. Two days." — tam animasyon (22 Ara 2026).
 * Bilim: 2 CH₃COOH + CaCO₃ → Ca(CH₃COO)₂ + H₂O + CO₂; kabarcık dakikalar içinde, kabuk 1–3 günde (sirke değiştirilerek) gider;
 * yarı geçirgen zar kalır, su içeri geçer (ozmoz), yumurta biraz büyür. Alçaktan zıplar, yüksekten patlar. Yenmez.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { FPS, OFF } from '../ortak';
import { Cizgi } from './cizgi7';
import { KavanozD, SirkeSise, YumurtaD } from './esya7';
import { MutfakCan } from './fon7';
import { basKonum, ik, lin, Poz, yumusat } from '../sessiz/kit';
import { KREM, r1, SARI } from '../y7sb/parcalar';
import { Etiket7, GeriSarKatman, io, Katmanlar, kolKaris, ob, Sahne, Sunucu7, tepe, Toz, Vurgu, Zemin } from './ortak7';
import { AcilisVurgu, donarak, Kedi, YuzYumurta, zipla7 } from './kedi7';
import WORDS from './o8-words.json';

const words = WORDS as Word[];
const SES = 20.8;
export const Y7_O8_FRAMES = 22 * FPS;

const C = { geri: 0.45, mutfak: 0.75, saat: 2.5, kabuk: 4.8, takvim: 8.85, isik: 11.4, zar: 13.7, zipla: 16.2, son: 19.55 };
const CZ = { x: 230, y: 1878, s: 1.6 };
const kol = (tx: number, ty: number, side: 1 | -1) => ik(CZ.x, CZ.y, CZ.s, tx, ty, side);
const DUZ: [number, number] = [12, 10];
const JX = 560, JY = 1300; // kavanoz tabanı
const TABAK: [number, number] = [560, 1305];
const AYAK: [number, number] = [292, 1850];

/** Yumurta: kabuklu (0) → çıplak, yarı saydam (1). */
const Yumurta: React.FC<{ x: number; y: number; s?: number; ciplak?: number; ez?: number; parla?: number }> = ({ x, y, s: s0 = 1.35, ciplak = 0, ez = 0, parla = 0 }) => { const s = s0; return (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.1 * ciplak) * (1 + ez * 0.25)} ${s * (1 + 0.1 * ciplak) * (1 - ez * 0.3)})`}>
    {parla > 0 && <><circle r={96} fill="#FFE9A8" opacity={0.35 * parla} /><circle r={74} fill="#FFF4C4" opacity={0.5 * parla} /></>}
    <YumurtaD rx={44} ry={56} ciplak={ciplak} parla={parla} />
  </g>
); };
const Kavanoz: React.FC<{ x: number; t: number; yum?: React.ReactNode; kabarcik?: number }> = ({ x, t, yum, kabarcik }) => (
  <g transform={`translate(${x} ${JY})`}><KavanozD t={t} kabarcik={kabarcik} ic={<g transform={`translate(${-x} ${-JY})`}>{yum}</g>} /></g>
);

/* ---------- Çizgi ---------- */
const zipY = (P: number): number => {
  // alçaktan bırakma: 16.45'te bırakır, tabağa düşer ve seker
  const t = P - 16.45;
  if (t < 0) return 985;
  const h0 = 985, zemin = TABAK[1] - 88;
  const g = 2600;
  let y = h0, v = 0, tt = 0;
  const dt = 1 / 120;
  while (tt < t) { v += g * dt; y += v * dt; if (y > zemin) { y = zemin; v = -v * 0.74; } tt += dt; }
  return y;
};
const cizgiPoz = (P: number): Poz => {
  const b: Poz = { x: CZ.x, y: CZ.y, s: CZ.s, goz: 'acik', agiz: 'sirit', kas: 'kalkik', bakis: [1, 0.5], golge: true, nefes: true, kolSag: DUZ, kolSol: DUZ };
  const ustte = kol(JX - 60, JY - 330, 1);
  if (P < C.takvim) {
    const birak = io(lin(P, 1.05, 1.35));
    return { ...b, kolSag: kolKaris(ustte, kol(JX - 150, 1170, 1), birak), kolSol: P > 3 ? [30, -70] : DUZ, agiz: P > 2.5 ? 'o' : 'sirit' };
  }
  if (P < C.isik) {
    const dok = tepe(P, 9.7, 9.95, 10.4, 10.65);
    return { ...b, kolSag: kolKaris(DUZ, kol(JX - 130, JY - 430, 1), dok), egim: 5 * dok, agiz: P > 10.7 ? 'kocaman' : 'duz' };
  }
  if (P < C.zipla) {
    const kaldir = io(lin(P, C.isik, C.isik + 0.4));
    return { ...b, kolSag: kolKaris(DUZ, kol(455, 900, 1), kaldir), bakis: [1, -0.6], goz: 'acik', agiz: 'o' };
  }
  if (P < C.son) {
    const alcak = kol(TABAK[0] - 10, 925, 1);
    const yuksek = kol(450, 930, 1);
    const ust = io(lin(P, 17.9, 18.3));
    const splat = P > 18.95;
    return { ...b, kolSag: P < 17.6 ? kolKaris(alcak, DUZ, io(lin(P, 16.5, 16.85))) : kolKaris(kol(TABAK[0] - 90, 1190, 1), yuksek, ust), bakis: P > 18.5 ? [0.2, -1] : [1, 0.6], bas: splat ? Math.sin(P * 34) * 7 * (1 - lin(P, 18.95, 19.4)) : 0, y: CZ.y + (splat ? 46 * (1 - ob(lin(P, 18.95, 19.35))) : 0), goz: splat ? 'sikis' : 'mutlu', agiz: splat ? 'eksi' : 'sirit', kas: splat ? 'uzgun' : 'kalkik', egim: splat ? 4 : 0 };
  }
  const silk = P < 20.6 ? Math.sin(P * 30) * 14 : 0;
  const ustte2 = io(lin(P, 20.6, 21.2));
  return { ...b, bacak: silk, kolSag: kolKaris(DUZ, ustte, ustte2), goz: P < 20.4 ? 'sikis' : 'acik', agiz: P < 20.4 ? 'eksi' : 'sirit', kas: 'kalkik', bakis: P < 20.4 ? [0.2, 1] : [1, 0.5] };
};
const cizgiPozY = yumusat(cizgiPoz, 0);

const Mutfak: React.FC<{ T: number; P?: number }> = ({ T, P }) => {
  const t = P ?? T;
  const p = cizgiPozY(t);
  const ciplak = io(lin(t, 10.55, 11.2));
  const zipla = t >= C.zipla && t < C.son;
  const jx = zipla ? 905 : JX;
  const elde = (t >= C.isik && t < C.zipla) ? true : false;
  // kavanozdaki yumurta
  const icYum = (() => {
    if (t < 1.1 || t >= C.son) return null;
    if (t >= 21.25) return null;
    if (elde || zipla) return null;
    const dus = io(lin(t, 1.1, 1.45));
    const y = JY - 330 + (JY - 84 - (JY - 330)) * dus;
    return <Yumurta x={JX} y={y} ciplak={ciplak} />;
  })();
  const kab = t >= 1.5 && t < C.takvim ? lin(t, 2.5, 3.4) : t >= C.takvim && t < 10.5 ? 0.6 : 0;
  const saat = t >= C.saat && t < C.takvim;
  const takvim = t >= C.takvim && t < C.isik;
  const gun = t < 9.3 ? 1 : 2;
  const cevir = tepe(t, 9.15, 9.3, 9.3, 9.45);
  // zıplama yumurtası
  const zY = zipla ? (t < 17.9 ? zipY(t) : null) : null;
  const yuksekU = t >= 18.5 && t < C.son ? lin(t, 18.5, 18.95) : 0;
  const splat = t >= 18.95 && t < 21.0;
  const zY0 = zY;
  return (
    <Sahne ad="y7/mw-mutfak" u={lin(T, 0, 22)} ox={520} oy={1100}>
      <MutfakCan t={T} />
      <Toz t={T} x0={80} x1={1000} y0={260} y1={1300} />
      <rect x={533} y={800} width={324} height={336} rx={18} fill="#2A2036" opacity={0.6} />
      {/* duvar saati / takvim */}
      {saat && (
        <g transform={`translate(900 640) scale(${1.15 * ob(lin(t, C.saat, C.saat + 0.3))})`}>
          <circle cx={6} cy={8} r={88} fill="#1A0E22" opacity={0.4} /><circle r={88} fill="#D8483A" stroke={INK} strokeWidth={6} /><circle r={74} fill="#FFF4DC" stroke={INK} strokeWidth={4} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M0 -66 v${i % 3 ? 7 : 13}`} stroke={INK} strokeWidth={i % 3 ? 3 : 5.5} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}<path d="M-74 -22 A78 78 0 0 1 -26 -74" stroke="#FFB0A0" strokeWidth={6} fill="none" strokeLinecap="round" /><circle r={7} fill="#D8483A" stroke={INK} strokeWidth={3} />
          <path d={`M0 0 L${Math.sin(t * 14) * 60} ${-Math.cos(t * 14) * 60}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d={`M0 0 L${Math.sin(t * 1.2) * 40} ${-Math.cos(t * 1.2) * 40}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <text y={134} textAnchor="middle" fontFamily={fontDuz} fontSize={46} fill={KREM} stroke={INK} strokeWidth={8} paintOrder="stroke">+15 min</text>
        </g>
      )}
      {takvim && (
        <g transform={`translate(900 640) scale(${ob(lin(t, C.takvim, C.takvim + 0.3))})`}>
          <rect x={-82} y={-88} width={180} height={200} rx={14} fill="#1A0E22" opacity={0.4} /><rect x={-84} y={-92} width={180} height={200} rx={14} fill="#D9C6A6" stroke={INK} strokeWidth={5} />
          <rect x={-90} y={-100} width={180} height={200} rx={14} fill="#FFF4DC" stroke={INK} strokeWidth={6} />{[-50, 0, 50].map((q) => <path key={q} d={`M${q} -118 v30`} stroke={INK} strokeWidth={9} strokeLinecap="round" />)}<path d="M-72 84 H72 M-72 -34 H72" stroke="#C9AE86" strokeWidth={3} strokeDasharray="6 6" /><path d="M90 66 L56 100 H78 Q90 100 90 88 Z" fill="#E3CFAE" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <rect x={-90} y={-100} width={180} height={50} rx={14} fill="#E8413A" stroke={INK} strokeWidth={6} />
          <text y={-62} textAnchor="middle" fontFamily={fontDuz} fontSize={32} fill="#fff">DAY</text>
          <text y={60} textAnchor="middle" fontFamily={fontDuz} fontSize={110} fill={INK}>{gun}</text>
          {cevir > 0 && <path d={`M-90 -50 h180 v${150 * (1 - cevir)} h-180 Z`} fill="#FFF4DC" stroke={INK} strokeWidth={4} transform={`scale(1 ${1 - cevir})`} />}
        </g>
      )}
      {/* kedi mikrodalganın üstünde: zıplayan yumurtayı izler, kafaya düşünce güler */}
      <Kedi x={655} y={742 - zipla7(t, [2.6, 19.0], 80, 0.36)} t={T} s={0.95} hal={(t >= 18.55 && t < 19.2) || (t >= 10.75 && t < C.isik + 0.3) ? 'sok' : t >= 19.2 && t < 20.9 ? 'mutlu' : 'otur'}
        bakis={elde ? [-1, 0.6] : zY0 !== null ? [-0.5, (zY0 - 900) / 330] : yuksekU > 0 ? [-1, -0.8] : [-0.4, 0.9]} />
      {/* tabak (zıplama) */}
      {zipla && <ellipse cx={TABAK[0]} cy={TABAK[1]} rx={165} ry={34} fill="#F4F0FA" stroke={INK} strokeWidth={5} />}
      {zipla && <g fill="none"><ellipse cx={TABAK[0]} cy={TABAK[1] - 3} rx={150} ry={27} stroke="#3B7FB5" strokeWidth={5} /><ellipse cx={TABAK[0]} cy={TABAK[1] + 2} rx={104} ry={17} fill="#DAD2EA" stroke="#B4A8CC" strokeWidth={3} /><path d={`M${TABAK[0] - 142} ${TABAK[1] - 4} Q${TABAK[0] - 110} ${TABAK[1] - 24} ${TABAK[0] - 40} ${TABAK[1] - 28}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />{Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.28; return <circle key={i} cx={TABAK[0] + Math.cos(a) * 128} cy={TABAK[1] - 1 + Math.sin(a) * 22} r={3.6} fill="#E8734A" />; })}</g>}
      <Kavanoz x={jx} t={t} yum={icYum} kabarcik={kab} />
      {/* sirke dökme */}
      {t >= 10.0 && t < 10.42 && <path d={`M${JX} ${JY - 335} q6 90 0 ${215 * lin(t, 10.0, 10.12)}`} stroke="#F2D68A" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.85} />}
      {zY !== null && <Yumurta x={TABAK[0]} y={zY} ciplak={1} ez={Math.max(0, 1 - (TABAK[1] - 88 - zY) / 34) * 0.9} />}
      {zipla && [16.85, 17.45].map((a, i) => <Vurgu key={i} x={TABAK[0]} y={TABAK[1]} u={lin(t, a, a + 0.35)} r={120 - i * 30} n={10} />)}
      <Zemin />
      <ellipse cx={p.x} cy={CZ.y + 6} rx={150} ry={22} fill="#000" opacity={0.35} />
      <Cizgi {...p} elSag={
        (t < 1.1 && t >= 0) || (t >= 21.0) ? <Yumurta x={0} y={56} s={0.85} /> :
        elde ? <Yumurta x={0} y={-52} s={1} ciplak={1} parla={lin(t, C.isik + 0.3, C.isik + 0.8)} /> :
        t >= 9.68 && t < 10.68 ? (
          /* sirke şişesi elde: ağzı kavanozun üstüne iner */
          <g transform={`scale(1.06) rotate(${125 * tepe(t, 9.7, 9.95, 10.4, 10.65)}) translate(0 45)`}>
            <SirkeSise />
          </g>
        ) :
        zipla && (t < 16.45 || (t >= 17.9 && t < 18.5)) ? <Yumurta x={0} y={60} s={0.85} ciplak={1} /> : undefined} />
      {/* yüksekten düşen yumurta */}
      {yuksekU > 0 && yuksekU < 1 && <Yumurta x={450 + (CZ.x + 10 - 450) * yuksekU} y={930 - 60 * yuksekU - 1250 * yuksekU * (1 - yuksekU)} ciplak={1} />}
      {splat && (() => {
        const [bx, by] = basKonum(p), a = t - 18.95;
        return (
          <g>
            <YuzYumurta x={bx} y={by} s={CZ.s} t={a} o={1 - lin(t, 20.5, 21.0)} />
            {Array.from({ length: 16 }, (_, i) => { const u = lin(a, 0, 0.75), q = -Math.PI * (0.05 + 0.9 * r1(i + 30)), v = 260 + r1(i + 31) * 300, x = bx + Math.cos(q) * v * u, y = by - 90 + Math.sin(q) * v * u + 760 * u * u; return u < 1 ? <ellipse key={i} cx={x} cy={y} rx={12 + r1(i + 32) * 17} ry={9 + r1(i + 33) * 10} fill={i % 3 ? '#FBF6EA' : '#FFC23A'} stroke={INK} strokeWidth={3} transform={`rotate(${u * 300 + i * 40} ${x} ${y})`} opacity={1 - lin(u, 0.8, 1)} /> : null; })}
            <Vurgu x={bx} y={by - 60} u={lin(t, 18.95, 19.4)} r={210} n={16} renk="#FFD54A" />
          </g>
        );
      })()}
    </Sahne>
  );
};

/* ---------- kabuk yüzeyi ---------- */
const Kabuk: React.FC<{ T: number }> = ({ T }) => {
  const asit = lin(T, 5.2, 5.8);
  const co2 = lin(T, 7.6, 8.0);
  return (
    <Sahne ad="y7/kabuk" u={lin(T, C.kabuk, C.takvim)} ox={540} oy={1300}>
      <rect x={0} y={0} width={1080} height={1920} fill="#14102A" opacity={0.25} />
      {/* ışık huzmesi ve asit bulutu */}
      {[0, 1, 2].map((i) => <path key={`l${i}`} d={`M${330 + i * 190 + Math.sin(T + i) * 20} -10 h70 L${380 + i * 210} 1240 h-190 Z`} fill="#FFD9A0" opacity={0.09 + 0.03 * Math.sin(T * 2 + i)} />)}
      {/* çukurlar büyür */}
      {Array.from({ length: 10 }, (_, i) => (
        <ellipse key={i} cx={100 + r1(i + 120) * 880} cy={1280 + r1(i + 121) * 400} rx={(20 + r1(i + 122) * 40) * lin(T, 5.6, 8.6)} ry={(10 + r1(i + 122) * 20) * lin(T, 5.6, 8.6)} fill="#2A1840" opacity={0.85} stroke="#E8B86A" strokeWidth={5} />
      ))}
      {/* çözünen kireç taneleri ve köpüren çukur ağızları */}
      {Array.from({ length: 10 }, (_, i) => { const cx = 100 + r1(i + 120) * 880, cy = 1280 + r1(i + 121) * 400, a = lin(T, 5.6, 7.0); return <g key={`c${i}`} opacity={a}>{[0, 1, 2, 3].map((k) => { const ph = (T * 0.9 + k / 4 + r1(i + 125)) % 1; return <g key={k}><circle cx={cx - 24 + k * 16 + Math.sin(T * 4 + k) * 5} cy={cy - 6 - ph * 90} r={5 + 9 * ph} fill="#fff" fillOpacity={0.4} stroke="#fff" strokeWidth={2.5} opacity={1 - ph} /><path d="M-7 -4 L3 -8 L8 2 L-2 7 Z" fill="#FFF0CC" stroke="#A8743A" strokeWidth={2} transform={`translate(${cx + 30 - k * 20 + ph * 40} ${cy - ph * 60 + ph * ph * 80}) rotate(${T * 160 + k * 90})`} opacity={1 - ph} /></g>; })}</g>; })}
      {/* asit parçacıkları iner */}
      {Array.from({ length: 16 }, (_, i) => {
        const ph = ((T - 5.0) * 0.6 + r1(i + 130)) % 1;
        const x = 80 + r1(i + 131) * 920;
        return (
          <g key={i} opacity={asit * (ph < 0.9 ? 1 : 0)}>
            {ph > 0.86 && <circle cx={x} cy={1262} r={(ph - 0.86) * 420} fill="none" stroke="#FFE27A" strokeWidth={7} />}
            <path d={`M${x} ${440 + ph * 760} v-54`} stroke="#FF9AB0" strokeWidth={12} strokeLinecap="round" opacity={0.45} /><circle cx={x} cy={500 + ph * 760} r={33} fill="#F0486C" stroke={INK} strokeWidth={4} /><path d={`M${x - 20} ${490 + ph * 760} a22 22 0 0 1 16 -14`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
            <text x={x} y={500 + ph * 760 + 12} textAnchor="middle" fontFamily={fontDuz} fontSize={34} fill="#fff">H⁺</text>
          </g>
        );
      })}
      {/* CO2 kabarcıkları yükselir */}
      {Array.from({ length: 14 }, (_, i) => {
        const ph = ((T - 4.9) * 0.45 + r1(i + 140)) % 1;
        const x = 100 + r1(i + 141) * 880 + Math.sin(T * 2 + i) * 20;
        const r = (44 + r1(i + 142) * 34) * (0.5 + 0.5 * Math.min(1, ph * 3));
        return (
          <g key={i} opacity={Math.sin(ph * Math.PI) * 0.9}>
            <circle cx={x} cy={1260 - ph * 900} r={r} fill="#DDF2FF" fillOpacity={0.35} stroke="#fff" strokeWidth={4} /><path d={`M${x - r * 0.66} ${1260 - ph * 900 - r * 0.12} a${r * 0.7} ${r * 0.7} 0 0 1 ${r * 0.44} ${-r * 0.5}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" /><circle cx={x + r * 0.5} cy={1260 - ph * 900 + r * 0.5} r={r * 0.09} fill="#fff" />
            <text x={x} y={1260 - ph * 900 + 10} textAnchor="middle" fontFamily={fontDuz} fontSize={36} fill="#fff" opacity={co2}>CO₂</text>
          </g>
        );
      })}
      <Etiket7 x={250} y={1395} s="shell: CaCO₃" o={lin(T, 6.0, 6.3)} />
      <Sunucu7 T={T - C.kabuk} hedef={[730, 1220]} goz={T > 7.5 ? 'sok' : 'acik'} vur={[0.7, 2.75]} />
    </Sahne>
  );
};

/* ---------- zar ve ozmoz: dev yumurta sirkenin içinde şişer ---------- */
const Zar: React.FC<{ T: number }> = ({ T }) => {
  const u = T - C.zar;
  const buyu = io(lin(T, 14.4, 15.9));
  const cx = 480, cy = 870;
  const k = 0.84 * ob(lin(u, 0, 0.3)) * (1 + 0.17 * buyu);
  const egri = (q: number, dal = 0) => Array.from({ length: 73 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    const y = -Math.cos(a), x = Math.sin(a) * (1 + 0.1 * y);
    const w = 1 + dal * Math.sin(a * 6 + T * 5);
    return `${i ? 'L' : 'M'}${x * 330 * q * w} ${y * 420 * q * w}`;
  }).join(' ') + 'Z';
  return (
    <Sahne ad="" ton="deniz" zaman={T} u={lin(T, C.zar, C.zipla)} ox={cx} oy={cy}>
      <defs>
        <radialGradient id="o8-ic" cx="0.38" cy="0.3" r="0.85"><stop offset="0" stopColor="#FFF4C4" /><stop offset="0.6" stopColor="#FFC860" /><stop offset="1" stopColor="#E8862E" /></radialGradient>
        <radialGradient id="o8-sari" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFC23A" /><stop offset="1" stopColor="#E8641E" /></radialGradient>
      </defs>
      <Toz t={T} n={50} renk="#BFE8FF" y0={100} y1={1700} />
      <g transform={`translate(${cx} ${cy})`}>
        <g transform={`scale(${k})`}>
          <path d={egri(1.06, 0.006)} fill="#FFE9B0" opacity={0.25} />
          <path d={egri(1, 0.006)} fill="url(#o8-ic)" fillOpacity={0.92} stroke={INK} strokeWidth={20} />
          <path d={egri(0.985, 0.006)} fill="none" stroke="#FFF6DC" strokeWidth={13} strokeDasharray="42 16" />
          {/* zarın lif dokusu ve akın içindeki kıvrımlar */}
          {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 6.28; return <path key={`z${i}`} d={`M${Math.sin(a) * 300} ${-Math.cos(a) * 384} q${Math.cos(a) * 40 - Math.sin(a) * 24} ${Math.sin(a) * 40 + Math.cos(a) * 24} ${Math.cos(a) * 74 - Math.sin(a) * 8} ${Math.sin(a) * 74 + Math.cos(a) * 8}`} stroke="#D98A3A" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5} />; })}
          <path d={`M-30 -84 q${20 + 10 * Math.sin(T * 2)} -60 -14 -110 t10 -100 M40 206 q${-26 + 10 * Math.sin(T * 2.3)} 40 10 80 t-8 70`} stroke="#FFF6DC" strokeWidth={17} fill="none" strokeLinecap="round" opacity={0.6} />
          <circle cx={Math.sin(T * 1.5) * 14} cy={60 + Math.cos(T * 1.8) * 12} r={150} fill="url(#o8-sari)" stroke="#C2541A" strokeWidth={6} />
          <ellipse cx={-50} cy={6} rx={34} ry={24} fill="#fff" opacity={0.55} transform="rotate(-30 -50 6)" />
          <path d="M-215 -150 q40 -120 130 -170" stroke="#fff" strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.85} />
        </g>
        {/* ilk boyu */}
        <path d={egri(0.84)} fill="none" stroke="#1B1238" strokeWidth={9} strokeDasharray="26 18" opacity={0.75 * lin(buyu, 0.25, 0.5)} />
        {/* su dört bir yandan zardan içeri sızar */}
        {Array.from({ length: 34 }, (_, i) => {
          const a = (i / 34) * Math.PI * 2 + r1(i + 160) * 0.2;
          const ph = (u * 0.75 + r1(i + 161)) % 1;
          const d = 1.62 - ph * 1.02;
          const x = Math.sin(a) * 330 * d * 0.95, y = -Math.cos(a) * 420 * d * 0.95;
          const yakin = Math.abs(d - 1) < 0.1;
          return <g key={i} opacity={Math.min(1, Math.sin(ph * Math.PI) * 1.8)}><circle cx={x - 13} cy={y + 15} r={yakin ? 8 : 11} fill="#F4FAFF" stroke={INK} strokeWidth={4} /><circle cx={x + 13} cy={y + 15} r={yakin ? 8 : 11} fill="#F4FAFF" stroke={INK} strokeWidth={4} /><circle cx={x} cy={y} r={yakin ? 17 : 22} fill="#3E98FF" stroke={INK} strokeWidth={5} /><circle cx={x - 7} cy={y - 8} r={6} fill="#fff" /></g>;
        })}
        {[[-1, -0.55], [1, -0.55], [-1, 0.5], [1, 0.5]].map(([sx, sy], i) => { const m = Math.sin(T * 7) * 12; return <g key={i} transform={`translate(${sx * (395 - m)} ${sy * (440 - m)}) rotate(${(Math.atan2(-sy * 420, -sx * 330) * 180) / Math.PI})`}><path d="M-60 0 H44 M10 -34 L50 0 L10 34" stroke={KREM} strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>; })}
      </g>
      <Etiket7 x={cx} y={cy + 60} s="less water" renk={SARI} o={lin(u, 0.8, 1.05)} />
      <Etiket7 x={270} y={420} s="more water" renk="#8FD3FF" o={lin(u, 0.35, 0.6)} />
      <Sunucu7 T={u} hedef={[760, 1240]} goz={buyu > 0.4 ? 'sok' : 'acik'} vur={[0.55, 1.65]} />
    </Sahne>
  );
};

const BASLIK: [number, number, string, number][] = [
  [0.85, C.saat, '2 DAYS IN VINEGAR', 200],
  [C.saat + 0.1, C.kabuk, 'FIZZING?', 200],
  [C.kabuk + 0.1, C.takvim, 'SHELL + ACID → CO₂', 200],
  [C.takvim + 0.1, C.isik, 'DAY 2: NO SHELL', 200],
  [C.isik + 0.1, C.zar, 'JUST SKIN', 200],
  [C.zar + 0.1, C.zipla, 'IT GROWS', 200],
  [C.zipla + 0.1, 18.95, 'BOING…', 200],
  [18.95, C.son, 'SPLAT', 200],
];
const KUCUK: [number, number, string][] = [[C.son + 0.2, 22, "DON'T EAT IT"]];
const EFEKT: [string, number, number][] = [
  ['y7/splat2', 0, 0.6],
  ['y7/geri-sar', C.geri, 0.55],
  ['y7/blup', 1.42, 0.5],
  ['y7/fisirti', 2.6, 0.4], ['y7/saat-tik', C.saat + 0.2, 0.3],
  ['whoosh', C.kabuk - 0.08, 0.12], ['y7/kitir', 5.4, 0.45], ['y7/fisirti', 6.6, 0.35],
  ['y7/sayfa', 9.25, 0.5], ['y7/dokme', 9.85, 0.45],
  ['y7/vii', 11.5, 0.35],
  ['whoosh', C.zar - 0.08, 0.12], ['y7/vii', 15.3, 0.4],
  ['whoosh', C.zipla - 0.08, 0.12], ['y7/boing', 16.85, 0.55], ['y7/boing', 17.45, 0.38],
  ['y7/splat2', 18.95, 0.6], ['y7/wah', 19.2, 0.3],
  ['y7/blup', 21.5, 0.35],
];

export const Y7O8: React.FC = () => {
  const f = useCurrentFrame();
  const T = f / FPS - OFF;
  let sahne: React.ReactNode;
  let geri = 0;
  if (T < C.geri) sahne = <Mutfak T={Math.max(0, T)} P={18.99 + donarak(T) * 0.8} />;
  else if (T < C.mutfak) {
    geri = lin(T, C.geri, C.mutfak);
    sahne = <Mutfak T={T} P={geri < 0.5 ? 19.1 - geri * 1.2 : 0.8} />;
  } else if (T < C.kabuk) sahne = <Mutfak T={T} />;
  else if (T < C.takvim) sahne = <Kabuk T={T} />;
  else if (T < C.zar) sahne = <Mutfak T={T} />;
  else if (T < C.zipla) sahne = <Zar T={T} />;
  else sahne = <Mutfak T={T} />;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      {sahne}
      <AcilisVurgu f={f} cx={300} cy={950} r={560} />
      {geri > 0 && geri < 1 && <GeriSarKatman f={f} />}
      <Katmanlar T={T} f={f} words={words} ses="shorts/y7/o8/ses.mp3" sesSure={SES} baslik={BASLIK} efekt={EFEKT} kucuk={KUCUK}
        yer={[[C.mutfak, C.kabuk, 430, 40], [C.kabuk, C.takvim, 40, 290], [C.takvim, C.zar, 430, 40], [C.zar, C.zipla, 40, 290], [C.zipla, 23, 430, 40]]} kesimler={[C.mutfak, C.kabuk, C.takvim, C.zar, C.zipla, C.son]} />
    </AbsoluteFill>
  );
};
