/**
 * S-54 (sessiz): telefon ekranı neden köşeden düşünce kırılır? Düz (ekran üstüne) düşüş: kuvvet tüm cama yayılır, sağlam.
 * Köşeye düşüş: aynı kuvvet minicik bir noktaya biner, cam çatlar. Köşeleri kalın (bumper) kılıf darbeyi yayar ve uzatır.
 * Konuşma YOK, tek sahne (mutfak tezgâhı) + tek kamera. DÖNGÜ: 21.6 sn'den sonrası t-SURE (kutudan yeni telefon alır = başlangıç).
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { Cizgi, FPS, HEAD, pop, SDefs } from '../ortak';
import { Carpi, Onay, rnd } from '../parca';
import { basKonum, elKonum, ezilme, GENIS, ik, io, kamTransform, kameraYol, kf, lin, MutfakArka, Mutfak, Olcer, Poz, Tezgah, yakin, Yazilar, yumusat } from '../sessiz/kit';

export const S54_SURE = 24.0;
export const S54_FRAMES = Math.round(S54_SURE * FPS);
const SURE = S54_SURE;
const W = (2 * Math.PI) / SURE;
const DONGU = 21.6;
const dt = (t: number) => (t >= DONGU ? t - SURE : t);

const M: Mutfak = { zemin: 1430, tezgahY: 1150, tezgahX0: 560, tezgahX1: 1100 };
const X0 = 470;
const S = 0.95;
const L = 56; // telefon boyu
const TH = 11; // kalınlık
const SPOT_X = 680;
const C35 = Math.cos((35 * Math.PI) / 180);
const S35 = Math.sin((35 * Math.PI) / 180);
const KOSE_DX = (L / 2) * C35 - (TH / 2) * S35;
const KOSE_DY = (L / 2) * S35 + (TH / 2) * C35;
const KUTU_X = 590;
const KOVA_X = 240;

type P2 = [number, number];
const REST: P2 = [555, 1050];
const KUTU: P2 = [KUTU_X, M.tezgahY - 44];
const TUT: P2 = [655, 960]; // telefonu yüz hizasında, tezgâhın üstünde tutar
const YER: P2 = [SPOT_X - 4, M.tezgahY - 14];
const GOGUS: P2 = [600, 1010];
const WIND: P2 = [590, 1010];
const UST: P2 = [450, 830];
const CEP: P2 = [520, 1175];

const SAG: [number, P2][] = [
  [-2.4, REST], [-2.0, KUTU], [-1.85, KUTU], [-1.3, TUT],
  [0.8, TUT], [1.05, [650, 990]], [2.0, [640, 1000]], [2.3, YER], [2.45, YER], [2.9, TUT],
  [3.6, TUT], [3.85, [650, 990]], [9.1, [645, 1000]], [9.45, YER], [9.6, YER], [9.95, WIND], [10.15, UST], [10.4, [560, 1060]],
  [10.75, KUTU], [10.9, KUTU], [11.4, GOGUS], [12.6, GOGUS], [13.0, TUT],
  [13.2, TUT], [13.45, [650, 990]], [18.7, [645, 1000]], [19.0, YER], [19.15, YER], [19.5, GOGUS], [19.8, CEP], [20.05, CEP], [20.4, REST], [21.6, REST],
];
const elHedef = (t: number): P2 => [kf(t, SAG.map(([a, p]) => [a, p[0]])), kf(t, SAG.map(([a, p]) => [a, p[1]]))];
const KAYMA = [0.8, 3.6, 13.2]; // telefon elden kayar
const KILIF_T = 12.15;

const poz = (t0: number): Poz => {
  const t = dt(t0);
  let [hx, hy] = elHedef(t);
  // kaydırma (başparmak) hareketi
  const kay = (a: number, b: number) => (t > a && t < b ? Math.sin((t - a) * 9) * 4 * Math.min(1, (t - a) * 3, (b - t) * 3) : 0);
  hy += kay(-1.2, 0.8) + kay(2.9, 3.6) + kay(12.9, 13.2);
  const kolSag = ik(X0, M.zemin, S, hx, hy, 1);
  const kolSol: [number, number] = [12, 10];
  const base: Poz = { x: X0, y: M.zemin, s: S, kolSag, kolSol, golge: true, bakis: [1, 0.3] };
  if (t < -1.9) return { ...base, goz: 'mutlu', agiz: 'gulus', bakis: [1, 0.6] };
  if (t < 0.85) return { ...base, goz: 'acik', agiz: 'sirit', bakis: [1, 0.2], bas: 4 };
  if (t < 1.25) return { ...base, goz: 'sok', agiz: 'o', kas: 'kalkik', bakis: [1, 0.8] };
  if (t < 2.2) return { ...base, goz: 'mutlu', agiz: 'gulus', bakis: [1, 0.7] };
  if (t < 3.65) return { ...base, goz: 'acik', agiz: 'sirit', bakis: [1, 0.2], bas: 4 };
  if (t < 4.1) return { ...base, goz: 'sok', agiz: 'kocaman', kas: 'kalkik', bakis: [1, 0.8], egim: -4 };
  if (t < 9.2) return { ...base, goz: 'sikis', agiz: 'acik', kas: 'uzgun', bakis: [1, 0.8], bas: 6 };
  if (t < 10.4) return { ...base, goz: 'yari', agiz: 'eksi', kas: 'uzgun', bakis: t > 9.9 ? [-0.6, -0.4] : [1, 0.7] };
  if (t < 11.4) return { ...base, goz: 'acik', agiz: 'duz', kas: 'kalkik', bakis: [1, 0.6] };
  if (t < 13.25) return { ...base, goz: 'goz-kirp', agiz: 'sirit', bakis: [1, 0.3], bas: 4 };
  if (t < 13.7) return { ...base, goz: 'sok', agiz: 'kocaman', kas: 'kalkik', bakis: [1, 0.8], egim: -4 };
  if (t < 18.7) return { ...base, goz: 'acik', agiz: 'o', kas: 'kalkik', bakis: [1, 0.8], bas: 6 };
  if (t < 19.6) return { ...base, goz: 'mutlu', agiz: 'kocaman', bakis: [1, 0.6] };
  return { ...base, goz: 'mutlu', agiz: 'gulus', bakis: [-0.3, 0.2], bas: Math.sin(t * 6) * 3 };
};
const pozY = yumusat(poz, SURE);

/* ---------------- telefon durumu ---------------- */

type Yer = 'el' | 'dusus' | 'tezgah' | 'ucus' | 'yok';
type TD = { x: number; y: number; r: number; yer: Yer; catlak: number; kilif: number };
const EL_R = -80;
const elTel = (p: Poz, catlak: number, kilif: number, r = EL_R): TD => {
  const [hx, hy] = elKonum(p);
  return { x: hx + 6, y: hy - 16, r, yer: 'el', catlak, kilif };
};
/** Düşüş: ts anında elden kayar, ti'de tezgâha çarpar. kose: köşe mi? */
const DUS = 0.36;
const dusus = (tm: number, ts: number, kose: boolean, kilif: number, catlak: number): TD => {
  const [hx, hy] = elKonum(pozY(ts));
  const x0 = hx + 6;
  const y0 = hy - 16;
  const ti = ts + DUS;
  const rC = kose ? -145 : -180;
  const lowC = kose ? KOSE_DY + kilif * 3 : TH / 2 + kilif * 1.5;
  const yRest = M.tezgahY - TH / 2 - kilif * 1.5;
  if (tm < ti) {
    const u = lin(tm, ts, ti);
    return { x: x0 + (SPOT_X - x0) * u, y: y0 + (M.tezgahY - lowC - y0) * u * u, r: EL_R + (rC - EL_R) * io(u), yer: 'dusus', catlak: 0, kilif };
  }
  if (!kose) {
    const d = tm - ti;
    const b = d < 0.3 ? Math.sin((d / 0.3) * Math.PI) * 9 * Math.exp(-d * 4) : 0;
    return { x: SPOT_X, y: yRest - b, r: -180, yer: 'tezgah', catlak: 0, kilif };
  }
  // köşeye çarpma, sonra yatma
  const u = io(lin(tm, ti, ti + 0.2));
  return { x: SPOT_X - 4 * u, y: M.tezgahY - lowC + (lowC - (M.tezgahY - yRest)) * u, r: rC + (-180 - rC) * u, yer: 'tezgah', catlak: catlak * lin(tm, ti, ti + 0.12), kilif };
};

// yavaş çekim tekrarlar: [a, b] aralığında zaman ts-0.05 .. ti+0.25 yavaşça oynar
const TEKRAR: { a: number; i: number; b: number; ts: number; kose: boolean; kilif: number; catlak: number }[] = [
  { a: 4.5, i: 6.4, b: 8.6, ts: 3.6, kose: true, kilif: 0, catlak: 1 },
  { a: 14.1, i: 16.0, b: 18.2, ts: 13.2, kose: true, kilif: 1, catlak: 0 },
];
const tekrarZaman = (t: number, r: (typeof TEKRAR)[number]) =>
  kf(t, [[r.a, r.ts + 0.16], [r.i, r.ts + DUS], [r.i + 0.5, r.ts + DUS + 0.06], [r.b - 0.3, r.ts + DUS + 0.3]]);

const telefon = (t0: number, p: Poz): TD => {
  const t = dt(t0);
  const yok: TD = { x: 0, y: 0, r: 0, yer: 'yok', catlak: 0, kilif: 0 };
  if (t < -1.85) return yok;
  if (t < KAYMA[0]) return elTel(p, 0, 0);
  if (t < 2.35) return dusus(t, KAYMA[0], false, 0, 0);
  if (t < 2.5) return { x: SPOT_X, y: M.tezgahY - TH / 2, r: -180, yer: 'tezgah', catlak: 0, kilif: 0 };
  if (t < KAYMA[1]) {
    const u = io(lin(t, 2.45, 2.85));
    return { ...elTel(p, 0, 0), r: -180 + (EL_R + 180) * u };
  }
  for (const r of TEKRAR) if (t >= r.a && t < r.b) return dusus(tekrarZaman(t, r), r.ts, r.kose, r.kilif, r.catlak);
  if (t < 9.5) return dusus(t < 4.5 ? t : KAYMA[1] + 2, KAYMA[1], true, 0, 1);
  if (t < 10.15) return { ...elTel(p, 1, 0), r: -180 + 60 * io(lin(t, 9.5, 9.9)) };
  if (t < 10.6) {
    const u = lin(t, 10.15, 10.6);
    const [sx, sy] = elKonum(pozY(10.15));
    return { x: sx + (KOVA_X - sx) * u, y: sy + (M.zemin - 120 - sy) * u - 4 * 220 * u * (1 - u), r: -120 - 700 * u, yer: 'ucus', catlak: 1, kilif: 0 };
  }
  if (t < 10.9) return yok;
  if (t < KAYMA[2]) {
    const kil = lin(t, KILIF_T - 0.15, KILIF_T);
    return elTel(p, 0, kil, t < 11.4 ? EL_R : t < 12.6 ? -10 : -10 + (EL_R + 10) * io(lin(t, 12.6, 13.0)));
  }
  if (t < 19.1) return dusus(t < 14.1 ? t : KAYMA[2] + 2, KAYMA[2], true, 1, 0);
  if (t < 19.95) return { ...elTel(p, 0, 1), r: -180 + 100 * io(lin(t, 19.1, 19.5)) };
  return yok;
};

/* ---------------- çizim ---------------- */

const CATLAK = Array.from({ length: 9 }, (_, i) => {
  const a = -8 + i * 11 + (rnd(i + 3) - 0.5) * 6;
  const n = 4;
  const pts: P2[] = [[0, 0]];
  let x = 0;
  let y = 0;
  const len = 10 + rnd(i + 1) * 30;
  for (let k = 1; k <= n; k++) {
    const aa = ((a + (rnd(i * 7 + k) - 0.5) * 30) * Math.PI) / 180;
    x += Math.cos(aa) * (len / n);
    y += Math.sin(aa) * (len / n) * 0.35;
    pts.push([x, y]);
  }
  return pts;
});

/** Telefon: merkez (0,0), yerel x uzun eksen, -y cam yüzü. */
const Telefon: React.FC<{ d: TD; z: number; ezik?: number }> = ({ d, z, ezik = 0 }) => {
  if (d.yer === 'yok') return null;
  const w = L / 2;
  const h = TH / 2;
  const k = d.kilif;
  const lw = 1.6 + Math.min(z, 4) * 0.15;
  return (
    <g transform={`translate(${d.x} ${d.y}) rotate(${d.r})`}>
      {/* kılıf gövdesi */}
      {k > 0 && (
        <g opacity={k} transform={`scale(${1 + (1 - k) * 0.4})`}>
          <rect x={-w - 2} y={-h - 1} width={L + 4} height={TH + 2.5} rx={3} fill="#2E3446" stroke={INK} strokeWidth={lw} />
        </g>
      )}
      <rect x={-w} y={-h} width={L} height={TH} rx={2.2} fill="#3B4258" stroke={INK} strokeWidth={lw} />
      <rect x={-w + 1} y={h - 3} width={L - 2} height={2} rx={1} fill="#566079" />
      {/* cam */}
      <rect x={-w + 0.6} y={-h} width={L - 1.2} height={3.2} rx={1.4} fill="#7FC8FF" stroke={INK} strokeWidth={lw * 0.6} />
      <rect x={-w + 4} y={-h + 0.6} width={10} height={0.9} rx={0.45} fill="#fff" opacity={0.8} />
      {/* çatlaklar: sol cam köşesinden (-w, -h) */}
      {d.catlak > 0 && (
        <g transform={`translate(${-w + 0.5} ${-h + 0.5})`}>
          {CATLAK.map((pts, i) => {
            const n = Math.max(1, Math.round(pts.length * d.catlak));
            const pp = pts.slice(0, n + 1);
            return <polyline key={i} points={pp.map(([x, y]) => `${x},${Math.min(y, TH - 1)}`).join(' ')} fill="none" stroke="#fff" strokeWidth={0.55} strokeLinejoin="round" />;
          })}
          <circle cx={0} cy={0} r={2.2 * d.catlak} fill="#fff" opacity={0.85} />
        </g>
      )}
      {/* bumper köşeler */}
      {k > 0 &&
        [-1, 1].map((sx) =>
          [-1, 1].map((sy) => (
            <ellipse key={`${sx}${sy}`} cx={sx * (w + 1.2)} cy={sy * (h + 0.6)} rx={4.6 * (sx === -1 && sy === -1 ? 1 + ezik * 0.35 : 1)} ry={4.2 * (sx === -1 && sy === -1 ? 1 - ezik * 0.45 : 1)} fill="#FF8A3D" stroke={INK} strokeWidth={lw * 0.8} opacity={k} />
          )),
        )}
    </g>
  );
};

/** Darbe gösterimi (yakın plan). */
const Darbe: React.FC<{ x: number; y: number; t: number; ti: number; yay: boolean; o: number }> = ({ x, y, t, ti, yay, o }) => {
  if (o <= 0.01) return null;
  const d = t - ti;
  const on = lin(d, -0.5, -0.05);
  const art = d > 0 ? Math.exp(-d * 1.4) : on;
  if (!yay) {
    return (
      <g opacity={o}>
        <g opacity={art}>
          <path d={`M${x} ${y + 30} L${x} ${y + 6}`} stroke="#FF4A3A" strokeWidth={4} strokeLinecap="round" />
          <path d={`M${x - 5} ${y + 11} L${x} ${y + 3} L${x + 5} ${y + 11}`} fill="#FF4A3A" stroke="#FF4A3A" strokeWidth={2} strokeLinejoin="round" />
        </g>
        {d > 0 && d < 1.2 && (
          <g>
            <circle cx={x} cy={y} r={3 + d * 26} fill="none" stroke="#FF4A3A" strokeWidth={1.4} opacity={1 - d / 1.2} />
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2;
              const r1 = 3 + d * 6;
              const r2 = 7 + d * 14;
              return <path key={i} d={`M${x + Math.cos(a) * r1} ${y + Math.sin(a) * r1} L${x + Math.cos(a) * r2} ${y + Math.sin(a) * r2}`} stroke="#FFD24A" strokeWidth={1.2} strokeLinecap="round" opacity={1 - d / 1.2} />;
            })}
          </g>
        )}
      </g>
    );
  }
  return (
    <g opacity={o}>
      {[-12, -6, 0, 6, 12].map((dx, i) => (
        <g key={i} opacity={art * 0.9}>
          <path d={`M${x + dx} ${y + 22} L${x + dx} ${y + 8}`} stroke="#3FCB6B" strokeWidth={1.8} strokeLinecap="round" />
          <path d={`M${x + dx - 2.5} ${y + 11} L${x + dx} ${y + 6.5} L${x + dx + 2.5} ${y + 11}`} fill="none" stroke="#3FCB6B" strokeWidth={1.4} strokeLinejoin="round" />
        </g>
      ))}
      {d > 0 && d < 1.5 && <ellipse cx={x} cy={y} rx={6 + d * 22} ry={2 + d * 7} fill="none" stroke="#3FCB6B" strokeWidth={1.2} opacity={1 - d / 1.5} />}
    </g>
  );
};

const PhoneKutu: React.FC = () => (
  <g>
    <rect x={KUTU_X - 40} y={M.tezgahY - 30} width={80} height={30} rx={3} fill="#E9EDF5" stroke={INK} strokeWidth={2.5} />
    <rect x={KUTU_X - 40} y={M.tezgahY - 36} width={80} height={8} rx={2} fill="#C9CED8" stroke={INK} strokeWidth={2} />
    <rect x={KUTU_X - 10} y={M.tezgahY - 24} width={8} height={16} rx={2} fill="#3B4258" />
    <text x={KUTU_X + 14} y={M.tezgahY - 11} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={9} fill="#3B4258">PHONE</text>
  </g>
);
const KovaArka: React.FC = () => <ellipse cx={KOVA_X} cy={M.zemin - 150} rx={58} ry={12} fill="#1E2230" stroke={INK} strokeWidth={4} />;
const KovaOn: React.FC = () => (
  <g>
    <path d={`M${KOVA_X - 58} ${M.zemin - 150} L${KOVA_X - 48} ${M.zemin} H${KOVA_X + 48} L${KOVA_X + 58} ${M.zemin - 150} Z`} fill="#4A5068" stroke={INK} strokeWidth={4} />
    {[-24, 0, 24].map((dx, i) => (
      <path key={i} d={`M${KOVA_X + dx} ${M.zemin - 135} v120`} stroke="#353A50" strokeWidth={5} strokeLinecap="round" />
    ))}
    <ellipse cx={KOVA_X} cy={M.zemin + 2} rx={60} ry={8} fill="#000" opacity={0.25} />
  </g>
);

/* ---------------- kamera ---------------- */

const DARBE_X = SPOT_X + KOSE_DX;
const DARBE_Y = M.tezgahY;
const K1 = yakin(DARBE_X - 6, DARBE_Y - 22, 8.5);
const K2 = yakin(DARBE_X - 4, DARBE_Y - 14, 10.5);
const kamera = (t: number) =>
  kameraYol(t, [
    [4.2, 4.8, GENIS, K1],
    [4.8, 8.3, K1, K2],
    [8.3, 8.9, K2, GENIS],
    [13.8, 14.4, GENIS, K1],
    [14.4, 17.9, K1, K2],
    [17.9, 18.5, K2, GENIS],
  ]);

/* ---------------- sahne ---------------- */

const Sahne: React.FC<{ t: number }> = ({ t }) => {
  const k = kamera(t);
  const p = pozY(t);
  const tt = dt(t);
  const d = telefon(t, p);
  const yakinlik = lin(k.z, 2.2, 6);
  const [ezx, ezy] = ezilme(tt, [[0.95, 0.4], [3.75, 0.6], [13.35, 0.6]]);
  const tek = TEKRAR.find((r) => tt >= r.a - 0.3 && tt < r.b + 0.3);
  const tm = tek ? tekrarZaman(tt, tek) : 0;
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ display: 'block', background: '#0B0D16' }}>
      <SDefs />
      <g transform={kamTransform(k)}>
        <MutfakArka t={t} W={W} m={M} />
        <KovaArka />
        {d.yer === 'ucus' && <Telefon d={d} z={k.z} />}
        <KovaOn />
        <Tezgah m={M} />
        <PhoneKutu />
        <g transform={`translate(${p.x} ${p.y}) scale(${ezx} ${ezy}) translate(${-p.x} ${-p.y})`}>
          <Cizgi {...p} />
        </g>
        {/* ekran ışığı yüze vuruyor */}
        {d.yer === 'el' && Math.abs(d.r - EL_R) < 30 && (() => {
          const [bx, by] = basKonum(p);
          const o = (1 - Math.abs(d.r - EL_R) / 30) * (0.55 + Math.sin(W * 31 * t) * 0.08);
          return (
            <g opacity={o}>
              <defs>
                <radialGradient id="ekran-isik" cx="0.5" cy="0.5" r="0.5">
                  <stop offset="0" stopColor="#8FD3FF" stopOpacity={0.55} />
                  <stop offset="1" stopColor="#8FD3FF" stopOpacity={0} />
                </radialGradient>
              </defs>
              <circle cx={bx + 40} cy={by + 10} r={70} fill="url(#ekran-isik)" />
              <path d={`M${d.x - 8} ${d.y - 18} L${bx + 34} ${by - 14} L${bx + 34} ${by + 30} L${d.x - 8} ${d.y + 18} Z`} fill="#8FD3FF" opacity={0.12} />
            </g>
          );
        })()}
        <rect x={-500} y={-200} width={2200} height={2400} fill="#05060C" opacity={yakinlik * 0.5} />
        {(d.yer === 'tezgah' || d.yer === 'dusus') && d.y > M.tezgahY - 60 && (
          <ellipse cx={SPOT_X} cy={M.tezgahY + 1} rx={(L / 2) * lin(d.y, M.tezgahY - 60, M.tezgahY - 5)} ry={2.2} fill="#000" opacity={0.3} />
        )}
        {d.yer !== 'ucus' && <Telefon d={d} z={k.z} ezik={tek && tek.kilif > 0 ? Math.max(0, 1 - Math.abs(tt - tek.i) / 0.45) : 0} />}
        {d.yer === 'el' && <circle cx={elKonum(p)[0]} cy={elKonum(p)[1]} r={15 * S} fill={HEAD} />}
        {/* düz düşüş: kuvvet tüm cama yayılır */}
        {tt > 1.15 && tt < 2.0 && (
          <g opacity={1 - lin(tt, 1.5, 2.0)}>
            {[-18, -9, 0, 9, 18].map((dx, i) => (
              <path key={i} d={`M${SPOT_X + dx} ${M.tezgahY + 14} v-10`} stroke="#3FCB6B" strokeWidth={2} strokeLinecap="round" />
            ))}
          </g>
        )}
        {tek && <Darbe x={DARBE_X - 2} y={DARBE_Y} t={tm} ti={tek.ts + DUS} yay={tek.kilif > 0} o={yakinlik} />}
        {/* cam kırıkları (yavaş çekimde) */}
        {tek && tek.kilif === 0 && tt > tek.i && tt < tek.i + 1.6 &&
          Array.from({ length: 14 }, (_, i) => {
            const u = tt - tek.i;
            const a = (-160 + rnd(i + 2) * 140) * (Math.PI / 180);
            const v = 14 + rnd(i + 5) * 22;
            const x = DARBE_X - 2 + Math.cos(a) * v * u;
            const y = DARBE_Y - 2 + Math.sin(a) * v * u + 14 * u * u;
            const r = rnd(i + 9) * 360 + u * 300;
            const k = 0.8 + rnd(i + 11) * 1.2;
            return <path key={`ks${i}`} d={`M0 ${-k} L${k} ${k} L${-k} ${k * 0.6} Z`} transform={`translate(${x} ${Math.min(DARBE_Y - 0.5, y)}) rotate(${r})`} fill="#CFEFFF" stroke="#fff" strokeWidth={0.2} opacity={(1 - u / 1.6) * yakinlik} />;
          })}
        {/* çarpma flaşı */}
        {tek && Math.abs(tt - tek.i) < 0.25 && <circle cx={DARBE_X - 2} cy={DARBE_Y - 2} r={6 + (tt - tek.i + 0.25) * 20} fill={tek.kilif ? '#BFFFD0' : '#FFFFFF'} opacity={(1 - Math.abs(tt - tek.i) / 0.25) * 0.55 * yakinlik} />}
      </g>
      <rect width={1080} height={1920} fill="url(#s-vig)" opacity={0.55} />
      {tek && (
        <g opacity={lin(tt, tek.a, tek.a + 0.2) * (1 - lin(tt, tek.b - 0.3, tek.b))}>
          <rect x={790} y={470} width={200} height={56} rx={14} fill="#E8413A" />
          <text x={890} y={510} textAnchor="middle" fontFamily={fontDuz} fontWeight={800} fontSize={30} fill="#fff">◀◀ SLOW-MO</text>
        </g>
      )}
      <Olcer
        t={t}
        o={tek ? lin(tt, tek.a + 0.3, tek.a + 0.6) * (1 - lin(tt, tek.b - 0.3, tek.b)) : 0}
        v={tek ? (tek.kilif > 0 ? 0.04 + 0.22 * Math.min(1, Math.max(0, lin(tm, tek.ts + DUS - 0.01, tek.ts + DUS + 0.03) * (1 - lin(tm, tek.ts + DUS + 0.1, tek.ts + DUS + 0.3) * 0.7))) : 0.04 + 0.94 * lin(tm, tek.ts + DUS - 0.01, tek.ts + DUS + 0.02)) : 0}
        etiket="PRESSURE ON THE GLASS"
        renk={tek && tek.kilif > 0 ? '#3FCB6B' : '#FF5A4A'}
      />
      {tt > 7.5 && tt < 8.3 && (
        <g transform={`translate(860 680) scale(${pop(tt, 7.5) * 0.6 * (1 - lin(tt, 8.1, 8.3))})`}>
          <Carpi x={0} y={0} />
        </g>
      )}
      {tt > 17.1 && tt < 17.9 && (
        <g transform={`translate(860 680) scale(${pop(tt, 17.1) * 0.6 * (1 - lin(tt, 17.7, 17.9))})`}>
          <Onay x={0} y={0} />
        </g>
      )}
      {tt > 1.5 && tt < 2.3 && (
        <g transform={`translate(${720} ${780}) scale(${pop(tt, 1.5) * 0.4 * (1 - lin(tt, 2.1, 2.3))})`}>
          <Onay x={0} y={0} />
        </g>
      )}
    </svg>
  );
};

const YAZILAR: [number, number, string][] = [
  [-0.6, 1.15, 'Drop 1: flat on the screen...'],
  [1.15, 2.8, 'Not a scratch.'],
  [3.0, 4.5, 'Drop 2: on a corner...'],
  [4.8, 6.4, 'Same phone. Same height.'],
  [6.4, 8.6, 'All force on one tiny point.'],
  [8.8, 10.4, 'Cracked.'],
  [11.4, 13.2, 'Now with bumper corners...'],
  [14.4, 16.0, 'Same corner drop.'],
  [16.0, 18.2, 'The bumper spreads the hit.'],
  [18.6, 20.4, 'Screen saved!'],
];

export const S54: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      <Sahne t={t} />
      <Yazilar t={t} sure={SURE} liste={YAZILAR} />
    </AbsoluteFill>
  );
};
