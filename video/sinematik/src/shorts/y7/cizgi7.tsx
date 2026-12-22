/**
 * Ayrıntılı Çizgi: ortak.tsx'teki karakterle aynı iskelet ve ölçüler (ik/basKonum değişmeden çalışır),
 * üstüne kumaş gölgesi, kıvrımlar, dikişler, ribanalı manşet, parmaklı eller, bağcıklı ayakkabı ve ağız içi.
 * Yalnızca y7 Short'larında kullanılır; diğer videoların görünümü değişmez.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { INK } from '../../kit';
import { Cizgi as Sade, CizgiProps, HEAD, HOOD, HOOD_D, JEANS, Kol } from '../ortak';

export type ElTip = 'acik' | 'isaret' | 'yumruk' | 'rahat';
type N = [number, number];
const ISIK_SARI = '#FFE27A';
const DERI = '#2A3150';
const DERI_K = '#5A6690';
const rad = (d: number) => (d * Math.PI) / 180;
const yol = (p: N[]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');

/** Işık sol üstten gelir: gölge çizgisi uzvun sağ/alt tarafına kaydırılır. */
const kaydir = (p: N[], d: number): N[] => {
  const nor = p.slice(1).map(([x, y], i): N => {
    const dx = x - p[i][0], dy = y - p[i][1], L = Math.hypot(dx, dy) || 1;
    const n: N = [-dy / L, dx / L];
    return n[0] * 0.75 + n[1] * 0.66 < 0 ? [-n[0], -n[1]] : n;
  });
  return p.map(([x, y], i): N => {
    const a = nor[Math.max(0, i - 1)], b = nor[Math.min(nor.length - 1, i)];
    return [x + ((a[0] + b[0]) / 2) * d, y + ((a[1] + b[1]) / 2) * d];
  });
};

/** Gölgeli, dış çizgili uzuv (kol ya da paça). */
const Uzuv: React.FC<{ p: N[]; w: number; renk: string; koyu: string; acik: string }> = ({ p, w, renk, koyu, acik }) => {
  const o = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <g>
      <path d={yol(p)} stroke={INK} strokeWidth={w + 7} {...o} />
      <path d={yol(p)} stroke={renk} strokeWidth={w} {...o} />
      <path d={yol(kaydir(p, w * 0.3))} stroke={koyu} strokeWidth={w * 0.38} {...o} opacity={0.75} />
      <path d={yol(kaydir(p, -w * 0.3))} stroke={acik} strokeWidth={w * 0.14} {...o} opacity={0.6} />
    </g>
  );
};

/** El: yön (derece, SVG) parmakların baktığı taraf. */
const El: React.FC<{ x: number; y: number; yon: number; tip: ElTip; ayna: 1 | -1; kat: 'alt' | 'ust' }> = ({ x, y, yon, tip, ayna, kat }) => {
  const parmak = (x0: number, y0: number, a: number, L: number, k: string, w = 10) => {
    const x1 = x0 + Math.cos(rad(a)) * L, y1 = y0 + Math.sin(rad(a)) * L;
    return (
      <g key={k}>
        <path d={`M${x0} ${y0} L${x1} ${y1}`} stroke={DERI_K} strokeWidth={w + 4} strokeLinecap="round" />
        <path d={`M${x0} ${y0} L${x1} ${y1}`} stroke={DERI} strokeWidth={w} strokeLinecap="round" />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${yon}) scale(1 ${ayna})`}>
      {kat === 'alt' && (
        <g>
          {tip === 'acik' && [-36, -13, 11, 34].map((a, i) => parmak(6, a * 0.26, a, [21, 25, 24, 19][i], `p${i}`))}
          {tip === 'rahat' && [-14, -4, 6, 15].map((a, i) => parmak(8, a * 0.75, a * 0.5 + 8, [13, 16, 15, 11][i], `p${i}`))}
          {tip === 'isaret' && [1, 2, 3].map((i) => parmak(8, -4 + i * 5, 30, 8, `p${i}`))}
          {tip === 'isaret' && parmak(6, -7, -2, 34, 'isaret')}
          <circle r={17} fill={DERI} stroke={DERI_K} strokeWidth={2.5} />
          <path d="M-9 -9 q7 -6 15 -3" stroke="#7C88B4" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} />
          {tip !== 'yumruk' && parmak(0, -9, tip === 'acik' ? -78 : -48, tip === 'acik' ? 18 : 13, 'bas', 11)}
        </g>
      )}
      {kat === 'ust' && tip === 'yumruk' && (
        <g>
          {[-11, -3, 5, 13].map((d, i) => <rect key={i} x={i === 0 || i === 3 ? 1 : 3} y={d - 5} width={17} height={9} rx={4.5} fill={DERI} stroke={DERI_K} strokeWidth={2} />)}
          <path d="M-7 -11 Q6 -20 15 -12" stroke={DERI_K} strokeWidth={13} fill="none" strokeLinecap="round" />
          <path d="M-7 -11 Q6 -20 15 -12" stroke={DERI} strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

const Ayakkabi: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-27 4 V-20 Q-26 -31 -14 -31 H10 Q16 -20 32 -17 Q48 -14 48 0 V4 Z" fill="#D8483A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M-27 -2 V-20 Q-26 -31 -14 -31 H-6 Q-14 -14 -8 -2 Z" fill="#A82E2A" />
    <path d="M27 -2 Q29 -15 36 -16 Q47 -12 47 -2 Z" fill="#F7EBDD" />
    <path d="M4 -27 l13 -5 M9 -20 l13 -6 M16 -14 l12 -6" stroke="#FFF7E8" strokeWidth={3.6} strokeLinecap="round" />
    <path d="M12 -30 q-10 -13 -15 -3 q6 5 15 3 q8 -13 15 -4 q-6 6 -15 4" stroke="#FFF7E8" strokeWidth={2.6} fill="none" />
    <path d="M-22 -9 q14 -8 26 0" stroke="#FFD9A0" strokeWidth={3.4} fill="none" strokeLinecap="round" opacity={0.9} />
    <rect x={-31} y={-3} width={82} height={12} rx={6} fill="#FFF7E8" stroke={INK} strokeWidth={3.5} />
    <path d="M-24 4 H44" stroke="#C9B79E" strokeWidth={2.5} strokeDasharray="5 4" />
  </g>
);

export type Cizgi7Props = CizgiProps & { elTipSag?: ElTip; elTipSol?: ElTip; /** patlamadan sonra kararmış kazak */ yanik?: boolean };

export const Cizgi: React.FC<Cizgi7Props> = (props) => (props.onluk || props.oturan || props.kapusonBasta ? <Sade {...props} /> : <Ayrintili {...props} />);

const Ayrintili: React.FC<Cizgi7Props> = ({
  x, y, s = 1, goz = 'acik', agiz = 'gulus', kas = 'duz', kolSol = [12, 10], kolSag = [12, 10], bacak = 0, egim = 0, bas = 0,
  bakis = [0, 0], isik = 1, elSag, elSol, nefes = true, renk: renk0 = HOOD, golge = true, kalcaEk, elTipSag, elTipSol, yanik,
}) => {
  const renk = yanik ? '#6A5638' : renk0;
  const koyuK = yanik ? '#3A2E2A' : HOOD_D;
  const f = useCurrentFrame();
  const br = nefes ? 1 + Math.sin(f / 9) * 0.008 : 1;
  const blink = goz === 'acik' && f % 96 > 92;
  const hipY = -250, shY = hipY - 210, headY = shY - 92;

  const kolu = (side: -1 | 1, k: Kol) => {
    const a1 = rad(k[0]), a2 = rad(k[0] + k[1]);
    const o: N = [side * 58, shY + 14];
    const d: N = [o[0] + side * Math.sin(a1) * 112, o[1] + Math.cos(a1) * 112];
    const h: N = [d[0] + side * Math.sin(a2) * 104, d[1] + Math.cos(a2) * 104];
    return { o, d, h, yon: (Math.atan2(h[1] - d[1], h[0] - d[0]) * 180) / Math.PI, yuk: Math.cos(a2) < -0.2 };
  };
  const L = kolu(-1, kolSol), R = kolu(1, kolSag);

  const Kolu = (q: typeof L, side: -1 | 1, el: React.ReactNode, tip?: ElTip) => {
    const t: ElTip = tip ?? (el ? 'yumruk' : q.yuk ? 'acik' : 'rahat');
    const ux = Math.cos(rad(q.yon)), uy = Math.sin(rad(q.yon));
    const mans = (m: number): N => [q.h[0] - ux * m, q.h[1] - uy * m];
    const [m0, m1] = [mans(33), mans(17)];
    const bil = mans(28);
    // bükülen dirsekte iç tarafta toplanan kumaş
    const ort: N = [(q.o[0] + q.h[0]) / 2 - q.d[0], (q.o[1] + q.h[1]) / 2 - q.d[1]];
    const oL = Math.hypot(ort[0], ort[1]) || 1;
    const buk = Math.min(1, oL / 45);
    const ic: N = [ort[0] / oL, ort[1] / oL];
    return (
      <g>
        <El x={q.h[0]} y={q.h[1]} yon={q.yon} tip={t} ayna={side} kat="alt" />
        <Uzuv p={[q.o, q.d, bil]} w={40} renk={renk} koyu={koyuK} acik={yanik ? '#A08A5E' : ISIK_SARI} />
        {/* dirsek ve omuz kıvrımları */}
        <g stroke="#8F6C06" strokeWidth={3.4} fill="none" strokeLinecap="round" opacity={0.75}>
          {[-1, 0, 1].map((k) => {
            const px = q.d[0] + ic[0] * 15 + -ic[1] * k * 9, py = q.d[1] + ic[1] * 15 + ic[0] * k * 9;
            return <path key={k} d={`M${px} ${py} q${-ic[0] * 8 - ic[1] * k * 5} ${-ic[1] * 8 + ic[0] * k * 5} ${-ic[0] * (17 - Math.abs(k) * 4) - ic[1] * k * 9} ${-ic[1] * (17 - Math.abs(k) * 4) + ic[0] * k * 9}`} opacity={0.35 + 0.65 * buk} />;
          })}
          {[0.42, 0.6].map((m) => { const px = q.d[0] + (bil[0] - q.d[0]) * m, py = q.d[1] + (bil[1] - q.d[1]) * m; return <path key={m} d={`M${px - uy * 15} ${py + ux * 15} q${ux * 8 + uy * 6} ${uy * 8 - ux * 6} ${uy * 15} ${-ux * 15}`} />; })}
        </g>
        {/* ribanalı manşet */}
        <path d={yol([m0, m1])} stroke={INK} strokeWidth={49} />
        <path d={yol([mans(31), mans(19)])} stroke={koyuK} strokeWidth={42} />
        {[-14, -7, 0, 7, 14].map((k) => <path key={k} d={`M${m0[0] - uy * k + ux * 3} ${m0[1] + ux * k + uy * 3} L${m1[0] - uy * k - ux * 3} ${m1[1] + ux * k - uy * 3}`} stroke="#8F6C06" strokeWidth={2.4} strokeLinecap="round" />)}
        {el && <g transform={`translate(${q.h[0]} ${q.h[1]})`}>{el}</g>}
        <El x={q.h[0]} y={q.h[1]} yon={q.yon} tip={t} ayna={side} kat="ust" />
      </g>
    );
  };

  const paca = (side: -1 | 1) => {
    const a = rad(side * bacak);
    const kx = side * 24 + Math.sin(a) * 120, ky = hipY + Math.cos(a) * 120;
    const fx = kx + Math.sin(a) * 36;
    const p: N[] = [[side * 22, hipY], [kx, ky], [fx, -32]];
    return (
      <g key={side}>
        <Ayakkabi x={fx} y={-6} />
        <Uzuv p={p} w={39} renk="#30406A" koyu={JEANS} acik="#6C82BC" />
        <path d={yol(kaydir(p, 6))} stroke="#D9A04A" strokeWidth={2} strokeDasharray="7 6" fill="none" opacity={0.7} />
        {/* diz izi ve bacak kıvrımları */}
        <path d={`M${kx - 14} ${ky - 8} q12 8 25 2 M${kx - 12} ${ky + 5} q12 7 22 1 M${fx - 13} -66 q11 7 25 1`} stroke="#18213A" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
        <ellipse cx={kx - 4} cy={ky - 20} rx={9} ry={13} fill="#8296CC" opacity={0.28} />
        {/* katlanmış paça */}
        <rect x={fx - 25} y={-46} width={50} height={17} rx={6} fill="#6F86C0" stroke={INK} strokeWidth={3.5} />
        <path d={`M${fx - 20} -33 h40`} stroke="#D9E2FA" strokeWidth={2} strokeDasharray="5 4" opacity={0.8} />
      </g>
    );
  };

  const eyeY = headY + 4;
  const Gz = (cx: number) => {
    const c = { stroke: '#fff', strokeWidth: 8, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
    if (blink || goz === 'kapali') return <path key={cx} d={`M${cx - 15} ${eyeY} q15 10 30 0 M${cx - (cx < 0 ? 15 : -15)} ${eyeY} l${cx < 0 ? -6 : 6} -5`} {...c} strokeWidth={7} />;
    if (goz === 'mutlu') return <path key={cx} d={`M${cx - 16} ${eyeY + 6} q16 -22 32 0`} {...c} />;
    if (goz === 'sikis') return <path key={cx} d={cx < 0 ? `M${cx - 14} ${eyeY - 14} l24 14 l-24 14` : `M${cx + 14} ${eyeY - 14} l-24 14 l24 14`} {...c} />;
    if (goz === 'goz-kirp' && cx > 0) return <path key={cx} d={`M${cx - 16} ${eyeY + 2} q16 -14 32 0`} {...c} />;
    const sok = goz === 'sok', yari = goz === 'yari', yuk = goz === 'yukari';
    const rx = sok ? 21 : 17, ry = sok ? 27 : yari ? 12 : 22;
    const cy = eyeY + (sok ? -4 : yari ? 4 : yuk ? -6 : 0) + bakis[1] * 3, gx = cx + bakis[0] * 4;
    const bx = gx + bakis[0] * (sok ? 8 : 6), by = cy + bakis[1] * (sok ? 9 : yari ? 3 : 7) - (yuk ? 8 : 0);
    const br2 = sok ? 7.5 : yari ? 8 : 10.5;
    return (
      <g key={cx}>
        <ellipse cx={gx} cy={cy} rx={rx} ry={ry} fill="url(#c7-goz)" />
        <circle cx={bx} cy={by} r={br2} fill="#5A3A1E" /><circle cx={bx} cy={by} r={br2 * 0.68} fill="#120E1C" />
        <circle cx={bx - br2 * 0.35} cy={by - br2 * 0.42} r={br2 * 0.34} fill="#fff" /><circle cx={bx + br2 * 0.38} cy={by + br2 * 0.38} r={br2 * 0.17} fill="#fff" opacity={0.85} />
        {yari ? <path d={`M${gx - 21} ${cy - 5} H${gx + 21} V${cy - 18} H${gx - 21} Z`} fill={HEAD} /> : <path d={`M${gx - rx} ${cy - ry * 0.55} Q${gx} ${cy - ry * 1.35} ${gx + rx} ${cy - ry * 0.55}`} stroke="#0C1020" strokeWidth={3} fill="none" opacity={0.5} />}
        {yari && <path d={`M${gx - 19} ${cy - 5} H${gx + 19}`} stroke="#5A6690" strokeWidth={4} strokeLinecap="round" />}
      </g>
    );
  };
  const Kas = (cx: number) => {
    if (kas === 'duz') return null;
    const g = cx < 0 ? -1 : 1;
    const d = kas === 'kalkik' ? `M${cx - 17} ${eyeY - 38} q17 -13 34 0` : kas === 'catik' ? `M${cx - 17 * g} ${eyeY - 34} l${34 * g} -10` : `M${cx - 16 * g} ${eyeY - 42} l${32 * g} 12`;
    return <path key={`b${cx}`} d={d} stroke="#fff" strokeWidth={7.5} fill="none" strokeLinecap="round" />;
  };
  const mY = headY + 42;
  const agizIci = (d: string, dis: string, dil: [number, number, number, number]) => (
    <g>
      <clipPath id={`c7-a${agiz}`}><path d={d} /></clipPath>
      <path d={d} fill="#6E1C2A" />
      <g clipPath={`url(#c7-a${agiz})`}><ellipse cx={dil[0]} cy={dil[1]} rx={dil[2]} ry={dil[3]} fill="#FF7E78" /><path d={dis} fill="#fff" /></g>
      <path d={d} fill="none" stroke="#fff" strokeWidth={4.5} strokeLinejoin="round" />
    </g>
  );
  const Agz = (() => {
    const c = { stroke: '#fff', strokeWidth: 7, fill: 'none', strokeLinecap: 'round' as const };
    switch (agiz) {
      case 'gulus': return <path d={`M-20 ${mY - 4} q20 18 40 0`} {...c} />;
      case 'sirit': return <g><path d={`M-27 ${mY - 7} q27 30 54 0 z`} fill="#fff" stroke="#fff" strokeWidth={3} strokeLinejoin="round" /><path d={`M-22 ${mY - 1} H22 M-10 ${mY - 6} v12 M0 ${mY - 6} v14 M10 ${mY - 6} v12`} stroke="#A9B2CC" strokeWidth={1.8} /></g>;
      case 'kocaman': return agizIci(`M-31 ${mY - 11} Q-24 ${mY + 25} 0 ${mY + 25} Q24 ${mY + 25} 31 ${mY - 11} Z`, `M-34 ${mY - 14} H34 V${mY - 3} H-34 Z`, [2, mY + 22, 17, 11]);
      case 'acik': return agizIci(`M-21 ${mY} a21 17 0 1 0 42 0 a21 17 0 1 0 -42 0 Z`, `M-24 ${mY - 20} H24 V${mY - 8} H-24 Z`, [2, mY + 15, 14, 9]);
      case 'o': return agizIci(`M-11 ${mY + 2} a11 14 0 1 0 22 0 a11 14 0 1 0 -22 0 Z`, `M-12 ${mY - 14} H12 V${mY - 7} H-12 Z`, [0, mY + 15, 8, 6]);
      case 'duz': return <path d={`M-16 ${mY + 2} q16 -3 32 0`} {...c} />;
      case 'eksi': return <path d={`M-20 ${mY + 8} q20 -16 40 0`} {...c} />;
      default: return null;
    }
  })();
  // ipler ve kapüşon hareketi: baş ve gövde eğiminin tersine geciken salınım
  const ip = Math.sin(f / 7) * 3 - egim * 0.7;
  const G0 = shY - 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <linearGradient id="c7-govde" x1="0" y1="0" x2="1" y2="0.35"><stop offset="0" stopColor={yanik ? '#8A7144' : '#FFDC4E'} /><stop offset="0.5" stopColor={renk} /><stop offset="1" stopColor={yanik ? '#33282A' : '#D59F0A'} /></linearGradient>
        <radialGradient id="c7-bas" cx="0.34" cy="0.26" r="0.85"><stop offset="0" stopColor="#3B4570" /><stop offset="0.5" stopColor="#222942" /><stop offset="1" stopColor="#12162A" /></radialGradient>
        <radialGradient id="c7-goz" cx="0.4" cy="0.35" r="0.75"><stop offset="0.6" stopColor="#fff" /><stop offset="1" stopColor="#C6D2EE" /></radialGradient>
        <linearGradient id="c7-kap" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0" stopColor={yanik ? '#86703F' : '#FFE06A'} /><stop offset="0.55" stopColor={yanik ? '#574632' : '#E9B616'} /><stop offset="1" stopColor={yanik ? '#2E2428' : '#B98A08'} /></linearGradient>
      </defs>
      {golge && <ellipse cx={0} cy={6} rx={120} ry={20} fill="#000" opacity={0.35} />}
      <g transform={`scale(1 ${br})`} filter={isik > 0 ? 'url(#s-rim)' : undefined}>
        {paca(-1)}
        {paca(1)}
        {kalcaEk}
        <g transform={`rotate(${egim} 0 ${hipY})`}>
          {Kolu(L, -1, elSol, elTipSol)}
          {/* gövde */}
          <path d={`M-62 ${shY + 30} q0 -42 40 -42 h44 q40 0 40 42 L70 ${hipY + 26} q0 22 -22 22 h-96 q-22 0 -22 -22 Z`} fill="url(#c7-govde)" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M66 ${shY + 60} Q44 ${shY + 130} 62 ${hipY + 6} L69 ${hipY + 6} Z`} fill={koyuK} opacity={0.65} />
          <path d={`M-52 ${shY + 34} q-6 60 -8 118`} stroke="#FFF0A8" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.55} />
          {/* kumaş kıvrımları */}
          <path d={`M-58 ${shY + 52} q20 8 28 26 M-60 ${shY + 74} q12 4 18 14 M58 ${shY + 50} q-20 10 -26 28 M62 ${shY + 76} q-12 4 -17 15 M-64 ${hipY - 20} q14 -4 22 -16 M66 ${hipY - 22} q-14 -2 -22 -14 M-20 ${hipY - 78} q18 8 40 1`} stroke="#A67E08" strokeWidth={3.6} fill="none" strokeLinecap="round" opacity={0.75} />
          {/* kol evi dikişleri */}
          <path d={`M-46 ${shY - 4} q-10 24 -6 56 M46 ${shY - 4} q10 24 6 56`} stroke="#A67E08" strokeWidth={2.4} strokeDasharray="6 5" fill="none" />
          {/* kanguru cep */}
          <path d={`M-32 ${hipY - 66} h64 q3 22 18 36 l-3 28 h-94 l-3 -28 q15 -14 18 -36 z`} fill={yanik ? '#4E3F30' : '#DDA912'} stroke="#A67E08" strokeWidth={3} strokeLinejoin="round" />
          <path d={`M-26 ${hipY - 59} h52 M-31 ${hipY - 58} q-3 18 -14 28 M31 ${hipY - 58} q3 18 14 28`} stroke="#FFF0A8" strokeWidth={2} strokeDasharray="6 5" fill="none" opacity={0.85} />
          {/* ribanalı etek */}
          <path d={`M-68 ${hipY + 8} Q0 ${hipY + 16} 69 ${hipY + 8} L70 ${hipY + 28} q0 20 -22 20 h-96 q-22 0 -22 -20 Z`} fill={koyuK} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${-60 + i * 10} ${hipY + 17} v24`} stroke="#8F6C06" strokeWidth={2.4} strokeLinecap="round" />)}
          {/* bağcıklar */}
          {[-1, 1].map((k) => {
            const ux = k * 16 + ip * (k < 0 ? 1 : 0.8), uy = G0 + (k < 0 ? 78 : 68);
            return (
              <g key={k}>
                <path d={`M${k * 13} ${G0 + 6} Q${k * 21} ${G0 + 38} ${ux} ${uy}`} stroke="#A67E08" strokeWidth={8} fill="none" strokeLinecap="round" transform="translate(3 3)" opacity={0.5} />
                <path d={`M${k * 13} ${G0 + 6} Q${k * 21} ${G0 + 38} ${ux} ${uy}`} stroke="#FFF9EA" strokeWidth={5.5} fill="none" strokeLinecap="round" />
                <path d={`M${ux} ${uy} l${ip * 0.25} 13`} stroke="#8A93A8" strokeWidth={7} strokeLinecap="round" />
                <circle cx={k * 13} cy={G0 + 8} r={5} fill="#E9EDF5" stroke="#6B5205" strokeWidth={2} />
              </g>
            );
          })}
          {/* kapüşon ve baş */}
          <g transform={`rotate(${bas} 0 ${shY})`}>
            <ellipse cx={0} cy={headY + 22} rx={86} ry={71} fill="url(#c7-kap)" stroke={INK} strokeWidth={4} />
            <path d={`M-76 ${headY + 30} Q-60 ${headY + 84} 0 ${headY + 86} Q60 ${headY + 84} 76 ${headY + 30}`} stroke="#A67E08" strokeWidth={2.6} strokeDasharray="7 6" fill="none" />
            <path d={`M-70 ${headY + 62} q10 10 22 12 M70 ${headY + 62} q-10 10 -22 12 M-80 ${headY + 40} q6 4 8 12`} stroke="#8F6C06" strokeWidth={3.4} fill="none" strokeLinecap="round" />
            <ellipse cx={3} cy={headY + 5} rx={76} ry={76} fill="#6B5205" opacity={0.55} />
            <circle cx={0} cy={headY} r={74} fill="url(#c7-bas)" stroke="#0C1020" strokeWidth={3} />
            <path d={`M-64 ${headY + 14} A66 66 0 0 1 -18 ${headY - 63}`} stroke="#93A2DA" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
            <ellipse cx={-30} cy={headY - 40} rx={17} ry={9} fill="#fff" opacity={0.17} transform={`rotate(-34 -30 ${headY - 40})`} />
            <path d={`M62 ${headY + 22} A66 66 0 0 1 20 ${headY + 62}`} stroke="#FFB25C" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.35} />
            {[-48, 48].map((c) => <ellipse key={c} cx={c} cy={headY + 31} rx={12} ry={7} fill="#FF7E78" opacity={0.42} />)}
            {Gz(-28)}{Gz(28)}
            {Kas(-28)}{Kas(28)}
            {Agz}
          </g>
          {Kolu(R, 1, elSag, elTipSag)}
        </g>
      </g>
    </g>
  );
};
