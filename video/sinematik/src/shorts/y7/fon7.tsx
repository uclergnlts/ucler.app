/** Y7 fonlarının üstüne binen hareketli ayrıntılar: yıldızlı pencere, buhar, asılı eşyalar, fayans zemin, fener ve su. */
import React from 'react';
import { INK } from '../../kit';
import { r1 } from '../y7sb/parcalar';

const yildiz = (n: number, k: number, t: number, x0: number, y0: number, w: number, h: number) => Array.from({ length: n }, (_, i) => {
  const x = x0 + r1(i + k) * w, y = y0 + r1(i + k + 50) * h, p = 0.35 + 0.65 * Math.abs(Math.sin(t * (1.2 + r1(i + k + 9)) + i * 2));
  return <path key={i} d={`M${x - 6 * p} ${y} H${x + 6 * p} M${x} ${y - 6 * p} V${y + 6 * p}`} stroke="#FFF6D8" strokeWidth={2} strokeLinecap="round" opacity={p} />;
});
const kayan = (t: number, x: number, y: number) => { const p = (t % 4.6) / 0.55; return p < 1 ? <path d={`M${x + p * 120} ${y + p * 46} l-44 -17`} stroke="#fff" strokeWidth={3.5} strokeLinecap="round" opacity={Math.sin(p * Math.PI)} /> : null; };
const buhar = (t: number, x: number, y: number, s: number, o = 0.5) => [0, 1, 2].map((i) => {
  const ph = (t * 0.45 + i / 3) % 1, X = x + Math.sin(t * 1.7 + i * 2) * 10 * s, Y = y - ph * 130 * s;
  return <path key={i} d={`M${X} ${Y} q${-15 * s} ${-19 * s} 0 ${-37 * s} t0 ${-37 * s}`} stroke="#FFF0E0" strokeWidth={(5 + ph * 8) * s} fill="none" strokeLinecap="round" opacity={o * Math.sin(ph * Math.PI)} />;
});
/** Raydan sarkan, hafif sallanan mutfak aleti. */
const Asili: React.FC<{ x: number; y: number; t: number; i: number; children: React.ReactNode }> = ({ x, y, t, i, children }) => <g transform={`translate(${x} ${y}) rotate(${Math.sin(t * 1.6 + i * 1.3) * 3.4})`}>{children}</g>;

/** mw-mutfak: pencerede gece, ıslık çalan su ısıtıcısı, asılı aletler, dolap kapakları. */
export const MutfakCan: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <clipPath id="f7-pen"><path d="M0 186 L30 192 V322 L0 316 Z M46 198 L147 220 V350 L46 334 Z M0 338 L32 342 V446 L0 440 Z M46 344 L153 362 V462 L46 448 Z M0 470 L38 474 V624 L0 620 Z M48 476 L160 490 V630 L48 626 Z M0 634 L38 636 V796 L0 798 Z M48 640 L160 644 V792 L48 795 Z" /></clipPath>
    </defs>
    <g clipPath="url(#f7-pen)">
      <circle cx={98} cy={282} r={56} fill="#FFE9B0" opacity={0.16} /><circle cx={98} cy={282} r={32} fill="#FFEFC8" /><circle cx={88} cy={274} r={7} fill="#E3C98E" /><circle cx={108} cy={292} r={5} fill="#E3C98E" /><circle cx={106} cy={270} r={3.5} fill="#E3C98E" />
      {yildiz(16, 710, t, 0, 200, 160, 400)}
      {kayan(t, 10, 380)}
      {[0, 1].map((i) => { const x = ((t * (9 + i * 5) + i * 150) % 320) - 110; return <path key={i} d={`M${x} ${540 + i * 130} q10 -30 38 -20 q20 -22 42 2 q28 -4 28 18 Z`} fill="#8E86C8" opacity={0.4} />; })}
      {/* uzaktaki çatılar ve yanıp sönen pencereler */}
      <path d="M-5 800 V742 L24 716 L50 740 V726 H92 V704 H128 V734 L166 712 V800 Z" fill="#171332" />
      {[[14, 752], [66, 744], [104, 724], [104, 752], [140, 750]].map(([x, y], i) => <rect key={i} x={x} y={y} width={11} height={14} fill="#FFC46B" opacity={Math.sin(t * 0.9 + i * 2.3) > -0.4 ? 0.95 : 0.2} />)}
    </g>
    {/* asılı aletler */}
    <path d="M262 590 H470" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M262 588 H470" stroke="#C98A5A" strokeWidth={7} strokeLinecap="round" />
    <Asili x={292} y={592} t={t} i={0}><path d="M0 0 V70" stroke={INK} strokeWidth={11} strokeLinecap="round" /><path d="M0 0 V70" stroke="#C3AFC4" strokeWidth={6} /><path d="M-26 74 H26 Q26 108 0 110 Q-26 108 -26 74 Z" fill="#C3AFC4" stroke={INK} strokeWidth={4} /><path d="M-17 82 q2 14 11 19" stroke="#FFF0E0" strokeWidth={4} fill="none" strokeLinecap="round" /></Asili>
    <Asili x={360} y={592} t={t} i={1}><path d="M0 0 V54" stroke={INK} strokeWidth={13} strokeLinecap="round" /><path d="M0 0 V54" stroke="#A9683A" strokeWidth={8} /><path d="M0 52 C-34 84 -22 124 0 126 C22 124 34 84 0 52 M0 52 C-13 84 -9 122 0 126 C9 122 13 84 0 52" fill="none" stroke="#D9CBE0" strokeWidth={4} /></Asili>
    <Asili x={428} y={592} t={t} i={2}><path d="M0 0 V50" stroke={INK} strokeWidth={13} strokeLinecap="round" /><path d="M0 0 V50" stroke="#5A3A4A" strokeWidth={8} /><circle cy={86} r={37} fill="#C8683A" stroke={INK} strokeWidth={4.5} /><circle cy={86} r={27} fill="#8E3F26" /><path d="M-20 72 A25 25 0 0 1 4 60" stroke="#FFC98A" strokeWidth={5} fill="none" strokeLinecap="round" /></Asili>
    {/* su ısıtıcısı */}
    {buhar(t, 262, 866, 1, 0.65)}
    <circle cx={352} cy={1010} r={6} fill={Math.sin(t * 5) > -0.3 ? '#7CF0A0' : '#2A6A48'} />
    <path d="M300 900 L288 1010" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.35} />
    {/* dolap kapakları */}
    {[[330, 528], [572, 806], [830, 1064]].map(([a, b], i) => {
      const Y = (x: number) => 1195 + 0.464 * (x - 108) + 74;
      return (
        <g key={i} fill="none" strokeLinejoin="round">
          <path d={`M${a} ${Y(a)} L${b} ${Y(b)} V1764 H${a} Z`} stroke="#0E0820" strokeWidth={5} opacity={0.7} /><path d={`M${a + 5} ${Y(a) + 8} L${b - 5} ${Y(b) + 6}`} stroke="#8A5A9E" strokeWidth={3} opacity={0.7} />
          <path d={`M${a + 26} ${Y(a) + 42} L${b - 26} ${Y(b) + 18} V1738 H${a + 26} Z`} stroke="#6E4688" strokeWidth={3} opacity={0.45} />
          <path d={`M${i === 1 ? a + 14 : b - 14} 1650 v58`} stroke={INK} strokeWidth={12} strokeLinecap="round" /><path d={`M${i === 1 ? a + 14 : b - 14} 1650 v58`} stroke="#D9A05A" strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

/** ocak-temiz: pencerede gece, davlumbaz ışığı, sallanan havlu, mavi ocak alevi ve parlayan yağ. */
export const OcakCan: React.FC<{ t: number; gaz: number; yag: number }> = ({ t, gaz, yag }) => (
  <g>
    <defs>
      <clipPath id="f7-pen2"><path d="M627 124 L797 90 V228 L627 254 Z M627 276 L797 250 V426 L627 440 Z" /></clipPath>
      <linearGradient id="f7-dav" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFD08A" stopOpacity={0.35} /><stop offset="1" stopColor="#FFD08A" stopOpacity={0} /></linearGradient>
    </defs>
    <g clipPath="url(#f7-pen2)">
      <circle cx={738} cy={170} r={60} fill="#FFE9B0" opacity={0.18} /><path d="M756 142 A34 34 0 1 0 764 196 A27 27 0 1 1 756 142 Z" fill="#FFEFC8" />
      {yildiz(18, 760, t, 630, 100, 166, 330)}{kayan(t + 1.5, 640, 300)}
      {[0, 1].map((i) => { const x = 620 + ((t * (10 + i * 5) + i * 120) % 330) - 110; return <path key={i} d={`M${x} ${228 + i * 160} q10 -30 38 -20 q20 -22 42 2 q28 -4 28 18 Z`} fill="#9A7AD8" opacity={0.45} />; })}
    </g>
    <path d="M470 700 L800 700 L960 1160 H330 Z" fill="url(#f7-dav)" opacity={0.8 + 0.12 * Math.sin(t * 7)} />
    {[[626, 576], [660, 574], [694, 572]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6} fill={i === 1 ? '#7CF0A0' : '#FFC46B'} opacity={0.6 + 0.4 * Math.sin(t * 3 + i)} />)}
    {/* fırın sapındaki havlu */}
    <g transform={`translate(424 1562) rotate(${Math.sin(t * 1.4) * 1.6})`}>
      <path d={`M-40 -14 L44 16 L${46 + Math.sin(t * 2) * 5} 186 Q0 ${176 + Math.sin(t * 2.4) * 7} ${-40 + Math.sin(t * 2) * 5} 152 Z`} fill="#7E2F3E" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M-22 -4 L-20 160 M20 10 L24 176" stroke="#5A1E30" strokeWidth={5} opacity={0.7} /><path d="M-40 112 Q0 132 45 142 M-40 126 Q0 146 45 156" stroke="#E8A878" strokeWidth={4} fill="none" />
    </g>
    {/* ocak alevi */}
    {gaz > 0 && Array.from({ length: 13 }, (_, i) => {
      const a = (i / 12) * Math.PI, x = 598 + Math.cos(a) * 66, y = 1362 + Math.sin(a) * 15, h = (19 + 6 * Math.sin(t * 21 + i * 1.7)) * gaz;
      return <g key={i}><path d={`M${x - 7} ${y} Q${x - 8} ${y - h * 0.5} ${x} ${y - h} Q${x + 8} ${y - h * 0.5} ${x + 7} ${y} Z`} fill="#4FA8FF" opacity={0.95} /><path d={`M${x - 3} ${y} Q${x - 3} ${y - h * 0.3} ${x} ${y - h * 0.55} Q${x + 3} ${y - h * 0.3} ${x + 3} ${y} Z`} fill="#D8F4FF" /></g>;
    })}
    {/* tavadaki yağ */}
    <ellipse cx={602} cy={1314} rx={90} ry={26} fill="#E0962A" opacity={0.85} /><path d="M524 1306 Q560 1290 620 1290" stroke="#FFE9A8" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.9} />
    {yag > 0 && Array.from({ length: 12 }, (_, i) => { const ph = (t * 1.8 + r1(i + 20)) % 1; return <ellipse key={i} cx={602 + (r1(i + 21) - 0.5) * 150} cy={1314 + (r1(i + 22) - 0.5) * 30} rx={(4 + r1(i + 23) * 8) * ph} ry={(2.5 + r1(i + 23) * 4) * ph} fill="none" stroke="#FFF0B8" strokeWidth={2.6} opacity={yag * (1 - ph)} />; })}
    <path d="M394 1322 Q440 1302 490 1310" stroke="#6E6A86" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

/** rampa: yarış flamaları, sallanan lamba ışığı, masada buharı tüten kupa. */
export const RampaCan: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs><linearGradient id="f7-lam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF0B8" stopOpacity={0.5} /><stop offset="1" stopColor="#FFF0B8" stopOpacity={0} /></linearGradient></defs>
    <path d={`M430 336 H650 L${800 + Math.sin(t * 1.3) * 34} 1060 H${290 + Math.sin(t * 1.3) * 34} Z`} fill="url(#f7-lam)" opacity={0.75} />
    <circle cx={539} cy={326} r={34 + 3 * Math.sin(t * 8)} fill="#FFF6D0" opacity={0.6} />
    {/* flamalar */}
    <g transform="translate(0 48)">
    <path d="M-10 432 Q270 540 540 470 T1090 430" stroke={INK} strokeWidth={6} fill="none" />
    {Array.from({ length: 13 }, (_, i) => {
      const u = (i + 0.5) / 13, x = -10 + u * 1100;
      const q = u < 0.5 ? u * 2 : (u - 0.5) * 2;
      const y = u < 0.5 ? (1 - q) * (1 - q) * 432 + 2 * q * (1 - q) * 540 + q * q * 470 : (1 - q) * (1 - q) * 470 + 2 * q * (1 - q) * 400 + q * q * 430;
      return <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(t * 3 + i * 0.7) * 7})`}><path d="M-28 0 H28 L0 62 Z" fill={['#E8413A', '#FFF4DC', '#3BA7B5', '#FFC46B'][i % 4]} stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d="M-16 7 L-3 40" stroke="#fff" strokeWidth={4} opacity={0.45} strokeLinecap="round" /></g>;
    })}
    </g>
    {/* masanın altındaki dolap çekmeceleri ve uyuyan kedi */}
    {[[420, 640], [670, 890]].map(([a, b]) => <g key={a}><rect x={a} y={1452} width={b - a} height={296} rx={10} fill="#241A48" stroke="#3E2F6A" strokeWidth={5} /><path d={`M${a} 1612 H${b}`} stroke="#3E2F6A" strokeWidth={5} /><path d={`M${(a + b) / 2 - 34} 1650 h68`} stroke={INK} strokeWidth={13} strokeLinecap="round" /><path d={`M${(a + b) / 2 - 34} 1649 h68`} stroke="#A9683A" strokeWidth={7} strokeLinecap="round" /></g>)}
    <g transform={`translate(880 1816) scale(1 ${1 + 0.025 * Math.sin(t * 2.6)})`}>
      <ellipse cx={0} cy={4} rx={140} ry={16} fill="#000" opacity={0.4} />
      <path d={`M100 -14 q74 6 ${66 + 8 * Math.sin(t * 2)} -${46 + 16 * Math.sin(t * 2)}`} stroke={INK} strokeWidth={33} fill="none" strokeLinecap="round" /><path d={`M100 -14 q74 6 ${66 + 8 * Math.sin(t * 2)} -${46 + 16 * Math.sin(t * 2)}`} stroke="#E08A3E" strokeWidth={23} fill="none" strokeLinecap="round" />
      <path d="M-86 0 Q-100 -92 10 -98 Q118 -96 122 0 Z" fill="#E08A3E" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M-6 -94 q10 22 -2 40 M34 -94 q12 22 2 42 M72 -82 q12 18 6 36" stroke="#A8541C" strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d="M-134 -10 Q-142 -50 -128 -82 L-104 -64 Q-90 -68 -76 -64 L-52 -82 Q-40 -46 -50 -10 Q-92 14 -134 -10 Z" fill="#F0A050" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M-90 -62 v15 M-103 -60 l3 12 M-77 -60 l-3 12" stroke="#A8541C" strokeWidth={6} strokeLinecap="round" /><path d="M-120 -34 q9 9 18 0 M-78 -34 q9 9 18 0 M-96 -18 q6 6 6 0 q0 6 6 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" /><path d="M-94 -24 h8 l-4 5 Z" fill="#E86A6A" stroke={INK} strokeWidth={2} />
    </g>
    {/* pencereden giren ışık tozu */}
    {Array.from({ length: 12 }, (_, i) => { const ph = (t * 0.09 + r1(i + 31)) % 1; return <circle key={i} cx={1040 - ph * 420} cy={480 + r1(i + 32) * 420 + ph * 160} r={3 + r1(i + 33) * 3} fill="#FFF4C4" opacity={0.7 * Math.sin(ph * Math.PI)} />; })}
  </g>
);

/** mw-ic: titreşen lamba, duvarda perçin ve yoğuşan damlalar. */
export const IcCan: React.FC<{ t: number; ter?: number }> = ({ t, ter = 0.5 }) => (
  <g>
    <path d="M700 370 H815 L900 1180 H330 Z" fill="#FFE2A0" opacity={0.08 + 0.02 * Math.sin(t * 23)} />
    <ellipse cx={758} cy={360} rx={70} ry={26} fill="#FFF3C4" opacity={0.55 + 0.15 * Math.sin(t * 19)} />
    {[[300, 560], [790, 560], [300, 1290], [790, 1290], [160, 330], [955, 330], [160, 1560], [955, 1560]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={9} fill="#8A6A86" stroke={INK} strokeWidth={3} /><path d={`M${x - 5} ${y - 3} l10 6`} stroke={INK} strokeWidth={2.6} /></g>)}
    {Array.from({ length: 26 }, (_, i) => {
      const sag = i % 2, x = sag ? 850 + r1(i + 400) * 90 : 165 + r1(i + 400) * 90, h = 480 + r1(i + 401) * 760, a = i % 5 === 0 ? ((t * 0.35 + r1(i + 402)) % 1) * 240 : 0;
      const r = 4 + r1(i + 403) * 6;
      return <g key={i} opacity={ter}><path d={`M${x} ${h + a - r * 1.7} Q${x + r} ${h + a} ${x} ${h + a + r} Q${x - r} ${h + a} ${x} ${h + a - r * 1.7} Z`} fill="#E8F6FF" fillOpacity={0.6} stroke="#fff" strokeWidth={1.4} />{a > 0 && <path d={`M${x} ${h} V${h + a - r * 2}`} stroke="#fff" strokeWidth={2} opacity={0.35} />}</g>;
    })}
  </g>
);

/** Perspektifli fayans zemin (mutfaklar). */
export const Fayans: React.FC<{ y: number }> = ({ y }) => {
  const s0 = y + 34, H = 1930 - s0;
  const sat = [0, 0.16, 0.42, 1];
  return (
    <g>
      <defs><linearGradient id="f7-fay" x1="0" y1="0" x2="1" y2="0.25"><stop offset="0" stopColor="#4A3468" /><stop offset="0.6" stopColor="#33224E" /><stop offset="1" stopColor="#1E1434" /></linearGradient></defs>
      <rect x={0} y={y} width={1080} height={36} fill="#170E28" /><path d={`M0 ${y + 2} H1080`} stroke="#6E4688" strokeWidth={4} opacity={0.7} />
      <rect x={0} y={s0} width={1080} height={H} fill="url(#f7-fay)" />
      {[0, 1, 2].map((r) => Array.from({ length: 14 }, (_, c) => {
        if ((r + c) % 2) return null;
        const X = (k: number, v: number) => 540 + (k - 7) * (108 + 90 * v);
        const a = sat[r], b = sat[r + 1];
        return <path key={`${r}${c}`} d={`M${X(c, a)} ${s0 + a * H} L${X(c + 1, a)} ${s0 + a * H} L${X(c + 1, b)} ${s0 + b * H} L${X(c, b)} ${s0 + b * H} Z`} fill="#7A5A9E" opacity={0.3} />;
      }))}
      <path d={`M0 ${s0} H1080`} stroke="#0C0618" strokeWidth={5} /><ellipse cx={640} cy={s0 + 34} rx={320} ry={15} fill="#FFB25C" opacity={0.13} />
    </g>
  );
};

/** Anlatım sahnelerinin duvarı: petek doku, sallanan lambalar, raflar ve kaynayan cam kaplar. */
export const ArkaCan: React.FC<{ t: number; vurgu: string; isik: string }> = ({ t, vurgu, isik }) => {
  const kap = (x: number, y: number, tip: number, k: number) => {
    const c = [vurgu, '#FF8A7A', '#8FD3FF', '#FFC46B', '#B79BFF'][k % 5];
    const kb = [0, 1, 2].map((i) => { const ph = (t * 0.8 + i / 3 + k * 0.21) % 1; return <circle key={i} cx={-9 + i * 9} cy={-8 - ph * 30} r={3.4} fill="#fff" opacity={Math.sin(ph * Math.PI)} />; });
    return (
      <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
        {tip === 0 && <><path d="M-12 -86 H12 V-56 L32 -6 Q32 0 26 0 H-26 Q-32 0 -32 -6 L-12 -56 Z" fill="#fff" fillOpacity={0.12} /><path d="M-22 -30 H22 L31 -6 Q31 -2 26 -2 H-26 Q-31 -2 -31 -6 Z" fill={c} opacity={0.8} />{kb}<path d="M-12 -86 H12 V-56 L32 -6 Q32 0 26 0 H-26 Q-32 0 -32 -6 L-12 -56 Z M-16 -87 H16" fill="none" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" /></>}
        {tip === 1 && <><rect x={-24} y={-66} width={48} height={66} rx={9} fill={c} opacity={0.65} stroke={INK} strokeWidth={4.5} /><rect x={-27} y={-80} width={54} height={16} rx={5} fill="#A9683A" stroke={INK} strokeWidth={4.5} /><path d="M-14 -54 V-14" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.6} /></>}
        {tip === 2 && <><path d="M-22 -34 H22 L16 0 H-16 Z" fill="#C8683A" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />{[-50, -22, 8, 34, 60].map((a, i) => <path key={i} d="M0 -34 Q-11 -62 0 -92 Q11 -62 0 -34 Z" fill="#5FB06A" stroke={INK} strokeWidth={3.5} transform={`rotate(${a + Math.sin(t * 1.5 + i) * 4} 0 -34)`} />)}</>}
        {tip === 3 && [['#E8413A', 0], ['#3BA7B5', 1], ['#FFC46B', 2]].map(([r, i]) => <g key={i}><rect x={-30 + (i as number) * 20} y={-78 + (i as number) * 7} width={20} height={78 - (i as number) * 7} rx={3} fill={r as string} stroke={INK} strokeWidth={4} /><path d={`M${-25 + (i as number) * 20} ${-58} h10`} stroke="#fff" strokeWidth={4} opacity={0.6} /></g>)}
      </g>
    );
  };
  return (
    <g>
      <defs>
        <pattern id="f7-pet" width={96} height={166} patternUnits="userSpaceOnUse"><path d="M48 0 L96 28 V83 L48 111 L0 83 V28 Z M48 111 V166 M0 83 V28" fill="none" stroke={isik} strokeWidth={3} /></pattern>
        <linearGradient id="f7-dus" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.9} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
      </defs>
      <rect width={1080} height={1640} fill="url(#f7-pet)" opacity={0.09} />
      {/* sarkan lambalar */}
      {[[120, 96], [520, 70]].map(([x, h], i) => (
        <g key={i} transform={`rotate(${Math.sin(t * 1.2 + i * 2) * 3} ${x} -60)`}>
          <path d={`M${x - 46} ${h + 34} L${x - 190} 720 H${x + 190} L${x + 46} ${h + 34} Z`} fill="url(#f7-dus)" opacity={0.13} />
          <path d={`M${x} -60 V${h}`} stroke={INK} strokeWidth={7} /><circle cx={x} cy={h + 36} r={19} fill="#FFF6D0" /><circle cx={x} cy={h + 36} r={40} fill={isik} opacity={0.3} />
          <path d={`M${x - 58} ${h + 36} Q${x - 50} ${h} ${x} ${h - 6} Q${x + 50} ${h} ${x + 58} ${h + 36} Z`} fill={vurgu} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d={`M${x - 38} ${h + 22} q8 -16 24 -19`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
        </g>
      ))}
      {/* raflar */}
      <g opacity={0.62}>
        {[[-10, 250, 610], [830, 1100, 560], [-10, 200, 1130], [880, 1100, 960]].map(([a, b, y], i) => (
          <g key={i}>
            <path d={`M${a < 0 ? b - 34 : a + 34} ${y + 20} v34 q0 10 ${a < 0 ? -30 : 30} 14`} stroke={INK} strokeWidth={8} fill="none" />
            {[0, 1, 2].map((k) => { const x = a + 46 + k * 82; return x < b - 26 && x < 1080 ? kap(x, y, (i + k * 3) % 4, i * 3 + k) : null; })}
            <rect x={a} y={y} width={b - a} height={22} rx={5} fill="#8A5236" stroke={INK} strokeWidth={5} /><path d={`M${Math.max(8, a + 10)} ${y + 7} H${Math.min(1072, b - 10)}`} stroke="#E0A068" strokeWidth={4} />
          </g>
        ))}
      </g>
      {/* zemin tahtaları */}
      {[-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((k) => <path key={k} d={`M${540 + k * 110} 1642 L${540 + k * 260} 1920`} stroke="#0C0820" strokeWidth={5} opacity={0.55} />)}
      {[1684, 1756, 1860].map((y, i) => <path key={y} d={`M${i % 2 ? 0 : 200} ${y} h330 m260 0 h340`} stroke="#0C0820" strokeWidth={4} opacity={0.45} />)}
      <rect y={1628} width={1080} height={16} fill="#1A1030" /><path d="M0 1630 H1080" stroke={isik} strokeWidth={3} opacity={0.5} />
      {/* ön plandaki deney takımı */}
      <g transform="translate(0 1846)">
        <ellipse cx={250} cy={4} rx={250} ry={16} fill="#000" opacity={0.35} />
        <g transform="translate(96 0) scale(1.35)">{kap(0, 0, 0, 1)}</g><g transform="translate(196 6) scale(1.2)">{kap(0, 0, 1, 2)}</g>
        <g transform="translate(330 4)"><rect x={-68} y={-28} width={136} height={28} rx={5} fill="#C8483A" stroke={INK} strokeWidth={5} /><rect x={-58} y={-54} width={118} height={26} rx={5} fill="#3B7FB5" stroke={INK} strokeWidth={5} /><path d="M-56 -14 H40 M-46 -41 H34" stroke="#FFF4DC" strokeWidth={6} opacity={0.8} />
          <g transform="translate(4 -62) rotate(-16)"><path d="M26 0 H70" stroke={INK} strokeWidth={17} strokeLinecap="round" /><path d="M26 0 H70" stroke="#A9683A" strokeWidth={9} strokeLinecap="round" /><circle r={29} fill="#CFEFFF" fillOpacity={0.45} stroke={INK} strokeWidth={13} /><circle r={29} fill="none" stroke="#D9A05A" strokeWidth={7} /><path d="M-15 -7 q4 -10 13 -12" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" /></g>
        </g>
      </g>
    </g>
  );
};

/** deniz-guverte: titreyen fenerler, güvertede sıçrayan yağmur, küpeşteyi aşan dalga. */
export const GuverteCan: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {[[892, 470, 150], [280, 590, 90]].map(([x, y, r], i) => <g key={i}><circle cx={x} cy={y} r={r * (1 + 0.05 * Math.sin(t * 13 + i))} fill="#FFB25C" opacity={0.2 + 0.06 * Math.sin(t * 19 + i)} /><path d={`M${x} ${y + 22} q-13 -20 0 -${44 + 6 * Math.sin(t * 16 + i)} q13 24 0 44`} fill="#FFF0B0" opacity={0.9} /></g>)}
    {/* güverteye çarpan damlalar */}
    {Array.from({ length: 26 }, (_, i) => {
      const k = Math.floor(t * 3.2 + r1(i + 610)), ph = (t * 3.2 + r1(i + 610)) % 1, x = 300 + r1(i * 7 + k) * 430, y = 1280 + r1(i * 11 + k) * 560;
      return <g key={i} opacity={(1 - ph) * 0.85} stroke="#E8E0FF" fill="none" strokeLinecap="round"><ellipse cx={x} cy={y} rx={5 + ph * 20} ry={2 + ph * 6} strokeWidth={2.6} /><path d={`M${x - 5} ${y - 4} l${-7 * ph - 3} ${-16 * ph} M${x + 5} ${y - 4} l${7 * ph + 3} ${-16 * ph}`} strokeWidth={3} /></g>;
    })}
    {/* küpeşteden aşan serpinti */}
    {Array.from({ length: 34 }, (_, i) => {
      const ph = (t * 0.55 + r1(i + 640) * 0.3) % 1, x = 640 + r1(i + 641) * 440, v = 160 + r1(i + 642) * 320;
      return <circle key={i} cx={x - ph * 120} cy={1010 + r1(i + 643) * 60 - v * ph + 620 * ph * ph} r={4 + r1(i + 644) * 9} fill="#FFF8EC" stroke="#8E7AC8" strokeWidth={1.6} opacity={0.9 * (1 - ph)} />;
    })}
  </g>
);

/** gol: su altından geçen balıklar, nilüferler, yusufçuk ve ördek. */
export const GolCan: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {[[300, 640, 0], [640, 1350, 2], [360, 1260, 4]].map(([x0, y0, k], i) => {
      const a = t * 0.6 + k, x = x0 + Math.cos(a) * 90, y = y0 + Math.sin(a) * 60;
      return <g key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90})`} opacity={0.55}><path d={`M-28 0 q-16 ${10 * Math.sin(t * 9 + i)} -30 ${-13 + 10 * Math.sin(t * 9 + i)} v26 Z`} fill="#C8502E" /><ellipse rx={32} ry={13} fill="#E8743E" /><path d="M-8 -11 q9 11 0 22" stroke="#FFE2C0" strokeWidth={6} fill="none" /></g>;
    })}
    {[[250, 560, 46], [330, 500, 34], [250, 1400, 42], [340, 1470, 32], [800, 1130, 34]].map(([x, y, r], i) => (
      <g key={i} transform={`translate(${x + Math.sin(t * 0.8 + i) * 6} ${y + Math.cos(t * 0.7 + i) * 5}) rotate(${i * 70 + Math.sin(t * 0.6 + i) * 6})`}>
        <ellipse cx={4} cy={6} rx={r} ry={r * 0.86} fill="#1A0E22" opacity={0.3} /><path d={`M0 0 L${r} ${-r * 0.2} A${r} ${r * 0.86} 0 1 0 ${r} ${r * 0.2} Z`} fill="#5E9A5A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />{[40, 100, 160, 220, 300].map((a) => <path key={a} d={`M0 0 L${Math.cos((a * Math.PI) / 180) * r * 0.75} ${Math.sin((a * Math.PI) / 180) * r * 0.62}`} stroke="#A8D88A" strokeWidth={3} />)}
        {i % 2 === 0 && [0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx={11} cy={0} rx={13} ry={6} fill="#FFB0C8" stroke={INK} strokeWidth={2.4} transform={`rotate(${a})`} />)}{i % 2 === 0 && <circle r={6} fill="#FFE27A" stroke={INK} strokeWidth={2} />}
      </g>
    ))}
    {/* ördek ve dümen suyu */}
    <g transform={`translate(${700 - 40 * Math.sin(t * 0.5)} ${640 + 16 * Math.cos(t * 0.8)}) rotate(${-8 + 4 * Math.sin(t)})`}>
      <path d="M52 -20 L150 -46 M52 20 L150 46" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.6} /><ellipse cx={8} cy={8} rx={52} ry={30} fill="#1A0E22" opacity={0.3} /><path d="M-40 0 Q-20 -32 24 -24 L58 -4 Q40 26 6 28 Q-28 28 -40 0 Z" fill="#F6E6CC" stroke={INK} strokeWidth={4.5} /><path d="M-8 -16 Q26 -18 40 -4 M-8 14 Q22 18 38 6" stroke="#B9906A" strokeWidth={6} fill="none" strokeLinecap="round" /><circle cx={-40} cy={0} r={20} fill="#3E7A5A" stroke={INK} strokeWidth={4.5} /><path d="M-57 -7 L-78 0 L-57 7 Z" fill="#FFA63A" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><circle cx={-46} cy={-9} r={3} fill="#fff" />
    </g>
    {/* yusufçuk */}
    <g transform={`translate(${330 + 70 * Math.sin(t * 0.9)} ${820 + 50 * Math.sin(t * 1.7)}) rotate(${30 * Math.cos(t * 0.9)})`}>
      {[-1, 1].map((g) => [0, 1].map((k) => <ellipse key={`${g}${k}`} cx={g * 27} cy={-8 + k * 15} rx={27} ry={7 * (0.35 + 0.65 * Math.abs(Math.sin(t * 34 + k)))} fill="#D8F4FF" fillOpacity={0.75} stroke={INK} strokeWidth={2} transform={`rotate(${g * (k ? 14 : -14)} 0 0)`} />))}
      <path d="M0 -16 V46" stroke={INK} strokeWidth={11} strokeLinecap="round" /><path d="M0 -14 V44" stroke="#3BC0C8" strokeWidth={6} strokeLinecap="round" /><circle cy={-20} r={8} fill="#3BC0C8" stroke={INK} strokeWidth={3} />
    </g>
  </g>
);
