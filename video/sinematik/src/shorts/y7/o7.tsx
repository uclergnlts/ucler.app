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
import { Cizgi, FPS, OFF } from '../ortak';
import { ik, lin, Poz, yumusat } from '../sessiz/kit';
import { KREM, r1, SARI } from '../y7sb/parcalar';
import { GeriSarKatman, io, Katmanlar, kolKaris, ob, Sahne, tepe, Toz, Zemin } from './ortak7';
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
const RK = 68; // kutu yarıçapı

const yol = (s: number, r: number): [number, number] => {
  if (s < RAMPA) {
    const px = TOP[0] + (ALT[0] - TOP[0]) * U0 + D[0] * s;
    const py = TOP[1] + (ALT[1] - TOP[1]) * U0 + D[1] * s;
    return [px + N[0] * r, py + N[1] * r];
  }
  return [ALT[0] + (s - RAMPA), MASA_Y - r];
};
/** Yarışta alınan yol (px). a: rampa ivmesi (px/s²). */
const mesafe = (t: number, a: number) => {
  if (t <= 0) return 0;
  const tr = Math.sqrt((2 * RAMPA) / a);
  if (t < tr) return 0.5 * a * t * t;
  const v = a * tr;
  const ek = v * (t - tr);
  const kalan = MASA + 15;
  return RAMPA + (ek < kalan ? ek : kalan); // bitişten biraz sonra durur
};
const A_DOLU = 1096;
const A_BOS = A_DOLU * 0.6;

type Kutu = { x: number; y: number; aci: number; tur: 'dolu' | 'bos' | 'agir' | 'hafif'; s: number; etiket: string };

const SERITLER = { on: 20, arka: -54 };

/** Mutfakta kutuların durumu (P = sahne zamanı). */
const kutular = (P: number): Kutu[] => {
  const tutulu = (tA: 'dolu' | 'hafif', tB: 'bos' | 'agir', eA: string, eB: string): Kutu[] => {
    const [x, y] = yol(0, RK);
    const sall = Math.sin(P * 3) * 2;
    return [
      { x, y: y + SERITLER.arka + sall, aci: 0, tur: tB, s: 0.92, etiket: eB },
      { x, y: y + SERITLER.on + sall, aci: 0, tur: tA, s: 1, etiket: eA },
    ];
  };
  const yaris = (t: number, aOn: number, aArka: number, tA: 'dolu' | 'hafif', tB: 'bos' | 'agir', eA: string, eB: string): Kutu[] => {
    const sOn = mesafe(t, aOn);
    const sArka = mesafe(t, aArka);
    const [xo, yo] = yol(sOn, RK);
    const [xa, ya] = yol(sArka, RK);
    return [
      { x: xa, y: ya + SERITLER.arka, aci: (sArka / RK) * 57.3, tur: tB, s: 0.92, etiket: eB },
      { x: xo, y: yo + SERITLER.on, aci: (sOn / RK) * 57.3, tur: tA, s: 1, etiket: eA },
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
        <circle r={RK} fill={renk} stroke={INK} strokeWidth={5} />
        <circle r={RK * 0.78} fill="#E7E9EF" stroke={INK} strokeWidth={3} />
        <circle r={RK * 0.6} fill="#C9CDD8" />
        <ellipse cx={0} cy={-RK * 0.38} rx={RK * 0.16} ry={RK * 0.1} fill="#7E8394" stroke={INK} strokeWidth={2} />
        <path d={`M0 ${RK * 0.05} L0 ${RK * 0.55}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <circle cx={RK * 0.88} cy={0} r={4} fill="#fff" />
      </g>
      <g opacity={etiketO} transform={`translate(${k.s < 1 || k.x > 700 ? 0 : RK + 74} ${k.s < 1 ? -RK - 34 : k.x > 700 ? RK + 40 : 0})`}>
        <rect x={-62} y={-24} width={124} height={44} rx={12} fill={renk} stroke={INK} strokeWidth={4} />
        <text x={0} y={9} textAnchor="middle" fontFamily={fontDuz} fontSize={28} fill="#fff">{k.etiket}</text>
      </g>
    </g>
  );
};

/* ---------- mutfak Çizgi ---------- */
const CZ = { x: 200, y: 1878, s: 1.6 };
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
      kolSag: kolKaris(kolS, [150, 150], sevin), kolSol: kolKaris([14, 12], [150, 150], sevin), y: CZ.y - Math.max(0, Math.sin((P - 5.7) * 9)) * 14 * sevin, egim: -3 * birak };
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
      <Toz t={T} x0={120} x1={960} y0={500} y1={1150} />
      {/* bitiş çizgisi (dama) */}
      <g>
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={BITIS - 9 + (i % 2) * 9} y={MASA_Y - 110 + i * 18} width={9} height={18} fill={i % 2 ? '#fff' : INK} />)}
        <path d={`M${BITIS} ${MASA_Y - 110} V${MASA_Y + 8}`} stroke={INK} strokeWidth={3} />
        <path d={`M${BITIS} ${MASA_Y - 110} l-70 18 70 18 Z`} fill={SARI} stroke={INK} strokeWidth={3} transform={`rotate(${Math.sin(T * 6) * 4} ${BITIS} ${MASA_Y - 110})`} />
      </g>
      {/* hız izleri */}
      {ks.map((k, i) => {
        const v = t > R1 && t < C.mit ? 1 : t > R2 && t < C.son ? 1 : 0;
        return v ? <path key={`h${i}`} d={`M${k.x - 70} ${k.y - 24} h${-70} M${k.x - 76} ${k.y + 8} h${-90}`} stroke="#fff" strokeWidth={5} opacity={0.5 * Math.min(1, Math.abs(Math.sin(k.aci / 57.3 * 0.3)) + 0.3)} strokeLinecap="round" /> : null;
      })}
      {ks.map((k, i) => <KutuUc key={i} k={k} />)}
      {bitisFlas > 0 && <rect x={0} y={0} width={1080} height={1920} fill="#fff" opacity={bitisFlas * 0.35} />}
      {kazanan && (
        <g transform={`translate(${BITIS - 70} ${MASA_Y - 250}) scale(${ob(lin(t, 5.4, 5.7))})`}>
          <path d="M0 -60 l18 38 42 6 -30 30 8 42 -38 -20 -38 20 8 -42 -30 -30 42 -6 Z" fill={SARI} stroke={INK} strokeWidth={5} />
        </g>
      )}
      {berabere && (
        <g transform={`translate(${BITIS - 110} ${MASA_Y - 260}) scale(${ob(lin(t, 17.3, 17.6))})`}>
          <rect x={-80} y={-36} width={160} height={66} rx={16} fill={KREM} stroke={INK} strokeWidth={5} />
          <text x={0} y={12} textAnchor="middle" fontFamily={fontDuz} fontSize={40} fill={INK}>TIE</text>
        </g>
      )}
      {/* terazi kartı */}
      {t >= C.mit && t < R2 && (
        <g transform={`translate(700 600) scale(${ob(lin(t, C.mit, C.mit + 0.3))})`}>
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
      <rect x={-230} y={-330} width={460} height={660} rx={30} fill={renk} opacity={0.22} />
      <g transform={`rotate(${Math.sin(T * 2 + x) * 6})`}>
        <rect x={-120} y={-220} width={240} height={420} rx={40} fill={renk} stroke={INK} strokeWidth={7} />
        <rect x={-120} y={-80} width={240} height={110} fill="#fff" opacity={0.2} />
        <ellipse cx={0} cy={-220} rx={120} ry={30} fill="#E7E9EF" stroke={INK} strokeWidth={6} />
        {dolu && Array.from({ length: 7 }, (_, i) => {
          const ph = (T * 0.8 + r1(i + 700)) % 1;
          return <circle key={i} cx={(r1(i + 701) - 0.5) * 180} cy={170 - ph * 360} r={6 + r1(i + 702) * 6} fill="#fff" opacity={0.6 * (1 - ph)} />;
        })}
        {!dolu && <text x={0} y={30} textAnchor="middle" fontFamily={fontDuz} fontSize={50} fill="#fff" opacity={0.8}>air</text>}
        {dolu && <text x={0} y={30} textAnchor="middle" fontFamily={fontDuz} fontSize={50} fill="#fff" opacity={0.9}>355 ml</text>}
      </g>
      <text x={0} y={300} textAnchor="middle" fontFamily={fontDuz} fontSize={64} fill={KREM} stroke={INK} strokeWidth={8} paintOrder="stroke">{ad}</text>
    </g>
  );
  return (
    <Sahne ad="" u={lin(T, C.bol, C.go)} ox={540} oy={900}>
      <Toz t={T} />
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
    <rect x={4} y={4} width={552 * v} height={40} rx={11} fill={renk} />
    <text x={572} y={38} fontFamily={fontDuz} fontSize={34} fill={KREM}>{Math.round(v * 100)}%</text>
  </g>
);
const Sunucu: React.FC<{ T: number; gosterY: number }> = ({ T, gosterY }) => {
  const SN = { x: 930, y: 1888, s: 0.9 };
  const goster = io(lin(T % 100, 0, 0.3));
  return (
    <Cizgi x={SN.x} y={SN.y} s={SN.s} goz="acik" agiz={Math.floor(T * 6) % 3 ? 'o' : 'acik'} kas="kalkik" bakis={[-1, -0.4]} golge nefes
      kolSol={kolKaris([14, 12], ik(SN.x, SN.y, SN.s, 760, gosterY, -1), goster)} kolSag={[14, 12]} />
  );
};
const Rontgen: React.FC<{ T: number }> = ({ T }) => {
  const dolu = T >= C.dolu;
  const t0 = dolu ? C.dolu : C.rontgen;
  const u = T - t0;
  const giris = ob(lin(T, t0, t0 + 0.35));
  const cx = 540, cy = 760, R = 250;
  const donus = u * 200; // derece
  const ilerle = dolu ? 0.9 : 0.5;
  const doluluk = io(lin(T, t0 + 0.6, t0 + 1.8));
  const renk = dolu ? '#D8342C' : '#3BA7B5';
  return (
    <Sahne ad="" u={lin(T, t0, t0 + 4)} ox={540} oy={800}>
      <defs>
        <pattern id="o7-izgara" width={60} height={60} patternUnits="userSpaceOnUse">
          <path d="M60 0 H0 V60" fill="none" stroke="#3A3A7A" strokeWidth={2} />
        </pattern>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#o7-izgara)" opacity={0.6} />
      <g transform={`translate(${cx} ${cy}) scale(${giris})`}>
        <circle r={R + 30} fill={renk} opacity={0.18} />
        {/* içerik */}
        {dolu ? (
          <g>
            <circle r={R - 18} fill="#7A2418" />
            {Array.from({ length: 16 }, (_, i) => {
              const a = r1(i + 800) * Math.PI * 2;
              const d = r1(i + 801) * (R - 50);
              return <circle key={i} cx={Math.cos(a) * d + Math.sin(T * 3 + i) * 6} cy={Math.sin(a) * d + Math.cos(T * 2.6 + i) * 5} r={8 + r1(i + 802) * 8} fill="#fff" opacity={0.55} />;
            })}
            <text y={14} textAnchor="middle" fontFamily={fontDuz} fontSize={44} fill="#fff" opacity={lin(T, t0 + 1.2, t0 + 1.6)}>SODA: NO SPIN</text>
          </g>
        ) : (
          <g>
            <circle r={R - 18} fill="#14112A" />
            <text y={14} textAnchor="middle" fontFamily={fontDuz} fontSize={44} fill="#8E88B8">air</text>
          </g>
        )}
        {/* dönen duvar */}
        <g transform={`rotate(${donus})`}>
          <circle r={R} fill="none" stroke={renk} strokeWidth={36} />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${R - 18} 0 h36`} stroke="#fff" strokeWidth={6} transform={`rotate(${i * 30})`} />)}
        </g>
        {/* dönme okları */}
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`rotate(${-u * 120 + i * 120})`}>
            <path d={`M${R + 50} -40 A${R + 50} ${R + 50} 0 0 0 ${(R + 50) * Math.cos(-0.55)} ${(R + 50) * Math.sin(-0.55) - 40}`} fill="none" stroke={KREM} strokeWidth={10} strokeLinecap="round" />
          </g>
        ))}
      </g>
      {/* küçük ilerleme göstergesi */}
      <g transform={`translate(${100 + ((u * (dolu ? 330 : 200)) % 880)} 1110)`}>
        <circle r={26} fill={renk} stroke={INK} strokeWidth={4} />
        <path d="M-60 -6 h-40 M-60 8 h-60" stroke="#fff" strokeWidth={5} opacity={0.5} strokeLinecap="round" />
      </g>
      <path d="M60 1140 H1020" stroke={KREM} strokeWidth={4} opacity={0.5} />
      <Cubuk x={80} y={1220} ad="SPIN" v={(1 - ilerle) * doluluk} renk="#E8803A" />
      <Cubuk x={80} y={1330} ad="FORWARD" v={ilerle * doluluk} renk="#5BD68A" />
      <Sunucu T={u} gosterY={1260} />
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
  ['y7/kutu-carp', 5.35, 0.4], ['y7/tezahurat', 5.45, 0.35], ['ding', 5.45, 0.2],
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
      {geri > 0 && geri < 1 && <GeriSarKatman f={f} />}
      <Katmanlar T={T} f={f} words={words} ses="shorts/y7/o7/ses.mp3" sesSure={SES} baslik={BASLIK} efekt={EFEKT}
        kesimler={[C.mutfak, C.bol, C.go, C.rontgen, C.dolu, C.mit, C.son]} />
    </AbsoluteFill>
  );
};
