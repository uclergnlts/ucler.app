/**
 * S-51 (sessiz): mumun üstünde balon. Hava dolu balon anında patlar; su dolu balon patlamaz,
 * çünkü su ısıyı lastikten çekip dağıtır (yüksek ısı kapasitesi + konveksiyon), lastik erime sıcaklığına çıkmaz.
 * KOMEDİ (S-51K): patlama kapüşonu kafasına fırlatır, lavaboda arkası dönük dev popo, kova sıçraması yüzüne gelir ve kafasını silkeler.
 * Konuşma YOK, tek sahne (mutfak) + tek kamera. DÖNGÜ: 23.2 sn'den sonrası t-SURE (yeni balonu şişirip muma tutar = başlangıç).
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { Cizgi, FPS, HEAD, pop, SDefs } from '../ortak';
import { Kronometre, Onay, rnd } from '../parca';
import { arkaOlcek, CizgiArka, popo } from '../sessiz/komedi';
import {
  Alev, Dr, elKonum, ezilme, Fiskirma, GENIS, ik, io, IsiDalga, kamTransform, kameraYol, kf, lin, MutfakArka, Mutfak, Olcer, Poz, SahneEtiket, Tezgah, yakin, Yazilar, yumusat,
} from '../sessiz/kit';

export const S51K_SURE = 25.6;
export const S51K_FRAMES = Math.round(S51K_SURE * FPS);
const SURE = S51K_SURE;
const W = (2 * Math.PI) / SURE;
const DONGU = 23.2;
const dt = (t: number) => (t >= DONGU ? t - SURE : t);

const M: Mutfak = { zemin: 1430, tezgahY: 1150, tezgahX0: 560, tezgahX1: 1100 };
const S = 0.95;
const MUM_X = 660;
const MUM_H = 70;
const ALEV_Y = M.tezgahY - MUM_H;
const MUSLUK: [number, number] = [860, 1050];
const KOVA_X = 250;
const B = { rx: 46, ry: 56 }; // hava balonu yarıçapları
const TUT: [number, number] = [MUM_X, ALEV_Y - 34 - B.ry * 2 + 4]; // balon tepesi (düğüm) burada: alt ucu alevin ucuna değer

type P2 = [number, number];

/* ---------------- gövde ve el ---------------- */

const govdeX = (t: number) => kf(t, [[-2.4, 470], [6.6, 470], [7.0, 590], [8.8, 590], [9.3, 470], [18.0, 470]]);
const SAG: [number, P2][] = [
  [-2.4, [540, 1000]], [-1.2, [600, 980]], [-0.3, TUT], [0.9, TUT], [1.05, [620, 880]], [2.0, [570, 1050]],
  [6.6, [570, 1050]], [7.0, [690, 1020]], [7.2, [MUSLUK[0] - 4, MUSLUK[1] + 14]], [8.6, [MUSLUK[0] - 4, MUSLUK[1] + 14]], [9.0, [640, 980]], [9.4, [600, 975]],
  [9.9, TUT], [17.2, TUT], [17.6, [600, 900]], [18.2, [600, 900]], [18.4, [570, 960]], [18.55, [450, 830]], [18.8, [560, 1060]],
  [19.3, [600, 1100]], [19.7, [505, 948]], [21.9, [505, 948]], [22.4, [560, 990]], [23.2, [540, 1000]],
];
const elHedef = (t: number): P2 => [kf(t, SAG.map(([a, p]) => [a, p[0]])), kf(t, SAG.map(([a, p]) => [a, p[1]]))];

const poz = (t0: number): Poz => {
  const t = dt(t0);
  const x = govdeX(t);
  const [hx, hy] = elHedef(t);
  const yuruyor = (t > 6.6 && t < 7.0) || (t > 8.8 && t < 9.3);
  const bacak = yuruyor ? Math.sin(t * 2 * Math.PI * 1.8) * 22 : 0;
  const base: Poz = { x, y: M.zemin + (yuruyor ? -Math.abs(Math.sin(t * 2 * Math.PI * 1.8)) * 12 : 0), s: S, bacak, kolSag: ik(x, M.zemin, S, hx, hy, 1), golge: true, bakis: [1, 0.5] };
  if (t < -0.3) return { ...base, goz: 'mutlu', agiz: 'sirit', bakis: [1, 0.2] };
  if (t < 0.85) return { ...base, goz: 'acik', agiz: 'o', kas: 'kalkik', bakis: [1, 0.8] };
  if (t < 2.4) return { ...base, goz: 'sok', agiz: 'acik', kas: 'kalkik', egim: -8, bas: -8, kolSol: [60, 40], kapusonBasta: t > 0.93 };
  if (t < 6.6) return { ...base, goz: 'sok', agiz: 'duz', kas: 'kalkik', bakis: [1, 0.7] };
  if (t < 9.4) return { ...base, goz: 'acik', agiz: 'gulus', bakis: [1, 0.4] };
  if (t < 10.8) return { ...base, goz: 'sikis', agiz: 'duz', kas: 'catik', egim: -6, bas: -6 };
  if (t < 11.6) return { ...base, goz: 'sok', agiz: 'o', kas: 'kalkik', bakis: [1, 0.8] };
  if (t < 17.2) return { ...base, goz: 'acik', agiz: 'o', kas: 'kalkik', bakis: [1, 0.8] };
  if (t < 18.3) return { ...base, goz: 'mutlu', agiz: 'kocaman', kas: 'kalkik', bakis: [1, -0.2] };
  if (t < 19.08) return { ...base, goz: 'mutlu', agiz: 'gulus', bakis: [-0.6, -0.4] };
  if (t < 19.55) return { ...base, goz: 'sikis', agiz: 'duz', kas: 'catik', bas: 0 };
  if (t < 19.75) return { ...base, goz: 'yari', agiz: 'eksi', kas: 'uzgun' };
  if (t < 21.9) {
    const nefes = Math.max(0, Math.sin(((t - 19.8) / 2.0) * Math.PI * 3));
    return { ...base, goz: 'kapali', agiz: 'o', kas: 'kalkik', bas: -3 + nefes * 2 };
  }
  return { ...base, goz: 'mutlu', agiz: 'sirit', bakis: [1, 0.3] };
};
const pozY = yumusat(poz, SURE);
/** Kafa silkeleme (yumuşatmadan sonra eklenir, hızlı salınım). */
const silke = (t: number) => (t > 19.15 && t < 19.55 ? 14 * Math.sin((t - 19.15) * 2 * Math.PI * 6) * (1 - lin(t, 19.15, 19.55)) : 0);
const ARKA_S51: [number, number, boolean][] = [[-1.4, 0.98, true], [7.15, 8.65, false]];
const KOVA_DAMLA: { a: number; v: number; d: number }[] = Array.from({ length: 9 }, (_, i) => ({ a: -1.25 + rnd(i + 30) * 0.35, v: 0.9 + rnd(i + 40) * 0.2, d: rnd(i + 50) * 0.06 }));

/* ---------------- balon durumu ---------------- */

type BD = { x: number; y: number; r: number; tur: 'hava' | 'su' | 'yok'; boy: number; ucus?: boolean };
const balon = (t0: number, p: Poz): BD => {
  const t = dt(t0);
  const [hx, hy] = elKonum(p);
  const el = (tur: 'hava' | 'su', boy = 1, r = 0): BD => ({ x: hx, y: hy, r, tur, boy });
  if (t < 0.9) return el('hava');
  if (t < 7.2) return { x: 0, y: 0, r: 0, tur: 'yok', boy: 0 };
  if (t < 8.6) {
    const b = 0.15 + 0.85 * io(lin(t, 7.3, 8.5));
    return { x: MUSLUK[0], y: MUSLUK[1] + 6, r: 0, tur: 'su', boy: b };
  }
  if (t < 18.55) return el('su');
  if (t < 19.0) {
    const u = lin(t, 18.55, 19.0);
    const [sx, sy] = elKonum(pozY(18.55));
    return { x: sx + (KOVA_X - sx) * u, y: sy + (M.zemin - 160 - sy) * u - 4 * 200 * u * (1 - u), r: -540 * u, tur: 'su', boy: 1, ucus: true };
  }
  if (t < 19.3) return { x: 0, y: 0, r: 0, tur: 'yok', boy: 0 };
  if (t < 21.9) {
    // şişirme: ağızda, sağa doğru yatay
    const n = (t - 19.8) / 2.0;
    const b = t < 19.8 ? 0.12 : 0.12 + 0.88 * Math.min(1, (Math.floor(n * 3) + io(Math.min(1, ((n * 3) % 1) * 1.6))) / 3);
    return { x: hx, y: hy, r: -90, tur: 'hava', boy: b };
  }
  return el('hava', 1, -90 * (1 - io(lin(t, 21.9, 22.3))));
};

/** Balon: düğüm (0,0)'da, gövde aşağı sarkar. */
const Balon: React.FC<{ d: BD; xr: number; sicak: number; t: number; is: number }> = ({ d, xr, sicak, t, is }) => {
  if (d.tur === 'yok') return null;
  const su = d.tur === 'su';
  const rx = (su ? 42 : B.rx) * (0.35 + 0.65 * d.boy);
  const ry = (su ? 52 : B.ry) * (0.3 + 0.7 * d.boy);
  const cy = 6 + ry;
  const renk = su ? '#3A8FE0' : '#E8413A';
  return (
    <g transform={`translate(${d.x} ${d.y}) rotate(${d.r})`}>
      <path d={`M0 0 L-4 7 H4 Z`} fill={renk} stroke={INK} strokeWidth={1.6} />
      {su ? (
        <path d={`M0 6 C${rx * 0.9} ${6 + ry * 0.2} ${rx * 1.08} ${cy + ry * 0.9} 0 ${cy + ry} C${-rx * 1.08} ${cy + ry * 0.9} ${-rx * 0.9} ${6 + ry * 0.2} 0 6 Z`} fill={renk} fillOpacity={0.55 + 0.25 * (1 - xr)} stroke={INK} strokeWidth={2.2} />
      ) : (
        <ellipse cx={0} cy={cy} rx={rx} ry={ry} fill={renk} stroke={INK} strokeWidth={2.2} />
      )}
      {su && d.boy > 0.3 && (
        <g opacity={0.6 + 0.4 * xr}>
          <path d={`M${-rx * 0.8} ${cy - ry * 0.15 + Math.sin(W * 18 * t) * 1.2} q${rx * 0.4} -3 ${rx * 0.8} 0 t${rx * 0.8} 0`} stroke="#CFEFFF" strokeWidth={1.4} fill="none" />
        </g>
      )}
      {/* ısınma parıltısı (hava balonunda) */}
      {sicak > 0.02 && <ellipse cx={0} cy={cy + ry - 6} rx={rx * 0.5 * sicak + 2} ry={5 * sicak + 1} fill="#FFB347" opacity={0.85 * sicak} />}
      {/* is (su balonunda alt uçta kurum) */}
      {is > 0.02 && <ellipse cx={0} cy={cy + ry - 3} rx={9 * is} ry={4 * is} fill="#1A1A1A" opacity={0.85} />}
      <ellipse cx={-rx * 0.35} cy={cy - ry * 0.45} rx={rx * 0.22} ry={ry * 0.16} fill="#fff" opacity={0.45} transform={`rotate(-25 ${-rx * 0.35} ${cy - ry * 0.45})`} />
      {/* yakın plan: lastik katmanı + içerik okları */}
      {xr > 0.02 && d.boy > 0.9 && (
        <g opacity={xr}>
          {/* alevden gelen ısı okları */}
          {[-8, 0, 8].map((dx, i) => {
            const u = (t * 1.6 + i / 3) % 1;
            const y0 = cy + ry + 16 - u * 14;
            return <path key={`o${i}`} d={`M${dx} ${y0 + 8} q2 -2 0 -4 q-2 -2 0 -4 m-2.2 1.2 l2.2 -2.2 l2.2 2.2`} stroke="#FF7A2A" strokeWidth={1.3} fill="none" strokeLinecap="round" opacity={Math.sin(u * Math.PI)} />;
          })}
          {su
            ? Array.from({ length: 28 }, (_, i) => {
                // ısınan su ortadan yükselir, kenarlardan iner (konveksiyon)
                const sx = i % 2 ? 1 : -1;
                const u = (t * 0.45 + i / 28) % 1;
                const xb = 3 * sx;
                const xs = rx * 0.62 * sx;
                const yA = cy + ry * 0.72;
                const yU = cy - ry * 0.4;
                let x: number;
                let y: number;
                let sc: number;
                if (u < 0.35) { const v = u / 0.35; x = xb; y = yA + (yU - yA) * v; sc = 1; }
                else if (u < 0.5) { const v = (u - 0.35) / 0.15; x = xb + (xs - xb) * v; y = yU - Math.sin(v * Math.PI) * 4; sc = 1 - v * 0.5; }
                else if (u < 0.85) { const v = (u - 0.5) / 0.35; x = xs; y = yU + (yA - yU) * v; sc = 0.5 - v * 0.5; }
                else { const v = (u - 0.85) / 0.15; x = xs + (xb - xs) * v; y = yA + Math.sin(v * Math.PI) * 3; sc = v; }
                const renk = sc > 0.5 ? '#FF9A3A' : '#BFE6FF';
                return <circle key={`p${i}`} cx={x} cy={y} r={1.5} fill={renk} stroke={INK} strokeWidth={0.4} />;
              }).concat(
                [-1, 1].map((sx) => (
                  <path key={`c${sx}`} d={`M${3 * sx} ${cy + ry * 0.6} V${cy - ry * 0.3} Q${3 * sx} ${cy - ry * 0.45} ${rx * 0.35 * sx} ${cy - ry * 0.42} Q${rx * 0.62 * sx} ${cy - ry * 0.4} ${rx * 0.62 * sx} ${cy - ry * 0.2} V${cy + ry * 0.55}`} stroke="#FFF4DC" strokeWidth={0.7} strokeDasharray="2 2" fill="none" opacity={0.5} />
                )),
              )
            : Array.from({ length: 12 }, (_, i) => {
                // hava: seyrek, yavaş moleküller — ısıyı taşıyamaz
                const x = Math.sin(t * (0.9 + rnd(i) * 0.6) + i * 2.1) * rx * 0.6;
                const y = cy + Math.cos(t * (0.7 + rnd(i + 4) * 0.5) + i * 1.3) * ry * 0.6;
                return <circle key={`a${i}`} cx={x} cy={y} r={1.6} fill="#FFE1D6" stroke={INK} strokeWidth={0.4} opacity={0.85} />;
              })}
          {!su && sicak > 0.05 && (
            <path d={`M${-rx * 0.35} ${cy + ry * 0.93} Q0 ${cy + ry + 2} ${rx * 0.35} ${cy + ry * 0.93}`} stroke="#FFD24A" strokeWidth={1.2 + sicak * 1.5} fill="none" opacity={sicak} strokeLinecap="round" />
          )}
        </g>
      )}
    </g>
  );
};

/** Patlama parçaları. */
const Patlama: React.FC<{ x: number; y: number; t: number; ts: number; yavas?: number }> = ({ x, y, t, ts, yavas = 1 }) => {
  const d = (t - ts) / yavas;
  if (d < 0 || d > 1.4) return null;
  return (
    <g>
      {d < 0.25 && <circle cx={x} cy={y} r={20 + d * 300} fill="none" stroke="#FFF4DC" strokeWidth={6 * (1 - d / 0.25)} />}
      {d < 0.2 &&
        Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <path key={i} d={`M${x + Math.cos(a) * 30} ${y + Math.sin(a) * 30} l${Math.cos(a) * 40} ${Math.sin(a) * 40}`} stroke="#FFD54A" strokeWidth={5} strokeLinecap="round" opacity={1 - d / 0.2} />;
        })}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (rnd(i + 2) * 2 - 1) * Math.PI;
        const v = 300 + rnd(i + 5) * 400;
        const px = x + Math.cos(a) * v * d;
        const py = y + Math.sin(a) * v * d + 900 * d * d;
        return <path key={i} transform={`translate(${px} ${py}) rotate(${d * 900 + i * 40})`} d="M-8 -3 q8 -6 16 0 q-8 8 -16 0 z" fill="#E8413A" stroke={INK} strokeWidth={1.6} opacity={1 - d / 1.4} />;
      })}
    </g>
  );
};

/* ---------------- dekor ---------------- */

const Mum: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <radialGradient id="mum-isik" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFC56B" stopOpacity={0.4} />
        <stop offset="1" stopColor="#FFC56B" stopOpacity={0} />
      </radialGradient>
    </defs>
    {/* mumun titrek ışığı duvarda */}
    <circle cx={MUM_X} cy={ALEV_Y - 20} r={170 + Math.sin(W * 41 * t) * 8 + Math.sin(W * 67 * t) * 5} fill="url(#mum-isik)" opacity={0.85 + Math.sin(W * 53 * t) * 0.12} />
    <rect x={MUM_X - 13} y={ALEV_Y} width={26} height={MUM_H} rx={4} fill="#F4EEDD" stroke={INK} strokeWidth={2.5} />
    <path d={`M${MUM_X - 13} ${ALEV_Y + 6} q6 6 8 18 q2 -10 6 -14`} fill="#FFFDF4" stroke={INK} strokeWidth={1.2} />
    {/* süzülen mum damlası (yavaş, döngülü) */}
    {(() => {
      const u = ((W * 2 * t) / (2 * Math.PI)) % 1;
      return <path d={`M${MUM_X + 9} ${ALEV_Y + 1} v${4 + u * 34} a3 3 0 0 1 -5 0 v${-(u * 34)}`} fill="#FFFDF4" stroke={INK} strokeWidth={1.1} opacity={Math.min(1, Math.sin(u * Math.PI) * 3)} />;
    })()}
    <ellipse cx={MUM_X} cy={ALEV_Y + 1} rx={9} ry={2} fill="#FFE9A8" opacity={0.8} />
    <rect x={MUM_X - 22} y={M.tezgahY - 8} width={44} height={8} rx={3} fill="#B9A26A" stroke={INK} strokeWidth={2} />
    <path d={`M${MUM_X} ${ALEV_Y} v-8`} stroke={INK} strokeWidth={2} />
    <Alev x={MUM_X} y={ALEV_Y - 6} t={t} W={W} s={0.5} />
  </g>
);
const Lavabo: React.FC<{ akis: number; t: number }> = ({ akis, t }) => (
  <g>
    <rect x={790} y={M.tezgahY - 2} width={150} height={14} rx={4} fill="#9AA3B8" stroke={INK} strokeWidth={2.5} />
    <path d={`M${MUSLUK[0] + 40} ${M.tezgahY} v-100 q0 -22 -22 -22 h-18 v10`} stroke="#C9CED8" strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d={`M${MUSLUK[0] + 40} ${M.tezgahY} v-100 q0 -22 -22 -22 h-18 v10`} stroke={INK} strokeWidth={2} fill="none" />
    <rect x={MUSLUK[0] + 30} y={M.tezgahY - 72} width={22} height={8} rx={3} fill="#E8413A" stroke={INK} strokeWidth={1.5} />
    {akis > 0 && <rect x={MUSLUK[0] - 2} y={MUSLUK[1] - 18} width={4} height={22} fill="#8FD3FF" opacity={akis} />}
    {akis > 0 && <path d={`M${MUSLUK[0] - 2} ${MUSLUK[1] - 18 + ((t * 300) % 22)} h4`} stroke="#fff" strokeWidth={1.5} opacity={akis * 0.7} />}
  </g>
);
const Kova: React.FC<{ on: boolean }> = ({ on }) =>
  on ? (
    <g>
      <path d={`M${KOVA_X - 62} ${M.zemin - 140} L${KOVA_X - 50} ${M.zemin} H${KOVA_X + 50} L${KOVA_X + 62} ${M.zemin - 140} Z`} fill="#3E8ED0" stroke={INK} strokeWidth={4} />
      <path d={`M${KOVA_X - 60} ${M.zemin - 110} H${KOVA_X + 60}`} stroke="#2A6FB0" strokeWidth={5} />
      <path d={`M${KOVA_X - 62} ${M.zemin - 140} q62 -80 124 0`} stroke="#C9CED8" strokeWidth={5} fill="none" />
    </g>
  ) : (
    <ellipse cx={KOVA_X} cy={M.zemin - 140} rx={62} ry={12} fill="#1E3A5E" stroke={INK} strokeWidth={4} />
  );

/* ---------------- kamera ---------------- */

const K_ALEV = yakin(MUM_X, ALEV_Y - 40, 7.2);
const K_ALEV2 = yakin(MUM_X, ALEV_Y - 42, 8.0);
const kamera = (t: number) =>
  kameraYol(t, [
    [2.2, 2.8, GENIS, K_ALEV],
    [2.8, 6.0, K_ALEV, K_ALEV2],
    [6.0, 6.6, K_ALEV2, GENIS],
    [11.6, 12.2, GENIS, K_ALEV],
    [12.2, 16.6, K_ALEV, K_ALEV2],
    [16.6, 17.2, K_ALEV2, GENIS],
  ]);

/* ---------------- sahne ---------------- */

const Sahne: React.FC<{ t: number }> = ({ t }) => {
  const tt = dt(t);
  const k = kamera(tt);
  const p0 = pozY(t);
  const p: Poz = { ...p0, bas: (p0.bas ?? 0) + silke(tt) };
  const d = balon(t, p);
  const ao = arkaOlcek(tt, ARKA_S51);
  // popo: göründüğünde zıplar, musluk açılınca (7.3) bir daha titrer
  const pp0 = popo(tt, ao.a0, false);
  const ppPat = tt > 0.9 && tt < 1.6 ? 0.16 * Math.exp(-(tt - 0.9) * 6) * Math.sin((tt - 0.9) * 34) : 0;
  const pp1 = ppPat + (tt > 7.3 ? 0.06 * Math.exp(-(tt - 7.3) * 5) * Math.sin((tt - 7.3) * 30) : 0);
  const yakinlik = lin(k.z, 2.2, 6);
  const xr = lin(k.z, 3.5, 6.5);
  const [ezx, ezy] = ezilme(tt, [[0.95, 1], [11.0, 0.6], [17.4, 0.5]]);
  const sicakHava = io(lin(tt, -0.2, 0.88));
  const replay = tt > 2.8 && tt < 6.0;
  const ru = lin(tt, 3.0, 5.5);
  const is = lin(tt, 10.0, 16.5);
  const akis = io(lin(tt, 7.2, 7.35)) * (1 - io(lin(tt, 8.45, 8.6)));
  const kovaSu = tt > 19.0 && tt < 19.8;
  const [bx, by] = [TUT[0], TUT[1] + 6 + B.ry * 2];
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ display: 'block', background: '#0B0D16' }}>
      <SDefs />
      <g transform={kamTransform(k)}>
        <MutfakArka t={t} W={W} m={M} />
        <Kova on={false} />
        {d.ucus && <Balon d={d} xr={0} sicak={0} t={t} is={is} />}
        <Kova on />
        {kovaSu && <Fiskirma x={KOVA_X} y={M.zemin - 140} t={tt} ts={19.0} n={14} s={0.5} />}
        <Tezgah m={M} />
        <Lavabo akis={akis} t={t} />
        <Mum t={t} />
        {ao.yan > 0.001 && (
          <g transform={`translate(${p.x} ${p.y}) scale(${ezx * ao.yan} ${ezy}) translate(${-p.x} ${-p.y})`}>
            <Cizgi {...p} />
          </g>
        )}
        {ao.arka > 0.001 && <CizgiArka x={p.x} y={p.y} s={S} sx={-ao.arka} el={elKonum(p)} kalca={pp0.kalca + pp1} sal={pp0.sal} />}
        {/* patlamadan sonra kafadan tüten duman */}
        {tt > 1.0 && tt < 2.6 &&
          [0, 1, 2].map((i) => {
            const u = lin(tt, 1.0 + i * 0.2, 2.2 + i * 0.2);
            const [hx0, hy0] = [p.x - 10 + i * 18, p.y - 640 * S];
            return <circle key={`dm${i}`} cx={hx0 + Math.sin(u * 6 + i) * 10} cy={hy0 - u * 120} r={10 + u * 22} fill="#8A8FA3" opacity={0.55 * Math.sin(u * Math.PI)} />;
          })}
        {/* kova sıçraması Çizgi'nin yüzüne */}
        {tt > 19.0 && tt < 19.3 &&
          KOVA_DAMLA.map((q, i) => {
            const u = lin(tt, 19.0 + q.d, 19.2 + q.d);
            if (u <= 0 || u >= 1) return null;
            const x0 = KOVA_X + 20;
            const y0 = M.zemin - 150;
            const x1 = p.x - 20 + i * 6;
            const y1 = p.y - 560 * S + (i % 3) * 14;
            return <Dr key={`kd${i}`} x={x0 + (x1 - x0) * u} y={y0 + (y1 - y0) * u - 160 * q.v * Math.sin(Math.PI * u)} s={0.5} />;
          })}
        {/* silkelenirken kafadan saçılan damlalar */}
        {tt > 19.2 && tt < 19.8 &&
          Array.from({ length: 10 }, (_, i) => {
            const u = lin(tt, 19.2 + (i % 5) * 0.05, 19.65 + (i % 5) * 0.05);
            if (u <= 0 || u >= 1) return null;
            const a = (i % 2 ? -1 : 1) * (0.3 + rnd(i + 60) * 0.9);
            const [hx0, hy0] = [p.x, p.y - 552 * S];
            return <Dr key={`sd${i}`} x={hx0 + Math.sin(a) * 260 * u * (i % 2 ? -1 : 1)} y={hy0 - 60 * Math.sin(Math.PI * u) + 260 * u * u} s={0.4} />;
          })}
        {/* ıslak yüz damlaları */}
        {tt > 19.18 && tt < 20.6 &&
          [-30, 25].map((dx, i) => (
            <Dr key={`yd${i}`} x={p.x + dx} y={p.y - 520 * S + lin(tt, 19.3, 20.6) * 40 + i * 12} s={0.35} o={1 - lin(tt, 20.2, 20.6)} />
          ))}
        <rect x={-500} y={-200} width={2200} height={2400} fill="#05060C" opacity={yakinlik * 0.5} />
        {/* ısı: alevden yukarı */}
        <IsiDalga x={MUM_X} y={ALEV_Y - 30} t={t} h={14} n={3} s={0.6} o={xr * (tt < 6 ? (replay ? 1 : 0) : tt > 12 && tt < 16.8 ? 1 : 0)} />
        {replay ? (
          <g>
            <g opacity={0.9}>
              <Balon d={{ x: TUT[0], y: TUT[1], r: 0, tur: 'hava', boy: 1 }} xr={xr} sicak={ru} t={t} is={0} />
              <circle cx={TUT[0]} cy={TUT[1]} r={15 * S} fill={HEAD} opacity={tt < 5.5 ? 1 : 0} />
            </g>
          </g>
        ) : (
          !d.ucus && (
            <g>
              <Balon d={d} xr={d.tur === 'su' && tt > 11 && tt < 17 ? xr : 0} sicak={d.tur === 'hava' && tt < 0.9 ? sicakHava : 0} t={t} is={d.tur === 'su' ? is : 0} />
              {d.tur !== 'yok' && !(tt > 7.1 && tt < 8.7) && <circle cx={elKonum(p)[0]} cy={elKonum(p)[1]} r={15 * S} fill={HEAD} />}
            </g>
          )
        )}
        {/* lastikte biriken ısı (hava, tekrar) */}
        {replay && tt < 5.5 && (
          <g opacity={xr}>
            {Array.from({ length: 5 }, (_, i) => (
              <circle key={i} cx={bx - 10 + i * 5} cy={by - 2} r={1.4 + ru * 1.6} fill="#FF5A2A" opacity={0.4 + 0.6 * ru} />
            ))}
          </g>
        )}
        <Patlama x={TUT[0]} y={TUT[1] + 6 + B.ry} t={tt} ts={0.9} />
        <Patlama x={TUT[0]} y={TUT[1] + 6 + B.ry} t={tt} ts={5.5} yavas={2.2} />
        <g opacity={1 - yakinlik}>
          <SahneEtiket x={MUM_X} y={M.tezgahY + 46} s="" />
        </g>
      </g>
      <rect width={1080} height={1920} fill="url(#s-vig)" opacity={0.55} />
      {replay && (
        <g opacity={lin(tt, 2.8, 3.0) * (1 - lin(tt, 5.8, 6.0))}>
          <rect x={790} y={470} width={200} height={56} rx={14} fill="#E8413A" />
          <text x={890} y={510} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={30} fill="#fff">◀◀ REPLAY</text>
        </g>
      )}
      <Olcer
        t={t}
        o={Math.max(lin(tt, 2.9, 3.2) * (1 - lin(tt, 5.8, 6.1)), lin(tt, 12.3, 12.6) * (1 - lin(tt, 16.4, 16.7)))}
        v={tt < 8 ? ru : 0.22 + 0.06 * lin(tt, 12.4, 16)}
        etiket="RUBBER TEMPERATURE"
        renk={tt < 8 ? (ru > 0.6 ? '#FF5A4A' : '#FF9A3A') : '#3FCB6B'}
      />
      <g opacity={lin(tt, 12.4, 12.6) * (1 - lin(tt, 16.3, 16.5))}>
        <Kronometre x={860} y={660} s={0.3} v={`${Math.round(lin(tt, 12.5, 16.2) * 60)}s`} a={lin(tt, 12.5, 16.2) * 360} />
      </g>
      {tt > 15.9 && tt < 16.5 && (
        <g transform={`translate(860 680) scale(${pop(tt, 15.9) * 0.6 * (1 - lin(tt, 16.3, 16.5))})`}>
          <Onay x={0} y={0} />
        </g>
      )}
    </svg>
  );
};

const YAZILAR: [number, number, string][] = [
  [-0.6, 0.9, 'Balloon over a candle...'],
  [0.95, 2.4, 'POP!'],
  [3.2, 5.4, "Air can't carry the heat away."],
  [7.2, 9.3, 'Now fill one with water.'],
  [9.9, 11.6, 'Same flame...'],
  [12.4, 14.4, 'Water soaks up the heat...'],
  [14.4, 16.5, '...so the rubber stays cool.'],
  [17.4, 19.0, 'Just a bit of soot.'],
];

export const S51K: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      <Sahne t={t} />
      <Yazilar t={t} sure={SURE} liste={YAZILAR} />
    </AbsoluteFill>
  );
};
