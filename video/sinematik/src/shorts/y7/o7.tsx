/**
 * O-7 "Full can or empty. Which one wins?" — tam animasyon yarış (22 Ara 2026).
 * Arka plan public/y7/rampa.png aynalanmış (kitaplar sağda, rampa sola iner). Kutular ve fizik kodla.
 * Fizik: boş kutu (ince kabuk, I≈mr²) enerjisinin yarısını dönmeye verir; dolu kutuda içecek neredeyse dönmez → ivme g·sinθ'ya yakın.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { FPS, OFF } from '../ortak';
import { Cizgi } from './cizgi7';
import { KutuKapak } from './esya7';
import { RampaCan } from './fon7';
import { ik, lin, Poz, yumusat } from '../sessiz/kit';
import { KREM, r1, SARI } from '../y7sb/parcalar';
import { GeriSarKatman, io, Katmanlar, kolKaris, ob, Sahne, Sunucu7, tepe, Toz, Vurgu, Zemin } from './ortak7';
import { AcilisVurgu, Kedi } from './kedi7';
import WORDS from './o7-words.json';

const words = WORDS as Word[];
const SES = 19.98;
export const Y7_O7_FRAMES = 21 * FPS;

const C = { geri: 0.45, mutfak: 0.75, bol: 2.5, go: 4.1, rontgen: 7.0, dolu: 11.2, mit: 15.1, son: 18.8 };
const R1 = 4.2; // ilk bırakış
const R2 = 16.0; // ağırlık yarışı bırakış

/* ---------- rampa geometrisi (ayna arka plana göre) ---------- */
const TOP: [number, number] = [112, 779];
const ALT: [number, number] = [830, 1173];
const LR = Math.hypot(ALT[0] - TOP[0], ALT[1] - TOP[1]);
const D: [number, number] = [(ALT[0] - TOP[0]) / LR, (ALT[1] - TOP[1]) / LR];
const N: [number, number] = [D[1], -D[0]]; // yukarı normal
const U0 = 0.38;
const RAMPA = LR * (1 - U0);
const MASA_Y = 1190;
const BITIS = 940;
const MASA = BITIS - ALT[0];
const RK = 60; // kutu yarıçapı

const yol = (s: number, r: number): [number, number] => {
  if (s < RAMPA) {
    const px = TOP[0] + (ALT[0] - TOP[0]) * U0 + D[0] * s;
    const py = TOP[1] + (ALT[1] - TOP[1]) * U0 + D[1] * s;
    return [px + N[0] * r, py + N[1] * r];
  }
  return [ALT[0] + (s - RAMPA), MASA_Y - r];
};
/** Yarışta alınan yol (px). a: rampa ivmesi (px/s²). */
const mesafe = (t: number, a: number, geride = 0) => {
  if (t <= 0) return 0;
  const tr = Math.sqrt((2 * RAMPA) / a);
  if (t < tr) return 0.5 * a * t * t;
  const v = a * tr;
  const ek = v * (t - tr);
  const kalan = MASA + 15 - geride;
  return RAMPA + (ek < kalan ? ek : kalan); // bitişten biraz sonra durur
};
const A_DOLU = 1096;
const A_BOS = A_DOLU * 0.6;

type Kutu = { x: number; y: number; aci: number; tur: 'dolu' | 'bos' | 'agir' | 'hafif'; s: number; etiket: string };

/** Rampa eni (arka kenarın kayması) ve iki şerit: ön = dolu, arka = boş. */
const EN: [number, number] = [120, -104];
const ON: [number, number] = [EN[0] * 0.16, EN[1] * 0.16];
const ARKA: [number, number] = [EN[0] * 0.8, EN[1] * 0.8];

/** Mutfakta kutuların durumu (P = sahne zamanı). */
const kutular = (P: number): Kutu[] => {
  const tutulu = (tA: 'dolu' | 'hafif', tB: 'bos' | 'agir', eA: string, eB: string): Kutu[] => {
    const [x, y] = yol(0, RK);
    const sall = Math.sin(P * 3) * 2;
    return [
      { x: x + ARKA[0], y: y + ARKA[1] + sall, aci: 0, tur: tB, s: 0.92, etiket: eB },
      { x: x + ON[0], y: y + ON[1] + sall, aci: 0, tur: tA, s: 1, etiket: eA },
    ];
  };
  const yaris = (t: number, aOn: number, aArka: number, tA: 'dolu' | 'hafif', tB: 'bos' | 'agir', eA: string, eB: string): Kutu[] => {
    const sOn = mesafe(t, aOn, aOn === aArka ? 130 : 0);
    const sArka = mesafe(t, aArka, aOn === aArka ? 130 : 215);
    const [xo, yo] = yol(sOn, RK);
    const [xa, ya] = yol(sArka, RK);
    return [
      { x: xa + ARKA[0], y: ya + ARKA[1], aci: (sArka / RK) * 57.3, tur: tB, s: 0.92, etiket: eB },
      { x: xo + ON[0], y: yo + ON[1], aci: (sOn / RK) * 57.3, tur: tA, s: 1, etiket: eA },
    ];
  };
  if (P < R1) return tutulu('dolu', 'bos', 'FULL', 'EMPTY');
  if (P < C.mit) return yaris(P - R1, A_DOLU, A_BOS, 'dolu', 'bos', 'FULL', 'EMPTY');
  if (P < R2) return tutulu('hafif', 'agir', 'LIGHT', 'HEAVY');
  if (P < C.son) return yaris(P - R2, A_BOS, A_BOS, 'hafif', 'agir', 'LIGHT', 'HEAVY');
  return tutulu('dolu', 'bos', 'FULL', 'EMPTY');
};

/** Kutu uç görünüşü (dönme işaretli). */
const KutuUc: React.FC<{ k: Kutu; etiketO?: number }> = ({ k, etiketO = 1 }) => {
  const renk = k.tur === 'dolu' ? '#D8342C' : k.tur === 'bos' ? '#3BA7B5' : k.tur === 'agir' ? '#5B5F73' : '#9FD4DC';
  return (
    <g transform={`translate(${k.x} ${k.y}) scale(${k.s})`}>
      <ellipse cx={4} cy={RK + 4} rx={RK * 0.9} ry={8} fill="#000" opacity={0.25} />
      <g transform={`rotate(${k.aci})`}>
        <KutuKapak r={RK} renk={renk} />
      </g>
      <g opacity={etiketO} transform={`translate(0 ${k.s < 1 ? -RK - 40 : RK + 42})`}>
        <rect x={-76} y={-29} width={152} height={56} rx={14} fill={renk} stroke={INK} strokeWidth={4} />
        <text x={0} y={13} textAnchor="middle" fontFamily={fontDuz} fontSize={38} fill="#fff">{k.etiket}</text>
      </g>
    </g>
  );
};

/* ---------- mutfak Çizgi ---------- */
const CZ = { x: 180, y: 1878, s: 1.55 };
const kol = (tx: number, ty: number, side: 1 | -1) => ik(CZ.x, CZ.y, CZ.s, tx, ty, side);
const TUT: [number, number] = (() => { const [x, y] = yol(0, RK); return kol(x - RK - 6, y - 8, 1); })();
const cizgiPoz = (P: number): Poz => {
  const b: Poz = { x: CZ.x, y: CZ.y, s: CZ.s, goz: 'acik', agiz: 'sirit', kas: 'kalkik', bakis: [1, 0.3], golge: true, nefes: true, kolSol: [14, 12], kolSag: TUT };
  if (P < R1) return { ...b, agiz: P > C.go - 0.6 ? 'o' : 'sirit', kas: P > 2.4 ? 'catik' : 'kalkik' };
  if (P < C.mit) {
    const birak = io(lin(P, R1, R1 + 0.3));
    const sevin = io(lin(P, 5.6, 5.9));
    const kolS = kolKaris(TUT, [40, 30], birak);
    return { ...b, goz: sevin > 0.5 ? 'mutlu' : 'acik', agiz: sevin > 0.5 ? 'kocaman' : 'o', kas: 'kalkik', bakis: [1, 0.5],
      kolSag: kolKaris(kolS, [138, 22], sevin), kolSol: kolKaris([14, 12], [138, 22], sevin), y: CZ.y - Math.max(0, Math.sin((P - 5.7) * 9)) * 14 * sevin, egim: -3 * birak };
  }
  if (P < R2) return { ...b, kas: 'kalkik', agiz: 'o', bakis: [1, -0.4] };
  if (P < C.son) {
    const birak = io(lin(P, R2, R2 + 0.3));
    const omuz = io(lin(P, 17.3, 17.6));
    return { ...b, kas: 'kalkik', agiz: omuz > 0.5 ? 'duz' : 'o', bakis: omuz > 0.5 ? [0, 0] : [1, 0.5], kolSag: kolKaris(kolKaris(TUT, [30, 30], birak), [70, -110], omuz), kolSol: kolKaris([14, 12], [70, -110], omuz), bas: -6 * omuz };
  }
  const goz = tepe(P, 19.4, 19.6, 20.2, 20.4);
  return { ...b, goz: goz > 0.5 ? 'goz-kirp' : 'acik', bakis: [0.3 * (1 - goz), 0.2], agiz: 'sirit', kas: 'kalkik' };
};
const cizgiPozY = yumusat(cizgiPoz, 0);

const Mutfak: React.FC<{ T: number; P?: number; yavas?: boolean }> = ({ T, P, yavas }) => {
  const t = P ?? T;
  const p = cizgiPozY(t);
  const ks = kutular(t);
  const bitisFlas = t > 5.3 && t < 6.6 ? tepe(t, 5.33, 5.38, 5.5, 5.9) : 0;
  const kazanan = t >= 5.4 && t < C.mit;
  const berabere = t >= 17.3 && t < C.son;
  return (
    <Sahne ad="y7/rampa" u={lin(T, C.mutfak, 21)} ox={540} oy={1100}>
      <RampaCan t={T} />
      <Toz t={T} x0={120} x1={960} y0={500} y1={1150} />
      {/* iki şeritli geniş rampa ve masadaki pist */}
      <defs>
        <linearGradient id="o7-tahta" x1="0" y1="0" x2="1" y2="0.55"><stop offset="0" stopColor="#B4683A" /><stop offset="0.6" stopColor="#D98B4E" /><stop offset="1" stopColor="#F0A860" /></linearGradient>
      </defs>
      <path d={`M${TOP[0]} ${TOP[1]} L${ALT[0]} ${ALT[1]} l${EN[0]} ${EN[1]} L${TOP[0] + EN[0]} ${TOP[1] + EN[1]} Z`} fill="url(#o7-tahta)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M${TOP[0]} ${TOP[1]} L${ALT[0]} ${ALT[1]} v20 L${TOP[0] - 6} ${TOP[1] + 26} Z`} fill="#7E4722" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {[0.08, 0.5, 0.92].map((u) => [0.1, 0.9].map((k) => { const x = TOP[0] + (ALT[0] - TOP[0]) * u + EN[0] * k, y = TOP[1] + (ALT[1] - TOP[1]) * u + EN[1] * k; return <g key={`${u}${k}`}><circle cx={x} cy={y} r={7} fill="#D5DAE4" stroke={INK} strokeWidth={2.5} /><path d={`M${x - 4} ${y - 3} l8 6`} stroke={INK} strokeWidth={2.4} /></g>; }))}
      {[0.12, 0.3, 0.68, 0.9].map((k) => <path key={k} d={`M${TOP[0] + EN[0] * k + 30} ${TOP[1] + EN[1] * k + 17} L${ALT[0] + EN[0] * k - 40} ${ALT[1] + EN[1] * k - 22}`} stroke="#8A4A26" strokeWidth={4} opacity={0.4} />)}
      <path d={`M${TOP[0] + EN[0] * 0.5} ${TOP[1] + EN[1] * 0.5} L${ALT[0] + EN[0] * 0.5} ${ALT[1] + EN[1] * 0.5}`} stroke={KREM} strokeWidth={8} strokeDasharray="30 20" />
      {/* bitiş çizgisi (dama) */}
      <g>
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={BITIS - 9 + (i % 2) * 9} y={MASA_Y - 110 + i * 18} width={9} height={18} fill={i % 2 ? '#fff' : INK} />)}
        <path d={`M${BITIS} ${MASA_Y - 110} V${MASA_Y + 8}`} stroke={INK} strokeWidth={3} />
        <path d={`M${BITIS} ${MASA_Y - 110} l-70 18 70 18 Z`} fill={SARI} stroke={INK} strokeWidth={3} transform={`rotate(${Math.sin(T * 6) * 4} ${BITIS} ${MASA_Y - 110})`} />
      </g>
      {/* hız izleri */}
      {ks.map((k, i) => {
        const v = t > R1 && t < C.mit ? 1 : t > R2 && t < C.son ? 1 : 0;
        return v ? <path key={`h${i}`} d={`M${k.x - 74} ${k.y - 34} l${-74} ${k.x < 800 ? -40 : 0} M${k.x - 78} ${k.y + 2} l${-100} ${k.x < 800 ? -54 : 0}`} stroke="#fff" strokeWidth={5} opacity={0.5 * Math.min(1, Math.abs(Math.sin(k.aci / 57.3 * 0.3)) + 0.3)} strokeLinecap="round" /> : null;
      })}
      {ks.map((k, i) => <KutuUc key={i} k={k} />)}
      {(() => {
        const u = t >= 5.75 && t < C.mit ? lin(t, 5.75, 6.5) : 0, q = u * u;
        const x0 = TOP[0] + EN[0] * 0.55, y0 = TOP[1] + EN[1] * 0.55, x1 = ALT[0] + EN[0] * 0.2 - 200, y1 = ALT[1] + EN[1] * 0.2 - 108;
        const kay = u > 0 && u < 1;
        const yavasla = t >= 4.9 && t < 5.75;
        return <Kedi x={x0 + (x1 - x0) * q} y={y0 + (y1 - y0) * q} t={T} s={0.86} aci={kay ? 28 + 5 * Math.sin(t * 30) : 0} hal={kay || yavasla ? 'sok' : u >= 1 || (t >= 17.3 && t < C.son) ? 'mutlu' : 'otur'} bakis={[0.9, 0.7]} golge={!kay} />;
      })()}
      <Vurgu x={BITIS} y={MASA_Y - 70} u={t < C.rontgen ? lin(t, 5.33, 5.85) : 0} r={150} n={14} renk={SARI} />
      {bitisFlas > 0 && <rect x={0} y={0} width={1080} height={1920} fill="#fff" opacity={bitisFlas * 0.35} />}
      {kazanan && (
        <g transform={`translate(${BITIS - 30} ${MASA_Y - 470}) rotate(${Math.sin(t * 6) * 8}) scale(${1.6 * ob(lin(t, 5.4, 5.7))})`}>
          <path d="M0 -60 l18 38 42 6 -30 30 8 42 -38 -20 -38 20 8 -42 -30 -30 42 -6 Z" fill={SARI} stroke={INK} strokeWidth={5} />
        </g>
      )}
      {berabere && (
        <g transform={`translate(${BITIS - 20} ${MASA_Y - 370}) scale(${ob(lin(t, 17.3, 17.6))})`}>
          <rect x={-80} y={-36} width={160} height={66} rx={16} fill={KREM} stroke={INK} strokeWidth={5} />
          <text x={0} y={12} textAnchor="middle" fontFamily={fontDuz} fontSize={40} fill={INK}>TIE!</text>
        </g>
      )}
      {/* terazi kartı */}
      {t >= C.mit && t < R2 && (
        <g transform={`translate(810 606) scale(${ob(lin(t, C.mit, C.mit + 0.3))})`}>
          <rect x={-200} y={-150} width={400} height={280} rx={30} fill={KREM} stroke={INK} strokeWidth={6} />
          <path d="M0 -110 V90 M-80 90 H80" stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <g transform={`rotate(${-14 * io(lin(t, C.mit + 0.25, C.mit + 0.6))} 0 -100)`}>
            <path d="M-150 -100 H150" stroke={INK} strokeWidth={10} strokeLinecap="round" />
            <path d="M-150 -100 l-40 90 h80 Z M150 -100 l-40 90 h80 Z" fill="none" stroke={INK} strokeWidth={4} />
            <circle cx={-150} cy={-38} r={28} fill="#5B5F73" stroke={INK} strokeWidth={4} />
            <circle cx={150} cy={-38} r={28} fill="#9FD4DC" stroke={INK} strokeWidth={4} />
          </g>
        </g>
      )}
      <Zemin y={1800} />
      <Cizgi {...p} />
      {yavas && (
        <g>
          <rect x={830} y={560} width={210} height={64} rx={14} fill="rgba(14,17,23,0.75)" />
          <text x={935} y={604} textAnchor="middle" fontFamily={fontDuz} fontSize={36} fill={KREM}>SLOW-MO</text>
        </g>
      )}
    </Sahne>
  );
};

/* ---------- bölünmüş ekran + geri sayım ---------- */
const Bolunmus: React.FC<{ T: number }> = ({ T }) => {
  const sayi = T < 2.95 ? '3' : T < 3.4 ? '2' : T < 3.85 ? '1' : 'GO!';
  const sb = [2.5, 2.95, 3.4, 3.85].filter((a) => T >= a).pop() ?? 2.5;
  const iki = (x: number, renk: string, ad: string, dolu: boolean) => (
    <g transform={`translate(${x} 880)`}>
      <rect x={-230} y={-330} width={460} height={660} rx={30} fill={renk} opacity={0.55} stroke={KREM} strokeWidth={6} />
      <g transform={`translate(0 ${-Math.abs(Math.sin(T * 7 + x)) * 26}) rotate(${Math.sin(T * 7 + x) * 5}) scale(1.12)`}>
        <ellipse cx={0} cy={214} rx={128} ry={20} fill="#1A0E22" opacity={0.4} />
        <path d="M-96 -226 L-120 -176 V160 L-92 206 H92 L120 160 V-176 L96 -226 Z" fill={renk} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M62 -210 L104 -172 V156 L78 196 H40 V-210 Z" fill="#000" opacity={0.17} />
        <path d="M-120 -24 Q0 34 120 -24 V34 Q0 92 -120 34 Z" fill="#fff" opacity={0.22} /><path d="M-120 -30 Q0 28 120 -30 M-120 40 Q0 98 120 40" stroke="#FFE27A" strokeWidth={6} fill="none" />
        <path d="M-92 206 H92 L104 186 H-104 Z" fill="url(#e7-celik)" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M-96 -226 L-114 -190 H114 L96 -226 Z" fill="url(#e7-celik)" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={0} cy={-226} rx={98} ry={25} fill="url(#e7-metal)" stroke={INK} strokeWidth={6} /><ellipse cx={0} cy={-226} rx={80} ry={18} fill="#B9C0CE" stroke="#7E879C" strokeWidth={3} /><ellipse cx={-14} cy={-224} rx={26} ry={9} fill="#5F6880" stroke={INK} strokeWidth={2.5} /><path d="M6 -230 h36 q12 6 0 11 h-36 Z" fill="url(#e7-celik)" stroke={INK} strokeWidth={3} />
        {/* soğuk kutunun üstündeki damlalar */}
        {dolu && Array.from({ length: 12 }, (_, i) => { const a = i % 4 === 0 ? ((T * 0.5 + r1(i + 720)) % 1) * 120 : 0, x = -96 + r1(i + 721) * 190, y = 20 + r1(i + 722) * 130 + a; return <path key={`d${i}`} d={`M${x} ${y - 11} q7 10 0 17 q-7 -7 0 -17`} fill="#EAF8FF" stroke="#fff" strokeWidth={1.4} opacity={a > 0 ? 1 - a / 125 : 0.85} />; })}
        {!dolu && [0, 1, 2].map((i) => { const ph = (T * 0.7 + i / 3) % 1; return <path key={`h${i}`} d={`M${-22 + i * 14} ${-250 - ph * 60} q-12 -12 0 -24 t0 -24`} stroke="#DDF6FA" strokeWidth={6} fill="none" strokeLinecap="round" opacity={Math.sin(ph * Math.PI)} />; })}
        {dolu && Array.from({ length: 7 }, (_, i) => {
          const ph = (T * 0.8 + r1(i + 700)) % 1;
          return <circle key={i} cx={(r1(i + 701) - 0.5) * 180} cy={170 - ph * 360} r={6 + r1(i + 702) * 6} fill="#fff" opacity={0.6 * (1 - ph)} />;
        })}
        <path d="M-88 -165 V140" stroke="#fff" strokeWidth={16} strokeLinecap="round" opacity={0.35} />
        {/* rakip bakışı */}
        {[-42, 42].map((e) => <g key={e}><ellipse cx={e} cy={-118} rx={31} ry={36} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={e + (dolu ? 12 : -12)} cy={-112} r={14} fill={INK} /><path d={`M${e - 34} ${e < 0 ? -168 : -150} L${e + 34} ${e < 0 ? -150 : -168}`} stroke={INK} strokeWidth={13} strokeLinecap="round" /></g>)}
        <path d={dolu ? 'M-34 -52 Q0 -20 34 -52' : 'M-32 -40 Q0 -62 32 -40'} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
        <text x={0} y={100} textAnchor="middle" fontFamily={fontDuz} fontSize={64} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">{dolu ? 'soda' : 'air'}</text>
      </g>
      <text x={0} y={300} textAnchor="middle" fontFamily={fontDuz} fontSize={64} fill={KREM} stroke={INK} strokeWidth={8} paintOrder="stroke">{ad}</text>
    </g>
  );
  return (
    <Sahne ad="" ton="sicak" zaman={T} u={lin(T, C.bol, C.go)} ox={540} oy={900}>
      <Toz t={T} />
      {/* seyirci: el sallayan küçük mutfak ahalisi */}
      {Array.from({ length: 9 }, (_, i) => { const x = 60 + i * 120, y = 1330 - Math.abs(Math.sin(T * 6 + i * 1.1)) * 26, r = ['#FFC46B', '#5BD68A', '#8FD3FF', '#FF8A7A'][i % 4]; return <g key={`s${i}`} transform={`translate(${x} ${y})`}><path d={`M-30 6 L-50 ${-34 - 12 * Math.sin(T * 12 + i)} M30 6 L50 ${-34 + 12 * Math.sin(T * 12 + i)}`} stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d={`M-30 6 L-50 ${-34 - 12 * Math.sin(T * 12 + i)} M30 6 L50 ${-34 + 12 * Math.sin(T * 12 + i)}`} stroke={r} strokeWidth={7} strokeLinecap="round" /><path d="M-36 62 V-8 Q-36 -44 0 -44 Q36 -44 36 -8 V62 Z" fill={r} stroke={INK} strokeWidth={5} /><path d="M-24 -10 q2 -20 16 -24" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} /><circle cx={-11} cy={-8} r={5} fill={INK} /><circle cx={11} cy={-8} r={5} fill={INK} /><path d="M-9 8 q9 13 18 0 Z" fill="#7E1F2A" stroke={INK} strokeWidth={3} /></g>; })}
      {iki(285, '#D8342C', 'FULL', true)}
      {iki(795, '#3BA7B5', 'EMPTY', false)}
      <g transform={`translate(540 880) scale(${ob(lin(T, sb, sb + 0.2))})`}>
        <circle r={96} fill={SARI} stroke={INK} strokeWidth={8} />
        <text y={34} textAnchor="middle" fontFamily={fontDuz} fontSize={sayi === 'GO!' ? 60 : 100} fill={INK}>{sayi}</text>
      </g>
    </Sahne>
  );
};

/* ---------- röntgen: dönme mi, ilerleme mi ---------- */
const Cubuk: React.FC<{ x: number; y: number; ad: string; v: number; renk: string }> = ({ x, y, ad, v, renk }) => (
  <g transform={`translate(${x} ${y})`}>
    <text x={0} y={-14} fontFamily={fontDuz} fontSize={36} fill={KREM}>{ad}</text>
    <rect x={0} y={0} width={560} height={48} rx={14} fill="#1A1430" stroke={KREM} strokeWidth={4} />
    <rect x={4} y={4} width={552 * v} height={40} rx={11} fill={renk} /><rect x={12} y={9} width={Math.max(0, 552 * v - 18)} height={9} rx={4.5} fill="#fff" opacity={0.45} />{[1, 2, 3].map((i) => <path key={i} d={`M${i * 140} 6 v36`} stroke={KREM} strokeWidth={3} opacity={0.4} />)}
    <text x={572} y={38} fontFamily={fontDuz} fontSize={34} fill={KREM}>{Math.round(v * 100)}%</text>
  </g>
);
const Rontgen: React.FC<{ T: number }> = ({ T }) => {
  const dolu = T >= C.dolu;
  const t0 = dolu ? C.dolu : C.rontgen;
  const u = T - t0;
  const giris = ob(lin(T, t0, t0 + 0.35));
  const cx = 500, cy = 750, R = 250;
  const donus = u * 210;
  const ilerle = dolu ? 0.9 : 0.5;
  const doluluk = io(lin(T, t0 + 0.5, t0 + 1.6));
  const renk = dolu ? '#E8413A' : '#3BB9C8';
  const kay = (T * 420) % 160;
  return (
    <Sahne ad="" ton={dolu ? 'sicak' : 'mor'} zaman={T} u={lin(T, t0, t0 + 4)} ox={540} oy={800}>
      <defs>
        <radialGradient id="o7-soda" cx="0.4" cy="0.3" r="0.85"><stop offset="0" stopColor="#D8663A" /><stop offset="0.7" stopColor="#8A2C1C" /><stop offset="1" stopColor="#5A1A16" /></radialGradient>
      </defs>
      <Toz t={T} />
      {/* altından akan eğik rampa */}
      <g transform={`rotate(12 ${cx} ${cy + R + 20})`}>
        <rect x={-200} y={cy + R + 20} width={1500} height={62} fill="#C67A42" stroke={INK} strokeWidth={7} />
        {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${-220 + i * 160 - kay + 160} ${cy + R + 26} l-34 50`} stroke="#8A4A26" strokeWidth={9} strokeLinecap="round" />)}
        <path d={`M-200 ${cy + R + 27} H1300`} stroke="#FFD29A" strokeWidth={6} opacity={0.7} />{Array.from({ length: 8 }, (_, i) => { const x = -200 + ((i * 210 - T * 420) % 1680 + 1680) % 1680; return <circle key={`v${i}`} cx={x} cy={cy + R + 60} r={8} fill="#D5DAE4" stroke={INK} strokeWidth={3} />; })}
        {Array.from({ length: 5 }, (_, i) => { const x = cx - 300 - ((T * 620 + i * 120) % 420); return <path key={`h${i}`} d={`M${x} ${cy - 150 + i * 84} h-130`} stroke="#fff" strokeWidth={11} strokeLinecap="round" opacity={0.45} />; })}
      </g>
      <g transform={`translate(${cx} ${cy + Math.sin(T * 21) * 4}) scale(${giris})`}>
        <circle r={R + 34} fill={renk} opacity={0.2} />
        <circle r={R - 10} fill={dolu ? 'url(#o7-soda)' : '#171233'} />
        {/* içeride: sodada akış çizgileri, boş kutuda savrulan birkaç damla */}
        {dolu ? [205, 214, 222].map((q, i) => <circle key={q} r={q} fill="none" stroke="#FFC08A" strokeWidth={4} strokeDasharray={`${30 + i * 16} ${46 + i * 10}`} strokeDashoffset={-T * (260 - i * 60)} opacity={0.6} />) : Array.from({ length: 9 }, (_, i) => { const a = i * 0.7 + T * 3.6; return <ellipse key={i} cx={Math.cos(a) * 206} cy={Math.sin(a) * 206} rx={11} ry={7} fill="#8FD3FF" stroke={INK} strokeWidth={3} transform={`rotate(${(a * 180) / Math.PI + 90} ${Math.cos(a) * 206} ${Math.sin(a) * 206})`} />; })}
        <path d="M-176 -92 A198 198 0 0 1 -60 -188" stroke="#fff" strokeWidth={13} fill="none" strokeLinecap="round" opacity={0.3} />
        {dolu ? (
          <g transform={`rotate(${Math.sin(T * 2.2) * 5})`}>
            {/* içecek dik kalır: uykulu yüz */}
            <path d={`M-196 -92 Q-100 ${-112 + Math.sin(T * 5) * 12} 0 -92 T196 -92`} stroke="#FFD0A0" strokeWidth={9} fill="none" opacity={0.8} />
            {Array.from({ length: 16 }, (_, i) => { const ph = (T * 0.5 + r1(i + 800)) % 1; return <circle key={i} cx={(r1(i + 801) - 0.5) * 300} cy={170 - ph * 250} r={7 + r1(i + 802) * 10} fill="#FFE0C0" opacity={0.7 * Math.sin(ph * Math.PI)} />; })}
            <path d="M-92 -10 q30 26 60 0 M32 -10 q30 26 60 0" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" />
            <ellipse cx={0} cy={62} rx={20} ry={14 + 9 * Math.sin(T * 3)} fill="#fff" />
            {[0, 1, 2].map((i) => { const ph = (T * 0.5 + i / 3) % 1; return <text key={i} x={80 + ph * 70} y={-30 - ph * 120} fontFamily={fontDuz} fontSize={40 + ph * 34} fill="#fff" opacity={Math.sin(ph * Math.PI)}>z</text>; })}
          </g>
        ) : (
          <g transform={`rotate(${donus})`}>
            {/* boş kutu bütünüyle döner: başı dönen yüz */}
            {[-72, 72].map((e) => <path key={e} d={`M${e} -30 m0 0 q18 -8 18 12 q-4 24 -30 18 q-26 -14 -14 -42 q22 -30 54 -12 q26 26 12 58`} stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" />)}
            <path d="M-56 82 q18 -28 36 0 t36 0 t36 0" stroke="#fff" strokeWidth={13} fill="none" strokeLinecap="round" />
          </g>
        )}
        {/* dönen duvar */}
        <g transform={`rotate(${donus})`}>
          <circle r={R} fill="none" stroke={INK} strokeWidth={54} /><circle r={R} fill="none" stroke={renk} strokeWidth={42} /><circle r={R + 15} fill="none" stroke="#fff" strokeWidth={5} opacity={0.45} /><circle r={R - 16} fill="none" stroke="#000" strokeWidth={9} opacity={0.28} />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${R - 16} 0 h32`} stroke="#fff" strokeWidth={i % 3 ? 7 : 16} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
        </g>
        {[0, 1].map((i) => (
          <g key={i} transform={`rotate(${i * 180 - 30 + Math.sin(T * 5) * 12})`}>
            <path d={`M${-(R + 62) * 0.5} ${-(R + 62) * 0.866} A${R + 62} ${R + 62} 0 0 1 ${(R + 62) * 0.5} ${-(R + 62) * 0.866}`} fill="none" stroke={KREM} strokeWidth={15} strokeLinecap="round" />
            <path d={`M${(R + 62) * 0.5 - 42} ${-(R + 62) * 0.866 - 32} l46 32 -52 24`} fill="none" stroke={KREM} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </g>
      <rect x={40} y={1122} width={720} height={270} rx={30} fill="#120C22" opacity={0.8} />
      <Cubuk x={70} y={1186} ad="SPIN" v={(1 - ilerle) * doluluk} renk="#FF8A3A" />
      <Cubuk x={70} y={1310} ad="FORWARD" v={ilerle * doluluk} renk="#5BD68A" />
      <Sunucu7 T={u + (dolu ? 1 : 0)} hedef={dolu ? [790, 1300] : [790, 1190]} goz={dolu && u > 1.4 ? 'mutlu' : 'acik'} vur={dolu ? [2.2, 3.4] : [1.7, 2.8]} />
    </Sahne>
  );
};

const BASLIK: [number, number, string, number][] = [
  [0.85, C.bol, 'WHICH WINS?', 200],
  [C.bol, C.go, 'PICK ONE', 200],
  [4.9, C.rontgen, 'FULL WINS', 200],
  [C.rontgen + 0.1, C.dolu, 'SPINNING\nCOSTS ENERGY', 140],
  [C.dolu + 0.1, C.mit, "THE SODA\nDOESN'T SPIN", 140],
  [C.mit + 0.1, C.son, "IT'S NOT\nTHE WEIGHT", 200],
];
const EFEKT: [string, number, number][] = [
  ['y7/kutu-yuvarlan', -0.1, 0.4],
  ['y7/geri-sar', C.geri, 0.55],
  ['y7/davul', 0.8, 0.35],
  ['whoosh', C.bol - 0.08, 0.12],
  ['y7/bip', 2.5, 0.4], ['y7/bip', 2.95, 0.4], ['y7/bip', 3.4, 0.4], ['y7/bip-go', 3.85, 0.45],
  ['y7/kutu-yuvarlan', R1, 0.55],
  ['y7/kutu-carp', 5.35, 0.4], ['y7/tezahurat', 5.45, 0.35], ['ding', 5.45, 0.2], ['y7/vii', 5.75, 0.4], ['y7/boing', 6.45, 0.4],
  ['whoosh', C.rontgen - 0.08, 0.12], ['y7/vin', C.rontgen + 0.3, 0.35],
  ['whoosh', C.dolu - 0.08, 0.12], ['y7/vin', C.dolu + 0.3, 0.3],
  ['whoosh', C.mit - 0.08, 0.12], ['y7/terazi', C.mit + 0.3, 0.45],
  ['y7/kutu-yuvarlan', R2, 0.5], ['ding', 17.35, 0.2],
  ['y7/davul', C.son + 0.2, 0.3],
];

export const Y7O7: React.FC = () => {
  const f = useCurrentFrame();
  const T = f / FPS - OFF;
  let sahne: React.ReactNode;
  let geri = 0;
  if (T < C.geri) sahne = <Mutfak T={Math.max(0, T)} P={5.2 + Math.max(0, T) * 0.35} yavas />;
  else if (T < C.mutfak) {
    geri = lin(T, C.geri, C.mutfak);
    sahne = <Mutfak T={T} P={5.36 - (5.36 - 1.0) * io(geri)} />;
  } else if (T < C.bol) sahne = <Mutfak T={T} />;
  else if (T < C.go) sahne = <Bolunmus T={T} />;
  else if (T < C.rontgen) sahne = <Mutfak T={T} />;
  else if (T < C.mit) sahne = <Rontgen T={T} />;
  else sahne = <Mutfak T={T} />;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      {sahne}
      <AcilisVurgu f={f} cx={790} cy={1080} r={560} />
      {geri > 0 && geri < 1 && <GeriSarKatman f={f} />}
      <Katmanlar T={T} f={f} words={words} ses="shorts/y7/o7/ses.mp3" sesSure={SES} baslik={BASLIK} efekt={EFEKT}
        yer={[[C.mutfak, C.bol, 400, 40], [C.go, C.rontgen, 400, 40], [C.rontgen, C.mit, 40, 290], [C.mit, 22, 400, 40]]} kesimler={[C.mutfak, C.bol, C.go, C.rontgen, C.dolu, C.mit, C.son]} />
    </AbsoluteFill>
  );
};
