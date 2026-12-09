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
import { arkaOlcek, CizgiArka, popo, PopoYan } from '../sessiz/komedi';
import {
  Alev, Dr, elKonum, Kam, ezilme, Fiskirma, GENIS, ik, io, IsiDalga, kamTransform, kameraYol, kf, lin, MutfakArka, Mutfak, Olcer, Poz, SahneEtiket, Tezgah, yakin, Yazilar, yumusat,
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
const ARKA_S51: [number, number, boolean, number?][] = [[-2.2, 1.06, true, 0.07], [6.95, 8.75, false]];
const VURUS_S51: [number, number][] = [[-2.12, 0.1], [0.9, 0.16], [1.33, 0.14], [7.03, 0.1], [7.3, 0.07], [18.45, 0.06], [19.05, 0.05]];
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
      <defs>
        <radialGradient id="bl-hava" cx="0.34" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FF8A7C" />
          <stop offset="0.45" stopColor="#E8413A" />
          <stop offset="1" stopColor="#9E1F1A" />
        </radialGradient>
        <radialGradient id="bl-su" cx="0.34" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#8FD0FF" />
          <stop offset="0.5" stopColor="#3A8FE0" />
          <stop offset="1" stopColor="#1C4F96" />
        </radialGradient>
      </defs>
      {/* boyun + düğüm */}
      <path d={`M-3 4 Q0 ${8 + 4} -5 ${10} L5 10 Q0 12 3 4 Z`} fill={su ? '#2E78C8' : '#C8302A'} stroke={INK} strokeWidth={1.4} />
      <path d={`M0 0 L-4.5 7 Q0 9 4.5 7 Z`} fill={su ? '#2E78C8' : '#C8302A'} stroke={INK} strokeWidth={1.6} />
      <ellipse cx={0} cy={1.5} rx={2.6} ry={1.4} fill="#fff" opacity={0.35} />
      {su ? (
        <path d={`M0 8 C${rx * 0.9} ${8 + ry * 0.2} ${rx * 1.08} ${cy + ry * 0.9} 0 ${cy + ry} C${-rx * 1.08} ${cy + ry * 0.9} ${-rx * 0.9} ${8 + ry * 0.2} 0 8 Z`} fill="url(#bl-su)" fillOpacity={0.7 + 0.2 * (1 - xr)} stroke={INK} strokeWidth={2.2} />
      ) : (
        <g>
          <path d={`M0 8 C${rx * 0.35} 8 ${rx} ${cy - ry * 0.75} ${rx} ${cy} C${rx} ${cy + ry * 0.62} ${rx * 0.52} ${cy + ry} 0 ${cy + ry} C${-rx * 0.52} ${cy + ry} ${-rx} ${cy + ry * 0.62} ${-rx} ${cy} C${-rx} ${cy - ry * 0.75} ${-rx * 0.35} 8 0 8 Z`} fill="url(#bl-hava)" stroke={INK} strokeWidth={2.2} />
          {/* lastik gerilme çizgileri + kenar yansıması */}
          <path d={`M${rx * 0.55} ${cy - ry * 0.55} Q${rx * 0.85} ${cy} ${rx * 0.6} ${cy + ry * 0.6}`} stroke="#FFB3A8" strokeWidth={1.6} fill="none" opacity={0.45} />
          <path d={`M${-rx * 0.15} ${12} Q${-rx * 0.05} ${cy - ry * 0.5} ${-rx * 0.2} ${cy - ry * 0.2}`} stroke="#7A1410" strokeWidth={1.2} fill="none" opacity={0.35} />
          <path d={`M${-rx * 0.9} ${cy + ry * 0.1} Q${-rx * 0.8} ${cy + ry * 0.7} ${-rx * 0.2} ${cy + ry * 0.95}`} stroke="#FFD3B0" strokeWidth={2} fill="none" opacity={0.25 + 0.5 * sicak} />
          {/* ısınan noktada lastik incelir: açık renk leke büyür */}
          {sicak > 0.02 && <ellipse cx={0} cy={cy + ry - 6} rx={rx * 0.36 * sicak + 2} ry={9 * sicak + 1} fill="#FFC2B0" opacity={0.6 * sicak} />}
        </g>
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

/** Gelişmiş patlama (S-51K): yırtılma karesi, flaş, şok dalgası, hız çizgileri, kıvrılan lastik parçaları tezgaha düşer, hava pufu. */
const PARCA = Array.from({ length: 9 }, (_, i) => ({
  a: -Math.PI / 2 + (i / 9 - 0.5) * Math.PI * 1.9 + (rnd(i + 11) - 0.5) * 0.4,
  v: 420 + rnd(i + 21) * 520,
  w: 16 + rnd(i + 31) * 16,
  don: (rnd(i + 41) - 0.5) * 1800,
  k: rnd(i + 51),
}));
const PatlamaY: React.FC<{ x: number; y: number; t: number; ts: number; yavas?: number }> = ({ x, y, t, ts, yavas = 1 }) => {
  const d = (t - ts) / yavas;
  if (d < -0.02 || d > 2.2) return null;
  const zeminY = M.tezgahY - 3;
  return (
    <g>
      {/* yırtılma: balonun kenarı tırtıklı açılır (ilk ~2 kare) */}
      {d < 0.07 && (
        <path
          d={Array.from({ length: 22 }, (_, i) => {
            const a = (i / 22) * Math.PI * 2;
            const r = (i % 2 ? 0.62 : 1.08) * (1 + d * 6);
            return `${i ? 'L' : 'M'}${x + Math.cos(a) * B.rx * r} ${y + Math.sin(a) * B.ry * r}`;
          }).join(' ') + ' Z'}
          fill="#E8413A"
          stroke={INK}
          strokeWidth={2.4}
          opacity={1 - d / 0.07}
        />
      )}
      {/* flaş */}
      {d < 0.14 && <circle cx={x} cy={y} r={70 + d * 500} fill="#FFF8E6" opacity={0.95 * (1 - d / 0.14)} />}
      {/* şok dalgası (iki halka) */}
      {[0, 0.05].map((g, i) => {
        const e = d - g;
        if (e < 0 || e > 0.32) return null;
        return <circle key={`h${i}`} cx={x} cy={y} r={40 + e * 1100} fill="none" stroke="#FFF4DC" strokeWidth={(i ? 4 : 9) * (1 - e / 0.32)} opacity={0.9} />;
      })}
      {/* hız çizgileri */}
      {d < 0.18 &&
        Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2 + 0.2;
          const r0 = 60 + d * 700;
          return <path key={`c${i}`} d={`M${x + Math.cos(a) * r0} ${y + Math.sin(a) * r0} l${Math.cos(a) * 46} ${Math.sin(a) * 46}`} stroke={i % 2 ? '#FFD54A' : '#FFF4DC'} strokeWidth={6} strokeLinecap="round" opacity={1 - d / 0.18} />;
        })}
      {/* hava pufu */}
      {d < 0.7 &&
        [0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2 + 0.5;
          const u = d / 0.7;
          return <circle key={`p${i}`} cx={x + Math.cos(a) * 70 * Math.sqrt(u)} cy={y + Math.sin(a) * 60 * Math.sqrt(u) - 30 * u} r={18 + 30 * u} fill="#D9DCE6" opacity={0.35 * (1 - u)} />;
        })}
      {/* lastik parçaları: kıvrılarak uçar, sürtünmeyle yavaşlar, tezgaha düşüp kalır */}
      {d > 0.01 &&
        PARCA.map((q, i) => {
          const e = d - 0.01;
          const drag = 4.5;
          const sx = Math.cos(q.a) * q.v;
          const sy = Math.sin(q.a) * q.v;
          const f = (1 - Math.exp(-drag * e)) / drag;
          let px = x + sx * f;
          let py = y + sy * f + 900 * (e - f) / drag * 1.0 + 300 * e * e;
          let r = q.don * f;
          let yat = false;
          if (py > zeminY && Math.abs(px - (M.tezgahX0 + M.tezgahX1) / 2) < (M.tezgahX1 - M.tezgahX0) / 2) {
            py = zeminY;
            r = q.k > 0.5 ? 8 : -8;
            yat = true;
          }
          if (py > M.zemin - 4) {
            py = M.zemin - 4;
            yat = true;
          }
          const o = 1 - lin(d, 1.7, 2.2);
          const kiv = yat ? 0.25 : 0.6 + 0.4 * Math.sin(e * 22 + i);
          return (
            <g key={`r${i}`} transform={`translate(${px} ${py}) rotate(${r}) scale(${q.w / 20} ${(q.w / 20) * (yat ? 0.6 : 1)})`} opacity={o}>
              <path d={`M-20 0 Q0 ${-18 * kiv} 20 0 Q4 ${-6 * kiv} -6 ${4 + 4 * kiv} Q-14 6 -20 0 Z`} fill="#E8413A" stroke={INK} strokeWidth={2.2} />
              <path d={`M-12 -2 Q0 ${-10 * kiv} 10 -3`} stroke="#FF8A7A" strokeWidth={2} fill="none" strokeLinecap="round" />
            </g>
          );
        })}
          </g>
  );
};

/** Elde kalan düğüm + yırtık lastik parçası. */
const Kalinti: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(t * 9) * 14 * Math.exp(-(t % 30) * 0)})`}>
    <path d="M0 0 L-5 8 H5 Z" fill="#E8413A" stroke={INK} strokeWidth={1.8} />
    <path d={`M-4 8 Q-14 22 -6 34 Q0 26 2 20 Q8 30 12 24 Q6 16 4 8 Z`} fill="#E8413A" stroke={INK} strokeWidth={1.8} />
  </g>
);

/** Patlama parçaları (eski). */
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

const Mum: React.FC<{ t: number; itme?: number }> = ({ t, itme = 0 }) => (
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
    <Alev x={MUM_X} y={ALEV_Y - 6} t={t} W={W} s={0.5 * (1 - 0.35 * itme)} egik={itme * 35} />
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
const ORTA: Kam = { z: 2.2, F: [560, 1120], S: [540, 1060] };
const ORTA2: Kam = { z: 2.3, F: [565, 1110], S: [540, 1060] };
const kamera = (t: number) =>
  kameraYol(t, [
    [-1.6, -1.0, GENIS, ORTA],
    [-1.0, 0.9, ORTA, ORTA2],
    [0.9, 1.4, ORTA2, GENIS],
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
  const zU = lin(tt, 0.92, 1.32);
  const zipla = tt > 0.92 && tt < 1.32 ? -85 * Math.sin(Math.PI * zU) : 0;
  const p: Poz = { ...p0, y: p0.y + zipla, bacak: tt > 0.92 && tt < 1.32 ? 18 * Math.sin(Math.PI * zU) : p0.bacak, bas: (p0.bas ?? 0) + silke(tt) };
  const sars = tt > 0.9 && tt < 1.3 ? Math.exp(-(tt - 0.9) * 9) : 0;
  const d = balon(t, p);
  const ao = arkaOlcek(tt, ARKA_S51);
  // popo: göründüğünde zıplar, musluk açılınca (7.3) bir daha titrer
  const pp0 = popo(tt, ao.a0, false);
  const yakinlik = lin(k.z, 2.2, 6);
  const xr = lin(k.z, 3.5, 6.5);
  const [ezx, ezy] = ezilme(tt, [[1.33, 1.3], [11.0, 0.6], [17.4, 0.5]]);
  const sicakHava = io(lin(tt, -0.2, 0.88));
  const replay = tt > 2.5 && tt < 6.0;
  const ru = lin(tt, 3.0, 5.5);
  const is = lin(tt, 10.0, 16.5);
  const akis = io(lin(tt, 7.2, 7.35)) * (1 - io(lin(tt, 8.45, 8.6)));
  const kovaSu = tt > 19.0 && tt < 19.8;
  const [bx, by] = [TUT[0], TUT[1] + 6 + B.ry * 2];
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ display: 'block', background: '#0B0D16' }}>
      <SDefs />
      <g transform={`translate(${sars * 14 * Math.sin(tt * 90)} ${sars * 10 * Math.cos(tt * 77)}) ${kamTransform(k)}`}>
        <MutfakArka t={t} W={W} m={M} />
        <Kova on={false} />
        {d.ucus && <Balon d={d} xr={0} sicak={0} t={t} is={is} />}
        <Kova on />
        {kovaSu && <Fiskirma x={KOVA_X} y={M.zemin - 140} t={tt} ts={19.0} n={14} s={0.5} />}
        <Tezgah m={M} />
        <Lavabo akis={akis} t={t} />
        <Mum t={t} itme={tt > 0.9 && tt < 1.8 ? Math.exp(-(tt - 0.9) * 5) * (0.6 + 0.4 * Math.cos((tt - 0.9) * 25)) : tt > 5.5 && tt < 7 ? Math.exp(-(tt - 5.5) * 2.5) * 0.8 : 0} />
        {ao.yan > 0.001 && (
          <g transform={`translate(${p.x} ${p.y}) scale(${ezx * ao.yan} ${ezy}) translate(${-p.x} ${-p.y})`}>
            <Cizgi {...p} kalcaEk={<PopoYan t={tt} vurus={VURUS_S51} adim={(tt > 6.6 && tt < 7.0) || (tt > 8.8 && tt < 9.3) ? 0.05 * Math.sin(tt * 2 * Math.PI * 3.6) : 0} />} />
          </g>
        )}
        {ao.arka > 0.001 && <CizgiArka x={p.x} y={p.y} s={S} sx={-ao.arka} el={elKonum(p)} kalca={pp0.kalca} sal={pp0.sal} salGec={pp0.salGec} don={ao.don} t={tt} vurus={VURUS_S51} titresim={io(lin(tt, 7.85, 7.9)) * (1 - io(lin(tt, 8.3, 8.4)))} />}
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
              {tt < 5.5 && <Balon d={{ x: TUT[0] + Math.sin(tt * 120) * 2 * lin(tt, 5.0, 5.48), y: TUT[1], r: 0, tur: 'hava', boy: Math.min(1, 0.2 + 0.8 * io(lin(tt, 2.5, 2.62))) + 0.05 * lin(tt, 5.0, 5.48) }} xr={xr} sicak={ru} t={t} is={0} />}
              <circle cx={TUT[0]} cy={TUT[1]} r={15 * S} fill={HEAD} opacity={tt < 5.5 ? 1 : 0} />
            </g>
          </g>
        ) : (
          !d.ucus && (
            <g>
              <Balon d={d.tur === 'hava' && tt > 0.5 && tt < 0.9 ? { ...d, x: d.x + Math.sin(tt * 120) * 2.5 * lin(tt, 0.5, 0.88), boy: 1 + 0.06 * lin(tt, 0.5, 0.88) } : d} xr={d.tur === 'su' && tt > 11 && tt < 17 ? xr : 0} sicak={d.tur === 'hava' && tt < 0.9 ? sicakHava : 0} t={t} is={d.tur === 'su' ? is : 0} />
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
        {tt < 2.2 && <PatlamaY x={TUT[0]} y={TUT[1] + 6 + B.ry} t={tt} ts={0.9} />}
        {/* geri sarma: parçalar balona geri uçar */}
        {tt >= 2.2 && tt < 2.5 && <PatlamaY x={TUT[0]} y={TUT[1] + 6 + B.ry} t={0.92 + (2.5 - tt) * 4.3} ts={0.9} />}
        {tt < 6.0 && <PatlamaY x={TUT[0]} y={TUT[1] + 6 + B.ry} t={tt} ts={5.5} yavas={2.2} />}
        {tt > 0.9 && tt < 2.4 && <Kalinti x={elKonum(p)[0]} y={elKonum(p)[1]} t={tt} />}
        <g opacity={1 - yakinlik}>
          <SahneEtiket x={MUM_X} y={M.tezgahY + 46} s="" />
        </g>
      </g>
      <rect width={1080} height={1920} fill="url(#s-vig)" opacity={0.55} />
      {/* geri sarma efekti: tarama çizgileri, renk kayması, büyük ◀◀ */}
      {tt > 2.15 && tt < 2.85 && (() => {
        const o = lin(tt, 2.15, 2.25) * (1 - lin(tt, 2.7, 2.85));
        const fr = Math.floor(tt * 30);
        return (
          <g opacity={o}>
            <rect width={1080} height={1920} fill="#3A2A6A" opacity={0.25} />
            {Array.from({ length: 9 }, (_, i) => {
              const yy = (rnd(fr * 13 + i) * 1920) | 0;
              return <rect key={i} x={0} y={yy} width={1080} height={4 + rnd(fr + i * 7) * 16} fill="#fff" opacity={0.12 + rnd(fr * 3 + i) * 0.2} />;
            })}
            <g transform={`translate(540 960) scale(${1 + 0.06 * Math.sin(tt * 40)})`}>
              <circle r={110} fill="#0B0D16" opacity={0.55} />
              <path d="M10 -50 L-50 0 L10 50 Z M70 -50 L10 0 L70 50 Z" fill="#fff" transform="translate(-10 0)" />
            </g>
          </g>
        );
      })()}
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
