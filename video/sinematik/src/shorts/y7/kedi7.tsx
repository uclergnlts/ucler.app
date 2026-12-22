/** Y7 serisinin ortak kedisi, komedi parçaları (is, yumurta lekesi) ve açılış vurgusu. */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { INK } from '../../kit';
import { FPS, OFF } from '../ortak';
import { lin } from '../sessiz/kit';
import { r1 } from '../y7sb/parcalar';
import { GozlukD } from './esya7';

export type KediHal = 'otur' | 'uyku' | 'sok' | 'mutlu' | 'aglar';

/** Verilen anlarda kısa bir sıçrama (px). */
export const zipla7 = (t: number, anlar: number[], h = 90, sure = 0.36) => anlar.reduce((m, a) => Math.max(m, Math.sin(lin(t, a, a + sure) * Math.PI) * h), 0);

/** Karşıya bakan, oturan kedi. x: orta, y: patilerin bastığı çizgi, boy yaklaşık 190·s. */
export const Kedi: React.FC<{ x: number; y: number; t: number; s?: number; hal?: KediHal; bakis?: [number, number]; isli?: number; leke?: number; gozluk?: boolean; aci?: number; golge?: boolean; agizda?: React.ReactNode }> = ({ x, y, t, s = 1, hal = 'otur', bakis = [-0.6, 0.1], isli = 0, leke = 0, gozluk, aci = 0, golge = true, agizda }) => {
  const yanik = isli > 0.5;
  const [ana, koyu, acik] = yanik ? ['#4A4052', '#2A2232', '#6A5E74'] : ['#F0A050', '#A8541C', '#FFE3B8'];
  const sok = hal === 'sok', uyku = hal === 'uyku';
  const nef = 1 + 0.018 * Math.sin(t * (uyku ? 2.2 : 4));
  const kir = !sok && !uyku && t % 2.9 < 0.12;
  const kuy = Math.sin(t * (sok ? 26 : 2.6)) * (sok ? 5 : 16);
  const kul = sok ? -12 : uyku ? 9 : 3 * Math.sin(t * 5.1) * (t % 3.7 < 0.4 ? 1 : 0);
  const by = uyku ? -84 : -118; // baş merkezi
  const goz = (cx: number) => {
    const c = { stroke: yanik ? '#fff' : INK, strokeWidth: 6, fill: 'none', strokeLinecap: 'round' as const };
    if (uyku || kir) return <path key={cx} d={`M${cx - 11} ${by - 2} q11 9 22 0`} {...c} />;
    if (hal === 'mutlu') return <path key={cx} d={`M${cx - 12} ${by + 3} q12 -17 24 0`} {...c} />;
    if (hal === 'aglar') return <path key={cx} d={cx < 0 ? `M${cx - 10} ${by - 9} l18 9 l-18 9` : `M${cx + 10} ${by - 9} l-18 9 l18 9`} {...c} />;
    const r = sok ? 20 : 14;
    return (
      <g key={cx}>
        <ellipse cx={cx} cy={by - (sok ? 4 : 0)} rx={r} ry={r * 1.12} fill="#FFFDF0" stroke={INK} strokeWidth={3.5} />
        <ellipse cx={cx + bakis[0] * r * 0.4} cy={by - (sok ? 4 : 0) + bakis[1] * r * 0.4} rx={sok ? 4.5 : 6.5} ry={sok ? 5 : 9.5} fill={INK} />
        <circle cx={cx + bakis[0] * r * 0.4 - 2} cy={by - 5} r={2.4} fill="#fff" />
      </g>
    );
  };
  // korkunca kabaran tüyler: gövde ve baş çevresinde dikenler
  const tuy = (cx: number, cy: number, rx: number, ry: number, n: number, L: number) => Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2, k = i % 2 ? L : 0;
    return `${i ? 'L' : 'M'}${cx + Math.cos(a) * (rx + k)} ${cy + Math.sin(a) * (ry + k)}`;
  }).join(' ') + 'Z';
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci} 0 -80) scale(${s})`}>
      {golge && <ellipse cx={4} cy={2} rx={72} ry={11} fill="#120818" opacity={0.4} />}
      {/* kuyruk */}
      {[[25, INK], [16, ana]].map(([w, c]) => <path key={w} d={sok ? `M46 -14 Q88 -30 78 -88 Q${74 + kuy} -128 ${86 + kuy} -152` : `M44 -12 Q104 -6 96 -58 Q${92 + kuy * 0.4} -92 ${108 + kuy} -98`} stroke={c as string} strokeWidth={(w as number) + (sok ? 12 : 0)} fill="none" strokeLinecap="round" />)}
      {/* gövde */}
      <g transform={`scale(${2 - nef} ${nef})`}>
        {sok && <path d={tuy(0, -44, 50, 46, 13, 13)} fill={ana} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
        <path d={uyku ? 'M-74 0 Q-84 -66 0 -70 Q84 -66 74 0 Z' : 'M-50 0 Q-62 -50 -34 -92 H34 Q62 -50 50 0 Z'} fill={ana} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={uyku ? 'M34 -62 q16 14 14 34 M54 -52 q12 12 10 28' : 'M46 -58 q-12 2 -20 10 M52 -36 q-13 1 -20 8 M-46 -58 q12 2 20 10 M-52 -36 q13 1 20 8'} stroke={koyu} strokeWidth={6} fill="none" strokeLinecap="round" />
        {!uyku && <path d="M-22 -80 Q0 -92 22 -80 Q30 -34 0 -22 Q-30 -34 -22 -80 Z" fill={acik} />}
      </g>
      {/* patiler */}
      {[-22, 22].map((p) => <g key={p}><ellipse cx={p} cy={-7} rx={20} ry={12} fill={acik} stroke={INK} strokeWidth={4} /><path d={`M${p - 6} -10 v8 M${p + 5} -10 v8`} stroke={INK} strokeWidth={2.6} strokeLinecap="round" /></g>)}
      {/* baş */}
      <g transform={`rotate(${uyku ? 7 : Math.sin(t * 2.1) * 3} 0 ${by + 40})`}>
        {sok && <path d={tuy(0, by, 58, 48, 13, 13)} fill={ana} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
        {[-1, 1].map((k) => <g key={k} transform={`rotate(${k * kul} ${k * 34} ${by - 30})`}><path d={`M${k * 54} ${by - 14} L${k * 50} ${by - 74} L${k * 13} ${by - 44} Z`} fill={ana} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d={`M${k * 46} ${by - 32} L${k * 45} ${by - 58} L${k * 27} ${by - 42} Z`} fill={yanik ? '#8A6A78' : '#FF9A94'} /></g>)}
        <ellipse cx={0} cy={by} rx={62} ry={51} fill={ana} stroke={INK} strokeWidth={5} />
        <path d={`M-13 ${by - 48} l3 19 M0 ${by - 51} v22 M13 ${by - 48} l-3 19 M-59 ${by + 2} l17 2 M-56 ${by + 16} l15 -2 M59 ${by + 2} l-17 2 M56 ${by + 16} l-15 -2`} stroke={koyu} strokeWidth={6} strokeLinecap="round" />
        <ellipse cx={0} cy={by + 25} rx={29} ry={20} fill={acik} />
        {goz(-25)}{goz(25)}
        <path d={`M-7 ${by + 13} h14 l-7 8 Z`} fill="#E8645E" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        {sok || hal === 'aglar' ? <ellipse cx={0} cy={by + 33} rx={9} ry={sok ? 11 : 7} fill="#6E1C2A" stroke={INK} strokeWidth={3.5} /> : <path d={`M-13 ${by + 26} q6 9 13 -4 q7 13 13 4`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />}
        <path d={`M-31 ${by + 22} l-40 -7 M-31 ${by + 29} l-39 6 M31 ${by + 22} l40 -7 M31 ${by + 29} l39 6`} stroke={yanik ? '#B8AEC4' : '#fff'} strokeWidth={3} strokeLinecap="round" />
        {hal === 'aglar' && [-1, 1].map((k) => [0, 1, 2].map((i) => { const ph = (t * 1.5 + i / 3) % 1; return <path key={`${k}${i}`} d="M0 -9 q8 11 0 17 q-8 -6 0 -17" fill="#7CC8FF" stroke={INK} strokeWidth={2} transform={`translate(${k * (40 + ph * 46)} ${by + 2 - 40 * ph + 120 * ph * ph})`} opacity={1 - ph * 0.5} />; }))}
        {gozluk && <g transform={`translate(0 ${by - 1})`}><GozlukD s={0.92} /></g>}
        {/* kafaya konan yumurta sarısı */}
        {leke > 0 && <g opacity={leke}><path d={`M-46 ${by - 36} Q-30 ${by - 66} 4 ${by - 62} Q42 ${by - 64} 50 ${by - 34} q3 24 -8 25 q-9 -2 -8 -18 q-14 -5 -22 1 q0 18 -10 17 q-9 -2 -8 -17 q-14 -4 -24 1 q-14 8 -16 -11 Z`} fill="#FBF6EA" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><ellipse cx={6} cy={by - 53} rx={23} ry={15} fill="#FFC23A" stroke={INK} strokeWidth={3.5} /><ellipse cx={-1} cy={by - 58} rx={7} ry={4} fill="#fff" opacity={0.8} /></g>}
        {agizda && <g transform={`translate(0 ${by + 32})`}>{agizda}</g>}
      </g>
      {uyku && [0, 1, 2].map((i) => { const ph = (t * 0.45 + i / 3) % 1; return <text key={i} x={56 + ph * 46} y={by - 30 - ph * 74} fontFamily="sans-serif" fontWeight={800} fontSize={24 + ph * 24} fill="#FFF4DC" stroke={INK} strokeWidth={5} paintOrder="stroke" opacity={Math.sin(ph * Math.PI)}>z</text>; })}
      {yanik && [0, 1, 2].map((i) => { const ph = (t * 0.8 + i / 3) % 1; return <circle key={i} cx={-26 + i * 26 + Math.sin(t * 3 + i) * 8} cy={by - 60 - ph * 90} r={7 + ph * 15} fill="#B9B0C6" opacity={0.65 * (1 - ph)} />; })}
    </g>
  );
};

/** Yüze yapışan yumurta: ak ve sarı lekeler, aşağı süzülen damlalar. Merkez: baş. */
export const YuzYumurta: React.FC<{ x: number; y: number; s: number; t: number; o?: number }> = ({ x, y, s, t, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d={`M-66 -38 Q-52 -92 0 -90 Q56 -92 68 -34 q5 ${40 + 10 * Math.min(1, t)} -7 ${42 + 14 * Math.min(1, t)} q-12 -2 -9 -36 q-13 -12 -24 -4 q-2 18 -12 17 q-10 -3 -7 -19 q-16 -9 -30 2 q2 ${34 + 20 * Math.min(1, t)} -10 ${36 + 20 * Math.min(1, t)} q-11 -4 -8 -36 q-22 14 -27 -14 Z`} fill="#FBF6EA" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={8} cy={-72} rx={31} ry={21} fill="#FFC23A" stroke={INK} strokeWidth={4} /><ellipse cx={-2} cy={-79} rx={9} ry={5} fill="#fff" opacity={0.85} />
    <path d="M-50 -46 q9 -26 30 -32" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

/** Yüzde kül lekeleri ve kapüşondan tüten duman. Merkez: baş. */
export const YuzIs: React.FC<{ x: number; y: number; s: number; t: number; puf?: number }> = ({ x, y, s, t, puf = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[-50, -28, 13, 8], [46, -34, 15, 8], [-47, 26, 15, 9], [50, 26, 13, 10], [4, -58, 18, 7], [-12, 61, 13, 6]].map(([a, b, rx, ry], i) => <ellipse key={i} cx={a} cy={b} rx={rx} ry={ry} fill="#A79DB4" opacity={0.75} transform={`rotate(${i * 37} ${a} ${b})`} />)}
    {[[-72, -30], [70, -16], [-60, 62], [30, -70]].map(([a, b], i) => <circle key={`k${i}`} cx={a} cy={b} r={4 + 1.6 * Math.sin(t * 14 + i * 2)} fill="#FF8A2E" />)}
    {Array.from({ length: 7 }, (_, i) => { const ph = (t * 0.75 + i / 7) % 1; return <circle key={`d${i}`} cx={-54 + r1(i + 951) * 108 + Math.sin(t * 3 + i) * 10} cy={-78 - ph * 150} r={12 + ph * 27} fill="#8F859E" opacity={0.7 * (1 - ph)} />; })}
    {puf > 0 && puf < 1 && [0, 1, 2, 3].map((i) => <circle key={`p${i}`} cx={22 + puf * (70 + i * 34)} cy={44 - i * 9 * puf + (i % 2) * 14} r={(9 + i * 5) * (0.6 + puf)} fill="#CFC8DA" stroke={INK} strokeWidth={3} opacity={1 - puf} />)}
  </g>
);

/** Açılışta zaman kısa sürede ilerler, sonra donar: göz en güçlü kareyi okur. */
export const donarak = (T: number, dur = 0.22) => Math.min(Math.max(0, T), dur);

/** Açılış vurgusu: kenarlardan merkeze hız çizgileri ve ilk karelerde parlama. (cx,cy) odak, r açık kalan yarıçap. */
export const AcilisVurgu: React.FC<{ f: number; cx: number; cy: number; r?: number; bit?: number; renk?: string }> = ({ f, cx, cy, r = 560, bit = 0.45, renk = '#FFF4DC' }) => {
  const T = f / FPS - OFF;
  if (T >= bit) return null;
  const k = Math.floor(f / 2);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {Array.from({ length: 54 }, (_, i) => {
          const a = ((i + r1(i + k * 61) * 0.7) / 54) * Math.PI * 2, d = r * (0.95 + r1(i + k * 37 + 9) * 0.5), w = 0.008 + r1(i + k * 17 + 5) * 0.016;
          return <path key={i} d={`M${cx + Math.cos(a) * d} ${cy + Math.sin(a) * d * 1.25} L${cx + Math.cos(a - w) * 2400} ${cy + Math.sin(a - w) * 2400} L${cx + Math.cos(a + w) * 2400} ${cy + Math.sin(a + w) * 2400} Z`} fill={i % 4 ? renk : INK} opacity={i % 4 ? 0.62 : 0.45} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
