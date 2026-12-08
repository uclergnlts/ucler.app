/**
 * S-50 (sessiz): kahveyle yürürken dökülmesi. Adımlar kahveyi kendi salınım ritminde iter, salınım büyür.
 * Geri geri yürüyünce adımlar ritmi bozar, dökülmez. Konuşma YOK, tek sahne (koridor) + takip eden tek kamera.
 * Kaynak: Mayer & Krechetnikov (2012, Physical Review E) yürürken kahve dökülmesi; Jiwon Han (2016, Achievements in the Life Sciences)
 * geri yürümek ve kupayı üstten pençe tutuşla tutmak dökülmeyi azaltır.
 * KOMEDİ DENEMESİ (S-50K): makineye dönünce arkadan dev popo, kahve sıçrayan bitki kafeinlenir, geri yürürken masaya popoyla çarpar, yudumdan sonra kafein çarpması.
 * DÖNGÜ: 24.2 sn'den sonrası t-SURE (makineye döner, doldurur, yürümeye başlar = başlangıç).
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { Cizgi, FPS, HEAD, HOOD, HOOD_D, JEANS, pop, SDefs } from '../ortak';
import { Carpi, Onay, rnd } from '../parca';
import { Toz, adim, Dr, ik, io, Kam, karis, kamTransform, lin, Olcer, Poz, Yazilar, yumusat } from '../sessiz/kit';

export const S50K_SURE = 25.6;
export const S50K_FRAMES = Math.round(S50K_SURE * FPS);
const SURE = S50K_SURE;
const W = (2 * Math.PI) / SURE;
const DONGU = 24.2;
const dt = (t: number) => (t >= DONGU ? t - SURE : t);

const ZEMIN = 1430;
const S = 0.95;
const MAK_X = 260; // makine önünde durma
const MASA_X = 1380; // masa önünde durma
const KW = 30;
const KH = 34;

/* ---------------- yürüyüş planı ---------------- */

type Seg = { a: number; b: number; x0: number; x1: number; hz: number; amp: number; yon: 1 | -1 };
const YURU: Seg[] = [
  { a: 0.0, b: 3.6, x0: MAK_X, x1: MASA_X, hz: 1.0, amp: 22, yon: 1 },
  { a: 4.4, b: 6.6, x0: MASA_X, x1: MAK_X, hz: 1.3, amp: 22, yon: -1 },
  { a: 7.8, b: 12.2, x0: MAK_X, x1: MASA_X, hz: 1.0, amp: 22, yon: 1 },
  { a: 12.8, b: 14.8, x0: MASA_X, x1: MAK_X, hz: 1.3, amp: 22, yon: -1 },
  { a: 15.9, b: 20.6, x0: MAK_X, x1: MASA_X, hz: 0.8, amp: 14, yon: -1 },
  { a: 22.2, b: 24.2, x0: MASA_X, x1: MAK_X, hz: 1.3, amp: 22, yon: -1 },
];
/** Dönüşler: [orta an, eski yön, yeni yön]. */
const DON: [number, number, number][] = [[-0.25, -1, 1], [4.3, 1, -1], [7.7, -1, 1], [12.7, 1, -1], [20.85, -1, 1], [22.1, 1, -1]];
const DOLUM: [number, number][] = [[-1.4, -0.45], [6.65, 7.6], [14.85, 15.8]];

const yonS = (t: number) => {
  let y = -1;
  for (const [m, a, b] of DON) {
    if (t < m - 0.12) break;
    const u = lin(t, m - 0.12, m + 0.12);
    y = a + (b - a) * (1 - Math.cos(Math.PI * u)) / 2;
  }
  return y;
};
const govde = (t: number) => {
  for (const s of YURU) {
    if (t >= s.a && t < s.b) {
      const k = (t - s.a) / (s.b - s.a);
      const w = adim(t - s.a, s.hz, s.amp);
      return { x: s.x0 + (s.x1 - s.x0) * k, y: ZEMIN + w.zipla, bacak: w.bacak, seg: s };
    }
  }
  // duruş: en son bittiği yer
  let x = MAK_X;
  for (const s of YURU) if (t >= s.b) x = s.x1;
  if (t < 0) x = MAK_X;
  return { x, y: ZEMIN, bacak: 0, seg: null as Seg | null };
};

/** Kupanın (yerel, sağa bakan) el hedefi. */
const elYerel = (t: number, x: number, seg: Seg | null): [number, number] => {
  for (const [a, b] of DOLUM) {
    if (t > a - 0.3 && t < b + 0.3) {
      const u = io(lin(t, a - 0.3, a)) * (1 - io(lin(t, b, b + 0.3)));
      return [x + 100 + 13 * u, 1045 + 80 * u];
    }
  }
  // yudum (21.0-22.0)
  const ic = io(lin(t, 20.95, 21.25)) * (1 - io(lin(t, 21.85, 22.1)));
  if (ic > 0) return [x + 100 - 40 * ic, 1045 - 85 * ic];
  const bob = seg ? Math.abs(Math.sin((t - seg.a) * seg.hz * Math.PI * 2)) * 6 : 0;
  return [x + 100, 1045 + bob];
};

const carpma = (t: number) => 60 * io(lin(t, 20.3, 20.6)) * (1 - io(lin(t, 20.62, 21.0)));
const poz = (t0: number): Poz => {
  const t = dt(t0);
  const g0 = govde(t);
  const g = { ...g0, x: g0.x + carpma(t) };
  const [lx, ly] = elYerel(t, g.x, g.seg);
  const kolSag = ik(g.x, g.y, S, lx, ly, 1);
  const base: Poz = { x: g.x, y: g.y, s: S, bacak: g.bacak, kolSag, kolSol: g.seg ? [20 - g.bacak * 1.2, 20] : [12, 10], golge: true, bakis: [0.8, 0.6] };
  if (t < 0) return { ...base, goz: 'acik', agiz: 'gulus', bakis: [1, 0.7] };
  if (t < 1.6) return { ...base, goz: 'mutlu', agiz: 'gulus', bakis: [1, 0.2] };
  if (t < 3.6) return { ...base, goz: 'sok', agiz: 'o', kas: 'kalkik', bakis: [0.6, 0.9] };
  if (t < 4.3) return { ...base, goz: 'yari', agiz: 'eksi', kas: 'uzgun', bakis: [0.4, 1], bas: 6 };
  if (t < 6.6) return { ...base, goz: 'acik', agiz: 'duz', kas: 'catik' };
  if (t < 7.8) return { ...base, goz: 'acik', agiz: 'duz', kas: 'kalkik', bakis: [1, 0.7] };
  if (t < 10.4) return { ...base, goz: 'sikis', agiz: 'duz', kas: 'catik', bakis: [0.6, 0.9] };
  if (t < 12.2) return { ...base, goz: 'sok', agiz: 'acik', kas: 'kalkik', bakis: [0.6, 0.9] };
  if (t < 12.7) return { ...base, goz: 'kapali', agiz: 'eksi', kas: 'uzgun', bas: Math.sin((t - 12.2) * 14) * 5 };
  if (t < 14.85) return { ...base, goz: 'acik', agiz: 'duz', kas: 'kalkik' };
  if (t < 15.9) return { ...base, goz: 'goz-kirp', agiz: 'sirit', bakis: [1, 0.7] };
  if (t < 20.5) return { ...base, goz: 'acik', agiz: 'o', kas: 'kalkik', bakis: [0.9, 0.6], egim: -4 };
  if (t < 20.85) return { ...base, goz: 'sok', agiz: 'o', kas: 'kalkik', bakis: [-0.8, 0.2], egim: 3 };
  if (t < 21.0) return { ...base, goz: 'mutlu', agiz: 'kocaman', kas: 'kalkik', bakis: [0.6, 0.9] };
  if (t < 21.95) return { ...base, goz: 'kapali', agiz: 'o', bas: -10 };
  if (t < 22.55) return { ...base, goz: 'sok', agiz: 'kocaman', kas: 'kalkik', kapusonBasta: true, bakis: [0, -0.4] };
  return { ...base, goz: 'mutlu', agiz: 'gulus', bakis: [1, 0.3] };
};
const pozY = yumusat(poz, SURE);

/** Yöne göre aynalanmış el konumu (dünya). */
const elDunya = (t: number, p: Poz): [number, number] => {
  const k = p.kolSag ?? [12, 10];
  const r = (d: number) => (d * Math.PI) / 180;
  const shY = -460;
  const ex = 58 + Math.sin(r(k[0])) * 112;
  const ey = shY + 14 + Math.cos(r(k[0])) * 112;
  const hx = ex + Math.sin(r(k[0] + k[1])) * 104;
  const hy = ey + Math.cos(r(k[0] + k[1])) * 104;
  return [p.x + yonS(dt(t)) * hx * S, p.y + hy * S];
};

/* ---------------- kahve ---------------- */

const sallanim = (t: number): number => {
  // genlik (derece)
  for (const s of YURU) {
    if (t >= s.a && t < s.b) {
      if (s.a === 0.0) return 8 + 28 * lin(t, 0, 3.0);
      if (s.a === 7.8) return 8 + 28 * lin(t, 8.0, 11.0);
      if (s.a === 15.9) return 4 + 1.5 * lin(t, 15.9, 20.6);
      return 7;
    }
  }
  let son = 0;
  let A = 0;
  for (const s of YURU) if (t >= s.b) [son, A] = [s.b, sallanim(s.b - 0.001)];
  return A * Math.exp(-(t - son) * 3.2);
};
const aci = (t: number) => {
  let st = 0;
  for (const s of YURU) if (t >= s.a) st = s.a;
  const f = st === 15.9 ? 1.6 : 2.0;
  return sallanim(t) * Math.sin(2 * Math.PI * f * (t - st));
};
const seviye = (t: number) => {
  if (t < -0.45) return 0.3 + 0.56 * lin(t, -1.2, -0.5);
  if (t < 6.65) return 0.86 - 0.42 * lin(t, 1.6, 3.6);
  if (t < 7.6) return 0.44 + 0.42 * lin(t, 6.8, 7.5);
  if (t < 14.85) return 0.86 - 0.36 * lin(t, 10.4, 12.2);
  if (t < 15.8) return 0.5 + 0.36 * lin(t, 15.0, 15.7);
  return 0.86 - 0.22 * lin(t, 21.1, 21.9);
};
/** Taşma damlaları: tepe anları. */
const DAMLALAR: { e: number; yan: number }[] = [];
for (const [a, b, s0, s1] of [[1.6, 3.6, 0, 1], [10.4, 12.2, 7.8, 1]] as const) {
  for (let k = 0; k < 40; k++) {
    const e = s0 + (k + 0.5) / 4;
    if (e >= a && e < b) DAMLALAR.push({ e, yan: k % 2 ? -1 : 1 });
    void s1;
  }
}

/** Kupa: merkez (0,0); yan kesit + sıvı. aciD: yüzey eğimi (derece), sev: doluluk, yon: kulp tarafı. */
const Kupa: React.FC<{ x: number; y: number; r: number; aciD: number; sev: number; yon: number; ok: number; t: number; hayal?: number[]; itme?: number; leke?: number }> = ({ x, y, r, aciD, sev, yon, ok, t, hayal = [], itme = 0, leke = 0 }) => {
  const w = KW / 2;
  const h = KH / 2;
  const tan = Math.tan((Math.max(-40, Math.min(40, aciD)) * Math.PI) / 180);
  const yL = h - sev * KH + tan * w; // sol kenar yüzey (y aşağı +)
  const yR = h - sev * KH - tan * w;
  const id = `kupa-${Math.round(x)}`;
  const orta = h - sev * KH;
  const yuz = (dx: number) => orta - tan * dx + Math.sin(dx * 0.5 + t * 14) * 0.5 * Math.min(1, Math.abs(aciD) / 10 + 0.3);
  const dalga: [number, number][] = Array.from({ length: 11 }, (_, i) => {
    const dx = -w + ((i + 1) * KW) / 12;
    return [dx, yuz(dx)];
  });
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <defs>
        <clipPath id={id}>
          <rect x={-w + 2.5} y={-h + 1} width={KW - 5} height={KH - 3.5} rx={4} />
        </clipPath>
      </defs>
      <path d={`M${yon * -w} ${-h + 9} q${yon * -13} 2 ${yon * -12} 10 q${yon * 1} 7 ${yon * 12} 6`} stroke="#E9E4F2" strokeWidth={4.5} fill="none" />
      <path d={`M${yon * -w} ${-h + 9} q${yon * -13} 2 ${yon * -12} 10 q${yon * 1} 7 ${yon * 12} 6`} stroke={INK} strokeWidth={1.4} fill="none" />
      <rect x={-w} y={-h} width={KW} height={KH} rx={5} fill="#F2EEF8" stroke={INK} strokeWidth={2} />
      <g clipPath={`url(#${id})`}>
        <path d={`M${-w} ${yL} ${dalga.map(([dx, dy]) => `L${dx} ${dy}`).join(' ')} L${w} ${yR} L${w} ${h + 2} L${-w} ${h + 2} Z`} fill="#5A2E14" />
        <path d={`M${-w} ${h + 2} L${-w} ${yL} ${dalga.map(([dx, dy]) => `L${dx} ${dy}`).join(' ')} L${w} ${yR} L${w} ${h + 2}`} fill="url(#kahve-ic)" opacity={0.5} />
        <path d={`M${-w} ${yL} ${dalga.map(([dx, dy]) => `L${dx} ${dy}`).join(' ')} L${w} ${yR}`} stroke="#C9874B" strokeWidth={1.6} fill="none" />
        {/* köpük */}
        {Array.from({ length: 7 }, (_, i) => {
          const fx = -w + 3 + i * ((KW - 6) / 6);
          return <circle key={`k${i}`} cx={fx} cy={yuz(fx) + 0.8} r={0.9 + (i % 3) * 0.3} fill="#D9A06A" opacity={0.8} />;
        })}
        {/* hayalet yüzeyler: önceki salınımlar (yakın planda) */}
        {ok > 0.01 &&
          hayal.map((a, i) => {
            const tn = Math.tan((Math.max(-40, Math.min(40, a)) * Math.PI) / 180);
            return <path key={`h${i}`} d={`M${-w} ${h - sev * KH + tn * w} L${w} ${h - sev * KH - tn * w}`} stroke="#FFD54A" strokeWidth={0.6} strokeDasharray="1 1" opacity={ok * (0.5 - i * 0.12)} />;
          })}
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={-6 + i * 6} cy={(yL + yR) / 2 + 5 + i * 3} r={0.8} fill="#C9874B" opacity={0.5} />
        ))}
      </g>
      <rect x={-w} y={-h} width={KW} height={KH} rx={5} fill="none" stroke={INK} strokeWidth={2} />
      <rect x={-w + 3} y={-h + 4} width={2.5} height={KH - 10} rx={1.2} fill="#fff" opacity={0.6} />
      {/* taşan kahvenin kupa dışında bıraktığı iz */}
      {leke > 0.01 &&
        [-w + 5, 2, w - 4].map((lx, i) => {
          const L = Math.min(1, leke * (1.4 - i * 0.2)) * (KH - 6 - i * 6);
          return <path key={`lk${i}`} d={`M${lx} ${-h} v${L} q-1 2.2 0 3 q1 -0.8 0 -3`} stroke="#7A4220" strokeWidth={1.8 - i * 0.3} fill="#7A4220" strokeLinecap="round" opacity={0.85} />;
        })}
      {ok > 0.01 && (
        <g opacity={ok}>
          <path d={`M${-w - 6} ${-h - 7} H${w + 6}`} stroke="#FFF4DC" strokeWidth={0.9} strokeDasharray="1.5 1.5" />
          <path d={`M0 ${(yL + yR) / 2} m${-12} ${tan * 12} l24 ${-tan * 24}`} stroke="#FFD54A" strokeWidth={1.1} />
          <path d={`M${aciD > 0 ? -w - 2 : w + 2} ${aciD > 0 ? yL - 5 : yR - 5} v-5 m-2 2 l2 -2 l2 2`} stroke="#FFD54A" strokeWidth={1} fill="none" opacity={Math.min(1, Math.abs(aciD) / 20)} />
        </g>
      )}
      {/* buhar */}
      {[0, 1, 2].map((i) => {
        const u = (t * 0.7 + i / 3) % 1;
        return <path key={`b${i}`} d={`M${-5 + i * 5} ${-h - 3 - u * 22} q2.5 -3 0 -6 q-2.5 -3 0 -6`} stroke="#F1E9D8" strokeWidth={0.9} fill="none" strokeLinecap="round" opacity={Math.sin(u * Math.PI) * 0.45} />;
      })}
      {/* adım itmesi (yakın plan) */}
      {ok > 0.01 && itme > 0.02 && (
        <g opacity={ok * itme}>
          <path d={`M0 ${h + 16} v-9`} stroke="#FFD54A" strokeWidth={1.6} strokeLinecap="round" />
          <path d={`M-3 ${h + 10} l3 -4 l3 4`} fill="none" stroke="#FFD54A" strokeWidth={1.3} strokeLinejoin="round" />
          <ellipse cx={0} cy={h + 3} rx={6 + (1 - itme) * 10} ry={1.5 + (1 - itme) * 2} fill="none" stroke="#FFD54A" strokeWidth={0.7} />
        </g>
      )}
    </g>
  );
};

/** Adım vuruşu (0..1): her adımda kupaya gelen itme. */
const itmeV = (t: number) => {
  for (const s of YURU) {
    if (t >= s.a && t < s.b) {
      const f = s.a === 15.9 ? 1.6 : 2.0;
      const faz = ((t - s.a) * f) % 1;
      return Math.exp(-faz * 9);
    }
  }
  return 0;
};

/* ---------------- dekor: koridor ---------------- */

const Koridor: React.FC<{ t: number; kaf: number }> = ({ t, kaf }) => (
  <g>
    <defs>
      <linearGradient id="kr-duvar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2E3A64" />
        <stop offset="1" stopColor="#3A2F5C" />
      </linearGradient>
      <linearGradient id="kr-zemin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8A6A9A" />
        <stop offset="1" stopColor="#4A3A64" />
      </linearGradient>
      <radialGradient id="kr-isik" cx="0.5" cy="0" r="1">
        <stop offset="0" stopColor="#FFE2A8" stopOpacity={0.4} />
        <stop offset="1" stopColor="#FFE2A8" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={-800} y={-200} width={3400} height={ZEMIN + 200} fill="url(#kr-duvar)" />
    {/* pencereler + çerçeveli resimler + kapılar */}
    {[-300, 500, 1300].map((x, i) => (
      <g key={i}>
        <rect x={x} y={640} width={260} height={320} rx={10} fill="#1C2350" stroke="#1A1830" strokeWidth={12} />
        <circle cx={x + 190} cy={710} r={22} fill="#FFF1C9" opacity={i === 1 ? 1 : 0} />
        {Array.from({ length: 6 }, (_, j) => (
          <circle key={j} cx={x + 20 + rnd(i * 9 + j) * 220} cy={660 + rnd(i * 7 + j + 3) * 260} r={1.6} fill="#FFF4DC" opacity={0.4 + 0.3 * Math.sin(W * 4 * t + j + i)} />
        ))}
        <path d={`M${x} 800 h260 M${x + 130} 640 v320`} stroke="#1A1830" strokeWidth={8} />
      </g>
    ))}
    {[150, 950, 1750].map((x, i) => (
      <g key={i}>
        <rect x={x} y={760} width={150} height={110} rx={6} fill={['#E8B04C', '#5FB3A6', '#E86A6A'][i]} stroke="#1A1830" strokeWidth={8} />
        <circle cx={x + 50} cy={810} r={22} fill="#fff" opacity={0.5} />
        <path d={`M${x + 20} 860 l40 -40 l30 30 l20 -20 l30 30`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.6} />
      </g>
    ))}
    {[1050].map((x, i) => (
      <g key={i}>
        <rect x={x} y={1010} width={160} height={ZEMIN - 1010} fill="#4A3D72" stroke="#1A1830" strokeWidth={8} />
        <circle cx={x + 135} cy={1230} r={8} fill="#E8D9A8" />
      </g>
    ))}
    {/* tavan lambaları */}
    {[-200, 400, 1000, 1600].map((x, i) => (
      <g key={i}>
        <rect x={x - 60} y={520} width={120} height={14} rx={6} fill="#FFF1C9" />
        <path d={`M${x - 60} 534 L${x + 60} 534 L${x + 260} ${ZEMIN} L${x - 260} ${ZEMIN} Z`} fill="url(#kr-isik)" opacity={0.55} />
      </g>
    ))}
    {/* süpürgelik + zemin */}
    <rect x={-800} y={ZEMIN - 26} width={3400} height={26} fill="#241C3E" />
    <rect x={-800} y={ZEMIN} width={3400} height={700} fill="url(#kr-zemin)" />
    {Array.from({ length: 34 }, (_, i) => (
      <path key={i} d={`M${-800 + i * 100} ${ZEMIN} l${-40 + i * 3} 700`} stroke="#3A2E54" strokeWidth={3} opacity={0.5} />
    ))}
    {/* bitki */}
    <g transform="translate(990 0)">
      <path d={`M-30 ${ZEMIN} l-8 -90 h76 l-8 90 z`} fill="#C4683E" stroke={INK} strokeWidth={4} />
      {[-50, -25, 0, 25, 50].map((a, i) => (
        <path key={i} d={`M0 ${ZEMIN - 90} q${a * 0.6 * (1 - 0.75 * kaf)} -${80 + 30 * kaf} ${a * 1.4 * (1 - 0.6 * kaf)} -${130 + (i % 2) * 30 + 70 * kaf}`} stroke={kaf > 0.05 ? '#4FB06C' : '#3E8E5A'} strokeWidth={10} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(W * 2 * t + i) * 1.5 + kaf * 5 * Math.sin(t * 95 + i * 2.1)} 0 ${ZEMIN - 90})`} />
      ))}
      {/* kafein titreme çizgileri */}
      {kaf > 0.05 &&
        [-1, 1].map((y) => (
          <g key={y} opacity={kaf * (0.55 + 0.45 * Math.sin(t * 40))}>
            <path d={`M${y * 95} ${ZEMIN - 260} l${y * 18} -10 m${-y * 18} 34 l${y * 22} 0 m${-y * 22} 34 l${y * 18} 10`} stroke="#FFD54A" strokeWidth={6} strokeLinecap="round" />
          </g>
        ))}
    </g>
    <Toz t={t} W={W} x0={-200} x1={2400} y0={700} y1={1400} n={40} />
  </g>
);

const Makine: React.FC<{ t: number; akis: number }> = ({ t, akis }) => (
  <g>
    {/* tezgah */}
    <rect x={-160} y={1168} width={330} height={ZEMIN - 1168} fill="#5B4B8A" stroke="#2E2650" strokeWidth={4} />
    <rect x={-172} y={1150} width={354} height={20} rx={6} fill="#E8DCC8" stroke={INK} strokeWidth={4} />
    {/* makine */}
    <rect x={70} y={980} width={110} height={170} rx={12} fill="#2C2F3E" stroke={INK} strokeWidth={4} />
    <rect x={84} y={995} width={82} height={36} rx={6} fill="#1A1C26" />
    <circle cx={100} cy={1013} r={6} fill={akis > 0 ? '#7CFFA8' : '#FF6A5A'} />
    <rect x={118} y={1006} width={36} height={14} rx={4} fill="#3A3E55" />
    <rect x={100} y={1040} width={50} height={14} rx={4} fill="#444A63" stroke={INK} strokeWidth={2} />
    <rect x={118} y={1054} width={14} height={10} fill="#22242F" />
    <rect x={86} y={1140} width={78} height={10} rx={3} fill="#444A63" stroke={INK} strokeWidth={2} />
    {akis > 0 && <rect x={123} y={1064} width={4} height={1135 - 1064 - 30 * 0} fill="#5A2E14" opacity={akis} />}
    {akis > 0 && [0, 1, 2].map((i) => {
      const u = (t * 1.2 + i / 3) % 1;
      return <path key={i} d={`M${118 + i * 6} ${1000 - u * 40} q4 -8 0 -16`} stroke="#fff" strokeWidth={2.5} fill="none" opacity={0.4 * Math.sin(u * Math.PI) * akis} />;
    })}
  </g>
);

const Masa: React.FC<{ sars: number }> = ({ sars }) => (
  <g transform={`translate(${sars * 10} ${-Math.abs(sars) * 6})`}>
    <rect x={1470} y={1190} width={300} height={20} rx={6} fill="#8A5A3A" stroke={INK} strokeWidth={4} />
    <path d={`M1490 1210 V${ZEMIN} M1750 1210 V${ZEMIN}`} stroke="#5A3A2A" strokeWidth={14} />
    <g transform={`rotate(${sars * 12} 1660 1190)`}>
      <rect x={1540} y={1110} width={130} height={80} rx={6} fill="#C9CED8" stroke={INK} strokeWidth={4} />
      <rect x={1550} y={1120} width={110} height={60} rx={3} fill="#3A55D6" />
    </g>
    <rect x={1520} y={1186} width={170} height={6} rx={2} fill="#A9AFBD" stroke={INK} strokeWidth={2} />
  </g>
);

/* ---------------- komedi: arkadan Çizgi (dev popo) ---------------- */

/** Arkası dönük Çizgi. Yerel: ayak hizası (0,0). el: sol kolun uzandığı DÜNYA noktası. kalca: popo ölçeği, sal: popo salınım açısı. */
const CizgiArka: React.FC<{ x: number; y: number; s: number; sx: number; el: [number, number]; kalca: number; sal: number }> = ({ x, y, s, sx, el, kalca, sal }) => {
  const hipY = -250;
  const shY = hipY - 210;
  const headY = shY - 92;
  // sol omuzdan dünya el noktasına (yerel koordinatta)
  const lx = (el[0] - x) / (s * Math.max(0.05, Math.abs(sx))) * Math.sign(sx || 1);
  const ly = (el[1] - y) / s;
  const omz: [number, number] = [-58, shY + 14];
  const dirsek: [number, number] = [(omz[0] + lx) / 2 - 10, Math.max(omz[1], ly) + 40];
  const ky = 1 + 0.06 * Math.sin(sal * 0.4);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * sx} ${s})`}>
      <ellipse cx={0} cy={6} rx={170} ry={22} fill="#000" opacity={0.35} />
      <g filter="url(#s-rim)">
        {/* bacaklar */}
        {[-1, 1].map((k) => (
          <g key={k}>
            <path d={`M${k * 34} ${hipY + 40} L${k * 36} -14`} stroke={JEANS} strokeWidth={42} strokeLinecap="round" />
            <ellipse cx={k * 38} cy={-8} rx={30} ry={13} fill="#11131C" />
          </g>
        ))}
        {/* DEV POPO */}
        <g transform={`rotate(${sal} 0 ${hipY - 40}) translate(0 ${hipY + 4}) scale(${kalca / ky} ${kalca * ky}) translate(0 ${-(hipY + 4)})`}>
          {[-1, 1].map((k) => (
            <g key={k}>
              <ellipse cx={k * 70} cy={hipY + 4} rx={96} ry={92} fill={JEANS} />
              <ellipse cx={k * 52} cy={hipY - 26} rx={42} ry={30} fill="#fff" opacity={0.07} />
              {/* arka cep */}
              <path d={`M${k * 40} ${hipY - 40} h${k * 66} l${-k * 6} 58 q${-k * 27} 16 ${-k * 54} 0 z`} fill="none" stroke="#4A5C8C" strokeWidth={5} strokeDasharray="10 7" />
            </g>
          ))}
          <path d={`M0 ${hipY - 70} q-6 70 0 150`} stroke="#141B30" strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
        {/* kapüşonlu sırt */}
        <path d={`M-62 ${shY + 30} q0 -42 40 -42 h44 q40 0 40 42 L66 ${hipY - 56} q0 18 -18 18 h-96 q-18 0 -18 -18 Z`} fill={HOOD} />
        <path d={`M-60 ${hipY - 46} h120`} stroke={HOOD_D} strokeWidth={14} opacity={0.6} />
        <path d={`M0 ${shY + 10} v${hipY - shY - 70}`} stroke={HOOD_D} strokeWidth={4} opacity={0.5} />
        {/* sırttaki kapüşon + baş (arkadan) */}
        <ellipse cx={0} cy={shY + 6} rx={80} ry={46} fill={HOOD_D} />
        <ellipse cx={0} cy={shY - 2} rx={70} ry={36} fill={HOOD} />
        <circle cx={0} cy={headY} r={74} fill={HEAD} />
        <ellipse cx={-24} cy={headY - 36} rx={24} ry={12} fill="#fff" opacity={0.08} transform={`rotate(-30 -24 ${headY - 36})`} />
        {/* sağ kol: popo yüzünden dışa açık sarkar */}
        <path d={`M58 ${shY + 14} L128 ${shY + 110} L150 ${shY + 200}`} stroke={HOOD} strokeWidth={40} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={150} cy={shY + 200} r={17} fill={HEAD} />
        {/* sol kol makineye uzanır */}
        <path d={`M${omz[0]} ${omz[1]} L${dirsek[0]} ${dirsek[1]} L${lx} ${ly}`} stroke={HOOD} strokeWidth={40} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** Arka görünüm pencereleri (tt): [a, b, salla]. a-0.1..a yan görünüm daralır, a..a+0.1 arka açılır; b'de tersi. */
const ARKA: [number, number, boolean][] = [[6.55, 7.7, false], [14.75, 15.85, true], [-1.3, -0.25, false]];
const arkaOlcek = (tt: number) => {
  let yan = 1;
  let arka = 0;
  let a0 = 0;
  let sal = false;
  for (const [a, b, s] of ARKA) {
    yan *= 1 - lin(tt, a - 0.1, a) * (1 - lin(tt, b, b + 0.1));
    const k = lin(tt, a, a + 0.1) * (1 - lin(tt, b - 0.1, b));
    if (k > 0) [arka, a0, sal] = [k, a, s];
  }
  return { yan, arka, a0, sal };
};
/** Popo zıplaması (görününce) ve ikinci seferde ritimli sallanma. */
const popo = (tt: number, a0: number, sal: boolean) => {
  const u = tt - (a0 + 0.08);
  const zipla = u > 0 ? 0.13 * Math.exp(-u * 4.5) * Math.sin(u * 26) : 0;
  const aci = sal && u > 0.25 ? 9 * Math.sin((u - 0.25) * 2 * Math.PI * 2.2) * lin(u, 0.25, 0.45) : 0;
  return { kalca: 1 + zipla, sal: aci };
};
/** Bitki kafein seviyesi: 1.85'te kahve sıçrar, ~13'e kadar titrer, 15'te sakinleşir. */
const kafein = (tt: number) => io(lin(tt, 1.85, 2.0)) * (1 - io(lin(tt, 12.6, 15.0)));
const SICRA_A = 1.6;
const SICRA_B = 1.88;

/* ---------------- kamera ---------------- */

const kamera = (t: number, p: Poz, mug: [number, number]): Kam => {
  const g: Kam = { z: 1.6, F: [p.x + 40, 1290], S: [540, 1290] };
  const y: Kam = { z: 9.5, F: [mug[0], mug[1] - 4], S: [540, 1060] };
  const u = Math.max(io(lin(t, 8.2, 8.9)) * (1 - io(lin(t, 11.3, 12.0))), io(lin(t, 16.5, 17.2)) * (1 - io(lin(t, 19.6, 20.3))));
  return karis(g, y, u);
};

/* ---------------- sahne ---------------- */

const Sahne: React.FC<{ t: number }> = ({ t }) => {
  const tt = dt(t);
  const p0 = pozY(t);
  const kick = tt > 21.95 && tt < 22.6 ? Math.exp(-(tt - 21.95) * 5) : 0;
  const p: Poz = { ...p0, x: p0.x + kick * 7 * Math.sin(tt * 170), y: p0.y + kick * 4 * Math.sin(tt * 230) };
  const ys = yonS(tt);
  const ao = arkaOlcek(tt);
  const pp = popo(tt, ao.a0, ao.sal);
  const sars = tt > 20.6 && tt < 22.0 ? Math.exp(-(tt - 20.6) * 5) * Math.sin((tt - 20.6) * 34) : 0;
  const [hx, hy] = elDunya(t, p);
  const yudum = io(lin(tt, 20.95, 21.25)) * (1 - io(lin(tt, 21.85, 22.1)));
  const mug: [number, number] = [hx + ys * 33, hy - 4];
  const k = kamera(tt, p, mug);
  const yakinlik = lin(k.z, 2.2, 6);
  const akis = Math.max(...DOLUM.map(([a, b]) => io(lin(tt, a + 0.1, a + 0.25)) * (1 - io(lin(tt, b - 0.25, b - 0.1)))));
  const A = aci(tt);
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ display: 'block', background: '#0B0D16' }}>
      <SDefs />
      <defs>
        <linearGradient id="kahve-ic" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8A4A22" />
          <stop offset="1" stopColor="#1E0E06" />
        </linearGradient>
      </defs>
      <g transform={kamTransform(k)}>
        <Koridor t={t} kaf={kafein(tt)} />
        <Makine t={t} akis={akis} />
        <Masa sars={sars} />
        {/* yerdeki kahve izleri */}
        {DAMLALAR.map((d, i) => {
          const tl = d.e + 0.38;
          const ya = tt - tl;
          if (ya < 0 || ya > 4) return null;
          const px = pozY(d.e).x + 100 * S + d.yan * 14 + 40;
          return <ellipse key={i} cx={px} cy={ZEMIN + 6 + (i % 3) * 4} rx={10 + rnd(i) * 8} ry={3} fill="#5A2E14" opacity={0.85 * (1 - lin(ya, 2.5, 4))} />;
        })}
        {ao.yan > 0.001 && (
          <g transform={`translate(${p.x} 0) scale(${ys * ao.yan} 1) translate(${-p.x} 0)`}>
            <Cizgi {...p} />
          </g>
        )}
        {ao.arka > 0.001 && <CizgiArka x={p.x} y={p.y} s={S} sx={ao.arka} el={[hx, hy]} kalca={pp.kalca} sal={pp.sal} />}
        {/* bitkiye sıçrayan kahve */}
        {tt > SICRA_A && tt < SICRA_B && (() => {
          const q = pozY(SICRA_A);
          const [ex, ey] = elDunya(SICRA_A, q);
          const x0 = ex + 33;
          const y0 = ey - 4 - KH / 2;
          const u = (tt - SICRA_A) / (SICRA_B - SICRA_A);
          const x1 = 992;
          const y1 = ZEMIN - 170;
          return [0, 1, 2].map((i) => <Dr key={`sb${i}`} x={x0 + (x1 - x0) * u - i * 10} y={y0 + (y1 - y0) * u - 160 * Math.sin(Math.PI * u) + i * 8} s={0.45 - i * 0.08} renk="#6A3A1A" />);
        })()}
        {tt > SICRA_B && tt < SICRA_B + 0.3 && [0, 1, 2, 3, 4].map((i) => {
          const u = (tt - SICRA_B) / 0.3;
          const a = -2.6 + i * 0.5;
          return <circle key={`sp${i}`} cx={992 + Math.cos(a) * 60 * u} cy={ZEMIN - 170 + Math.sin(a) * 50 * u + 40 * u * u} r={5 * (1 - u)} fill="#6A3A1A" />;
        })}
        {/* popo-masa çarpma patlaması */}
        {tt > 20.58 && tt < 20.9 && (() => {
          const u = (tt - 20.58) / 0.32;
          return [0, 1, 2, 3, 4, 5].map((i) => {
            const a = (-160 + i * 28) * Math.PI / 180;
            return <path key={`cp${i}`} d={`M${1468 + Math.cos(a) * (30 + 50 * u)} ${1215 + Math.sin(a) * (30 + 50 * u)} l${Math.cos(a) * 26} ${Math.sin(a) * 26}`} stroke="#FFF4DC" strokeWidth={6} strokeLinecap="round" opacity={1 - u} />;
          });
        })()}
        {/* kafein çarpması: başın etrafında zikzaklar */}
        {kick > 0.05 && (() => {
          const [bx, by] = [p.x, p.y - 552 * S];
          return [0, 1, 2, 3].map((i) => {
            const a = (-150 + i * 40) * Math.PI / 180;
            const r0 = 110 + (1 - kick) * 40;
            const cx = bx + Math.cos(a) * r0;
            const cy = by + Math.sin(a) * r0;
            return <path key={`z${i}`} d={`M${cx} ${cy} l${Math.cos(a) * 14 - 8} ${Math.sin(a) * 14} l16 6 l${Math.cos(a) * 14 - 8} ${Math.sin(a) * 14}`} stroke="#FFD54A" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={Math.min(1, kick * 2)} />;
          });
        })()}
        <rect x={-800} y={-200} width={3400} height={2400} fill="#05060C" opacity={yakinlik * 0.45} />
        <Kupa x={mug[0]} y={mug[1]} r={-ys * 70 * yudum} aciD={A} sev={seviye(tt)} yon={ys >= 0 ? 1 : -1} ok={lin(k.z, 3.5, 6)} t={t} hayal={[aci(tt - 0.06), aci(tt - 0.12), aci(tt - 0.18)]} itme={itmeV(tt)} leke={tt < 6.65 ? lin(tt, 1.7, 3.8) : tt < 7.6 ? 1 - lin(tt, 6.7, 7.2) : tt < 15.0 ? lin(tt, 10.5, 12.4) : 1 - lin(tt, 15.0, 15.5)} />
        <circle cx={hx} cy={hy} r={15 * S} fill={HEAD} />
        {(() => {
          const l = tt < 7.6 ? lin(tt, 2.0, 3.0) * (1 - lin(tt, 6.7, 7.2)) : tt < 15.5 ? lin(tt, 10.8, 11.8) * (1 - lin(tt, 15.0, 15.5)) : 0;
          return l > 0 ? [[-6, -8, 3], [5, -10, 2.4], [8, 2, 2]].map(([dx, dy, r], i) => <circle key={`el${i}`} cx={hx + dx * ys} cy={hy + dy} r={r * l} fill="#7A4220" opacity={0.9} />) : null;
        })()}
        {/* taşan damlalar */}
        {DAMLALAR.map((d, i) => {
          const ya = tt - d.e;
          if (ya < 0 || ya > 0.38) return null;
          const q = pozY(d.e);
          const [ex, ey] = elDunya(d.e, q);
          const sx = ex + 33 + d.yan * 15;
          const sy = ey - 4 - KH / 2;
          const vx = 140 + d.yan * 40;
          const yy = sy - 120 * ya + 0.5 * 2400 * ya * ya;
          return <Dr key={i} x={sx + vx * ya} y={Math.min(ZEMIN, yy)} s={0.35} renk="#6A3A1A" />;
        })}
      </g>
      <rect width={1080} height={1920} fill="url(#s-vig)" opacity={0.5} />
      <Olcer t={t} o={Math.max(lin(tt, 8.7, 9.0) * (1 - lin(tt, 11.2, 11.5)), lin(tt, 17.0, 17.3) * (1 - lin(tt, 19.5, 19.8)))} v={sallanim(tt) / 36} etiket="COFFEE SWAY" renk={sallanim(tt) > 22 ? '#FF5A4A' : '#3FCB6B'} />
      {/* adım ritmi göstergesi */}
      {(() => {
        const o = Math.max(lin(tt, 8.7, 9.0) * (1 - lin(tt, 11.2, 11.5)), lin(tt, 17.0, 17.3) * (1 - lin(tt, 19.5, 19.8)));
        if (o <= 0) return null;
        const geri = tt > 15;
        const f = geri ? 1.6 : 2.0;
        const st = geri ? 15.9 : 7.8;
        const faz = ((tt - st) * f) % 1;
        const vur = Math.exp(-((faz < 0.5 ? faz : faz - 1) ** 2) / 0.004);
        return (
          <g opacity={o} transform="translate(540 1540)">
            <text x={-250} y={10} fontFamily={fontDuz} fontWeight={800} fontSize={30} fill="#F1E9D8">STEPS</text>
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx={-90 + i * 46} cy={0} r={12 + (i === Math.floor(((tt - st) * f) % 4) ? vur * 8 : 0)} fill={i === Math.floor(((tt - st) * f) % 4) ? '#FFD54A' : '#3A3F66'} />
            ))}
            <text x={110} y={10} fontFamily={fontDuz} fontWeight={800} fontSize={30} fill={geri ? '#3FCB6B' : '#FF5A4A'}>{geri ? 'OFF-BEAT' : 'IN SYNC'}</text>
          </g>
        );
      })()}
      {tt > 11.0 && tt < 11.5 && (
        <g transform={`translate(860 680) scale(${pop(tt, 11.0) * 0.6 * (1 - lin(tt, 11.35, 11.5))})`}>
          <Carpi x={0} y={0} />
        </g>
      )}
      {tt > 19.2 && tt < 19.7 && (
        <g transform={`translate(860 680) scale(${pop(tt, 19.2) * 0.6 * (1 - lin(tt, 19.55, 19.7))})`}>
          <Onay x={0} y={0} />
        </g>
      )}
    </svg>
  );
};

const YAZILAR: [number, number, string][] = [
  [-0.6, 1.8, 'Full coffee, normal walk...'],
  [1.9, 4.3, '...and it spills.'],
  [8.9, 10.2, 'Each step rocks the coffee...'],
  [10.2, 11.6, '...in its own rhythm.'],
  [12.8, 15.6, 'Now walk backwards.'],
  [17.3, 19.8, 'Backward steps break the rhythm.'],
  [20.8, 22.3, 'Not a drop spilled!'],
];

export const S50K: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      <Sahne t={t} />
      <Yazilar t={t} sure={SURE} liste={YAZILAR} />
    </AbsoluteFill>
  );
};
