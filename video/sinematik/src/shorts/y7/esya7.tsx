/** Y7 Short'larının ayrıntılı eşyaları: hacim ışığı, dış çizgi, malzeme dokusu ve küçük canlı hareketlerle. */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { r1 } from '../y7sb/parcalar';

/** Bütün eşyaların ortak renk geçişleri; her sahnenin SVG'sine bir kez konur. */
export const Tanim7: React.FC = () => (
  <defs>
    <radialGradient id="e7-yum" cx="0.36" cy="0.28" r="0.85"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.55" stopColor="#FBF1DE" /><stop offset="1" stopColor="#D3B18C" /></radialGradient>
    <radialGradient id="e7-ciplak" cx="0.36" cy="0.28" r="0.85"><stop offset="0" stopColor="#FFF6C8" /><stop offset="0.6" stopColor="#FFCF72" /><stop offset="1" stopColor="#DB8128" /></radialGradient>
    <radialGradient id="e7-sari" cx="0.38" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFE07A" /><stop offset="0.6" stopColor="#FFAE24" /><stop offset="1" stopColor="#E2701A" /></radialGradient>
    <linearGradient id="e7-celik" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#F7F9FD" /><stop offset="0.45" stopColor="#C3CAD8" /><stop offset="0.55" stopColor="#E9EDF5" /><stop offset="1" stopColor="#8992A8" /></linearGradient>
    <linearGradient id="e7-ahsap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#EBAF6C" /><stop offset="1" stopColor="#A9683A" /></linearGradient>
    <linearGradient id="e7-su" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BDEBFF" /><stop offset="1" stopColor="#3F97E0" /></linearGradient>
    <linearGradient id="e7-sirke" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFEBA6" /><stop offset="1" stopColor="#D99A3E" /></linearGradient>
    <linearGradient id="e7-seramik" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stopColor="#FFF9EE" /><stop offset="0.55" stopColor="#EAD3B8" /><stop offset="1" stopColor="#B78A6C" /></linearGradient>
    <radialGradient id="e7-corba" cx="0.4" cy="0.4" r="0.7"><stop offset="0" stopColor="#FFB04E" /><stop offset="1" stopColor="#C9601C" /></radialGradient>
    <radialGradient id="e7-sogan" cx="0.34" cy="0.3" r="0.85"><stop offset="0" stopColor="#FFD08A" /><stop offset="0.5" stopColor="#E0913E" /><stop offset="1" stopColor="#92481A" /></radialGradient>
    <radialGradient id="e7-soganic" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F6EDD2" /><stop offset="1" stopColor="#D9C48E" /></radialGradient>
    <linearGradient id="e7-tekne" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B87A48" /><stop offset="1" stopColor="#5E351C" /></linearGradient>
    <radialGradient id="e7-metal" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.5" stopColor="#D5DAE4" /><stop offset="1" stopColor="#858DA2" /></radialGradient>
  </defs>
);

const YUM = (rx: number, ry: number) => `M0 ${-ry} C${rx * 0.72} ${-ry} ${rx} ${-ry * 0.2} ${rx} ${ry * 0.24} C${rx} ${ry * 0.76} ${rx * 0.56} ${ry} 0 ${ry} C${-rx * 0.56} ${ry} ${-rx} ${ry * 0.76} ${-rx} ${ry * 0.24} C${-rx} ${-ry * 0.2} ${-rx * 0.72} ${-ry} 0 ${-ry} Z`;
/** Kabuklu ya da kabuksuz (çıplak 0..1) yumurta; merkez 0,0. */
export const YumurtaD: React.FC<{ rx?: number; ry?: number; ciplak?: number; parla?: number }> = ({ rx = 40, ry = 52, ciplak = 0, parla = 0 }) => {
  const f = useCurrentFrame();
  const oyna = Math.sin(f / 8);
  return (
    <g>
      <path d={YUM(rx, ry)} fill="url(#e7-yum)" stroke={INK} strokeWidth={4} opacity={1 - ciplak} />
      {ciplak > 0 && (
        <g opacity={ciplak}>
          <path d={YUM(rx, ry)} fill="url(#e7-ciplak)" fillOpacity={0.88} stroke="#8A4A18" strokeWidth={4} />
          <path d={YUM(rx * 0.93, ry * 0.93)} fill="none" stroke="#FFF6D8" strokeWidth={2.5} opacity={0.75} />
          <circle cx={oyna * 2} cy={ry * 0.16 + Math.cos(f / 10) * 1.5} r={rx * 0.52} fill="url(#e7-sari)" opacity={0.8 + 0.2 * parla} />
          <path d={`M${rx * 0.2} ${-ry * 0.55} q${rx * 0.35} ${ry * 0.2} ${rx * 0.42} ${ry * 0.5} M${-rx * 0.62} ${ry * 0.3} q${rx * 0.1} ${ry * 0.24} ${rx * 0.36} ${ry * 0.38}`} stroke="#C8743A" strokeWidth={1.6} fill="none" opacity={0.5} />
        </g>
      )}
      {/* gözenekler */}
      {ciplak < 0.6 && Array.from({ length: 16 }, (_, i) => { const a = r1(i + 5) * 6.28, d = Math.sqrt(r1(i + 6)) * 0.78; return <circle key={i} cx={Math.cos(a) * d * rx} cy={Math.sin(a) * d * ry + 3} r={0.8 + r1(i + 7) * 1.3} fill="#A8764A" opacity={0.45 * (1 - ciplak)} />; })}
      <path d={`M${rx * 0.72} ${ry * 0.1} Q${rx * 0.66} ${ry * 0.68} ${rx * 0.12} ${ry * 0.82}`} stroke="#FFB25C" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.55} />
      <ellipse cx={-rx * 0.36} cy={-ry * 0.42} rx={rx * 0.2} ry={ry * 0.27} fill="#fff" opacity={0.95} transform={`rotate(18 ${-rx * 0.36} ${-ry * 0.42})`} />
      <circle cx={-rx * 0.52} cy={ry * 0.05} r={rx * 0.07} fill="#fff" opacity={0.8} />
    </g>
  );
};

/** Şef bıçağı: elden (0,0) aşağı doğru; toplam boy ~170. */
export const BicakD: React.FC<{ boy?: number }> = ({ boy = 162 }) => {
  const f = useCurrentFrame();
  const p = ((f * 2.4) % 150) / 100;
  return (
    <g>
      <clipPath id="e7-bic"><path d={`M-9 48 H13 L11 ${boy - 34} Q8 ${boy - 8} -8 ${boy} Z`} /></clipPath>
      <path d={`M-9 48 H13 L11 ${boy - 34} Q8 ${boy - 8} -8 ${boy} Z`} fill="url(#e7-celik)" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <g clipPath="url(#e7-bic)">
        <path d={`M8 50 L6 ${boy - 36} Q3 ${boy - 14} -8 ${boy}`} stroke="#fff" strokeWidth={2.4} fill="none" />
        {p < 1 && <path d={`M-20 ${40 + p * boy} l44 -20 v16 l-44 20 Z`} fill="#fff" opacity={0.75} />}
      </g>
      <rect x={-10} y={42} width={24} height={9} rx={3} fill="#8992A8" stroke={INK} strokeWidth={3} />
      <path d="M-9 -16 Q0 -22 10 -16 L11 42 H-8 Q-12 14 -9 -16 Z" fill="#4A2A22" stroke={INK} strokeWidth={3.5} />
      <path d="M-5 -10 Q-7 14 -4 36" stroke="#8E5A44" strokeWidth={3} fill="none" strokeLinecap="round" />
      {[-6, 12, 31].map((y) => <circle key={y} cx={2} cy={y} r={2.8} fill="#E3C27A" stroke={INK} strokeWidth={1.2} />)}
    </g>
  );
};

/** Çatal: elden aşağı, uç ~156. */
export const CatalD: React.FC = () => (
  <g>
    <path d="M0 -14 V104" stroke={INK} strokeWidth={15} strokeLinecap="round" />
    <path d="M0 -14 V104" stroke="#C3CAD8" strokeWidth={9} strokeLinecap="round" />
    <path d="M-2 -8 V92" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
    <path d="M-15 112 Q-16 98 0 97 Q16 98 15 112 V154 M-5 112 V158 M5 112 V158 M-15 112 V154" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M-15 113 Q-15 101 0 101 Q15 101 15 113 Z" fill="#C3CAD8" stroke="#C3CAD8" strokeWidth={5} />
    <path d="M-15 112 V154 M-5 112 V158 M5 112 V158 M15 112 V154" stroke="#DDE2EC" strokeWidth={4.4} strokeLinecap="round" />
  </g>
);

/** Cam kâse; (0,0) = taban ortası, ağız y=-40, yarı genişlik 80. İçindekiler children ile arkada kalır. */
export const CamKase: React.FC<{ su?: boolean; children?: React.ReactNode }> = ({ su = true, children }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <ellipse cx={6} cy={20} rx={84} ry={13} fill="#1A0E22" opacity={0.4} />
      <ellipse cx={0} cy={-40} rx={80} ry={13} fill="#CFEFFF" fillOpacity={0.16} stroke="#EAF8FF" strokeWidth={2.5} opacity={0.8} />
      {children}
      {su && <path d={`M-74 -20 Q-38 ${-26 + Math.sin(f / 5) * 3} 0 -20 T74 -20 Q66 13 0 14 Q-66 13 -74 -20 Z`} fill="url(#e7-su)" opacity={0.6} />}
      {su && [0, 1, 2, 3].map((i) => { const ph = ((f / 40) + i * 0.27) % 1; return <circle key={i} cx={-44 + i * 29} cy={8 - ph * 26} r={2.5 + (i % 2)} fill="#fff" opacity={0.7 * Math.sin(ph * Math.PI)} />; })}
      <path d="M-80 -40 Q-76 16 0 18 Q76 16 80 -40 Q0 -16 -80 -40 Z" fill="#D9F3FF" fillOpacity={0.2} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M-80 -40 Q0 -16 80 -40" stroke="#F4FCFF" strokeWidth={4.5} fill="none" strokeLinecap="round" />
      <path d="M-66 -24 Q-60 0 -34 7" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.75} />
      <path d="M62 -20 Q58 -4 44 3" stroke="#FFD08A" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
      <ellipse cx={0} cy={18} rx={34} ry={5} fill="#EAF8FF" opacity={0.6} stroke={INK} strokeWidth={2.5} />
    </g>
  );
};

/** Su bardağı; (0,0) = taban. aci ile eğilir, su yüzeyi dalgalanır. */
export const BardakD: React.FC<{ x: number; y: number; s?: number; aci?: number; dolu?: number }> = ({ x, y, s = 1, aci = 0, dolu = 0.7 }) => {
  const f = useCurrentFrame();
  const yy = -140 + 132 * (1 - dolu), w = 40 + 8 * dolu, d = Math.sin(f / 4) * 4;
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={48} ry={9} fill="#1A0E22" opacity={0.35} />
      <path d={`M${-w} ${yy + d} Q0 ${yy - d * 2} ${w} ${yy - d} L38 -6 Q0 4 -38 -6 Z`} fill="url(#e7-su)" opacity={0.85} />
      <ellipse cx={0} cy={yy} rx={w} ry={8} fill="#E2F7FF" opacity={0.85} />
      {[0, 1, 2, 3, 4].map((i) => { const ph = (f / 34 + i * 0.23) % 1; return <circle key={i} cx={-24 + i * 12} cy={-12 + ph * (yy + 16)} r={3 + (i % 3)} fill="#fff" opacity={0.75 * Math.sin(ph * Math.PI)} />; })}
      <path d="M-50 -150 L-40 -4 Q0 8 40 -4 L50 -150" fill="#DDEFF5" fillOpacity={0.2} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={0} cy={-150} rx={50} ry={10} fill="#F2FBFF" fillOpacity={0.3} stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-151} rx={46} ry={7} fill="none" stroke="#fff" strokeWidth={2.5} />
      <path d="M-34 -126 L-27 -22" stroke="#fff" strokeWidth={8} opacity={0.8} strokeLinecap="round" /><path d="M-18 -126 L-14 -60" stroke="#fff" strokeWidth={4} opacity={0.6} strokeLinecap="round" />
      <path d="M37 -120 L31 -26" stroke="#FFC98A" strokeWidth={5} opacity={0.7} strokeLinecap="round" />
    </g>
  );
};

/** Cam kapak (yandan). (x,y) kenar hizası, w yarı genişlik. */
export const KapakD: React.FC<{ x: number; y: number; w?: number; aci?: number }> = ({ x, y, w = 118, aci = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci})`}>
      <path d={`M${-w} 0 Q0 ${-w * 0.62} ${w} 0 Z`} fill="#AFC4DA" fillOpacity={0.72} stroke={INK} strokeWidth={4.5} />
      <path d={`M${-w * 0.76} -11 Q${-w * 0.3} ${-w * 0.33} ${w * 0.05} ${-w * 0.31}`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.85} strokeLinecap="round" />
      <path d={`M${w * 0.4} ${-w * 0.25} Q${w * 0.65} ${-w * 0.17} ${w * 0.8} -9`} stroke="#FFC98A" strokeWidth={5} fill="none" opacity={0.8} strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={-w * 0.5 + i * w * 0.2} cy={-13 - (i % 3) * 7 + ((f / 9 + i) % 4)} r={2 + (i % 2)} fill="#F0FAFF" opacity={0.8} />)}
      <rect x={-w - 5} y={-6} width={w * 2 + 10} height={13} rx={6.5} fill="url(#e7-celik)" stroke={INK} strokeWidth={4} />
      <circle cx={w * 0.34} cy={-w * 0.27} r={4.5} fill="#5A6378" stroke="#E9EDF5" strokeWidth={2} />
      <rect x={-8} y={-w * 0.31 - 13} width={16} height={14} fill="#8992A8" stroke={INK} strokeWidth={3} />
      <rect x={-26} y={-w * 0.31 - 34} width={52} height={23} rx={11} fill="#33262E" stroke={INK} strokeWidth={4} /><path d={`M-16 ${-w * 0.31 - 26} h22`} stroke="#9A7A86" strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};
/** Asılı kapak (önden). */
export const KapakOn: React.FC<{ r?: number }> = ({ r = 72 }) => (
  <g>
    <circle cx={6} cy={8} r={r} fill="#120818" opacity={0.4} />
    <circle r={r} fill="url(#e7-metal)" stroke={INK} strokeWidth={5} /><circle r={r - 9} fill="#A9BDD4" stroke="#6E7A92" strokeWidth={3} />
    <circle r={r - 26} fill="none" stroke="#DCE8F4" strokeWidth={3} opacity={0.7} />
    <path d={`M${-r * 0.66} ${-r * 0.3} A${r * 0.72} ${r * 0.72} 0 0 1 ${r * 0.05} ${-r * 0.72}`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.9} strokeLinecap="round" />
    <path d={`M${r * 0.66} ${r * 0.3} A${r * 0.72} ${r * 0.72} 0 0 1 ${r * 0.2} ${r * 0.7}`} stroke="#FFC98A" strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />
    <circle cx={r * 0.42} cy={-r * 0.36} r={4.5} fill="#4A5268" stroke="#fff" strokeWidth={1.5} />
    <circle r={19} fill="#33262E" stroke={INK} strokeWidth={4} /><circle cx={-5} cy={-6} r={6} fill="#A98A96" opacity={0.8} />
  </g>
);

/** Kesme tahtası: üst yüz görünür, damarlı, saplı. (0,0) = üst ön kenarın ortası. */
export const Tahta: React.FC<{ w?: number }> = ({ w = 300 }) => (
  <g>
    <ellipse cx={6} cy={26} rx={w * 0.56} ry={13} fill="#1A0E22" opacity={0.45} />
    <path d={`M${-w / 2 + 26} -24 H${w / 2 - 16} L${w / 2} 0 H${-w / 2} Z`} fill="#F0BC7E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d={`M${-w / 2 + 44} -17 H${w / 2 - 40} M${-w / 2 + 26} -8 q${w * 0.2} -7 ${w * 0.4} 0 t${w * 0.4} -1`} stroke="#C98A4C" strokeWidth={2.6} fill="none" strokeLinecap="round" />
    <rect x={-w / 2} y={-1} width={w} height={21} rx={6} fill="url(#e7-ahsap)" stroke={INK} strokeWidth={4} />
    <path d={`M${-w / 2 + 12} 7 h${w * 0.35} m18 0 h${w * 0.3} M${-w / 2 + 30} 13 h${w * 0.5}`} stroke="#7E4722" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
  </g>
);

const SOGAN = 'M0 -112 C26 -98 100 -66 100 2 C100 60 52 88 0 88 C-52 88 -100 60 -100 2 C-100 -66 -26 -98 0 -112 Z';
/** Soğan: kes<0.5 bütün, sonra iki yarım. */
export const SoganD: React.FC<{ kes?: number; buz?: number }> = ({ kes = 0, buz = 0 }) => {
  const f = useCurrentFrame();
  const kok = <path d="M-16 86 q-6 14 -13 17 M-7 88 q-1 13 -4 20 M3 88 q2 13 0 21 M12 87 q6 12 10 17" stroke="#E8D2A4" strokeWidth={3.6} fill="none" strokeLinecap="round" />;
  const ac = Math.min(1, Math.max(0, kes - 0.5) * 2);
  return (
    <g>
      <ellipse cx={4} cy={92} rx={106} ry={15} fill="#1A0E22" opacity={0.35} />
      {kok}
      {kes < 0.5 ? (
        <g>
          <path d="M-7 -106 Q-9 -140 -27 -153 M0 -108 Q2 -146 -5 -162 M6 -106 Q12 -138 27 -148" stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
          <path d="M-7 -106 Q-9 -140 -27 -153 M0 -108 Q2 -146 -5 -162 M6 -106 Q12 -138 27 -148" stroke="#C98A4C" strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d={SOGAN} fill="url(#e7-sogan)" stroke={INK} strokeWidth={5} />
          {[-1.35, -0.95, -0.5, 0, 0.5, 0.95, 1.35].map((k, i) => <path key={i} d={`M${k * 9} -101 C${k * 44} -64 ${k * 68} -8 ${k * 58} 34 Q${k * 42} 70 ${k * 12} 85`} stroke={i % 2 ? '#8E4A1C' : '#B86A28'} strokeWidth={i % 2 ? 2.4 : 3.4} fill="none" opacity={0.65} />)}
          <path d="M-62 -34 Q-82 -6 -70 26" stroke="#FFF0CC" strokeWidth={13} fill="none" strokeLinecap="round" opacity={0.85} /><circle cx={-47} cy={-52} r={7} fill="#FFF0CC" opacity={0.85} />
          {/* kabuktan kalkan zar */}
          <path d={`M66 -46 Q${102 + Math.sin(f / 9) * 4} -50 108 -22 Q98 -30 88 -14 Z`} fill="#D08436" stroke={INK} strokeWidth={3} />
        </g>
      ) : [-1, 1].map((g) => (
        <g key={g} transform={`translate(${g * 32 * ac} 0) rotate(${g * 7 * ac})`}>
          <path d={`M0 -112 C${g * 26} -98 ${g * 100} -66 ${g * 100} 2 C${g * 100} 60 ${g * 52} 88 0 88 Z`} fill="url(#e7-sogan)" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M0 -98 C${g * 22} -84 ${g * 88} -58 ${g * 88} 2 C${g * 88} 52 ${g * 46} 78 0 78 Z`} fill="url(#e7-soganic)" />
          {[0.78, 0.6, 0.42, 0.24].map((k, i) => <path key={k} d={`M0 ${-98 * k} C${g * 22 * k} ${-84 * k} ${g * 88 * k} ${-58 * k} ${g * 88 * k} 2 C${g * 88 * k} ${52 * k} ${g * 46 * k} ${78 * k} 0 ${78 * k}`} fill={i % 2 ? '#FFFDF4' : 'none'} fillOpacity={0.6} stroke={['#C9B06C', '#B9CC86', '#C9B06C', '#A9C46C'][i]} strokeWidth={3.8} />)}
          <path d={`M${g * 3} 74 l${g * 9} -15 l${g * 7} 15 Z`} fill="#CBB27A" />
          {[0, 1, 2].map((i) => { const ph = (f / 26 + i * 0.33) % 1; return <circle key={i} cx={g * (24 + i * 20)} cy={20 + ph * 40} r={3.6} fill="#E8FFD8" stroke="#8FB060" strokeWidth={1.2} opacity={Math.sin(ph * Math.PI)} />; })}
        </g>
      ))}
      {buz > 0 && (
        <g opacity={buz}>
          <path d={SOGAN} fill="#BFEBFF" opacity={0.42} />
          <path d="M-92 -20 q-4 30 6 40 q4 -14 10 -4 q4 22 10 4 q6 -12 10 0 M30 -92 q26 8 42 28 q-8 2 -8 12 q-8 -10 -14 0 q-4 -12 -12 -8" fill="#F4FCFF" stroke="#8CCBEA" strokeWidth={2.5} />
          {[[-74, -92], [92, -74], [-108, 34], [102, 44], [0, -30]].map(([a, b], i) => (
            <g key={i} transform={`translate(${a} ${b}) rotate(${f * 0.6 + i * 20}) scale(${0.9 + 0.2 * Math.sin(f / 7 + i)})`}>{[0, 60, 120].map((r) => <path key={r} d="M-18 0 H18 M-12 -5 L-7 0 L-12 5 M12 -5 L7 0 L12 5" stroke="#EAF8FF" strokeWidth={4} transform={`rotate(${r})`} strokeLinecap="round" fill="none" />)}</g>
          ))}
        </g>
      )}
    </g>
  );
};

/** Kavanoz; (0,0) = taban ortası; iç yarı genişlik 115, ağız y=-318. */
export const KavanozD: React.FC<{ t: number; ic?: React.ReactNode; kabarcik?: number }> = ({ t, ic, kabarcik = 0 }) => {
  const yuz = -238 + Math.sin(t * 2.4) * 2;
  return (
    <g>
      <ellipse cx={8} cy={4} rx={140} ry={18} fill="#1A0E22" opacity={0.45} />
      <ellipse cx={30} cy={16} rx={120} ry={12} fill="#FFD98A" opacity={0.22} />
      <path d={`M-115 ${yuz} H115 V-26 Q113 -5 92 -5 H-92 Q-113 -5 -115 -26 Z`} fill="url(#e7-sirke)" opacity={0.5} />
      {ic}
      {kabarcik > 0 && Array.from({ length: 46 }, (_, i) => {
        const ph = (t * (0.7 + r1(i + 10) * 0.7) + r1(i + 11)) % 1;
        const r = 3 + r1(i + 13) * 9;
        const x = (r1(i + 12) - 0.5) * (120 + 60 * ph) + Math.sin(t * 5 + i) * 6, y = -30 - ph * 205;
        return <g key={i} opacity={kabarcik * Math.min(1, (1 - ph) * 3)}><circle cx={x} cy={y} r={r} fill="#fff" fillOpacity={0.35} stroke="#fff" strokeWidth={2} /><circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.28} fill="#fff" /></g>;
      })}
      {/* sıvı yüzeyi ve köpük */}
      <ellipse cx={0} cy={yuz} rx={114} ry={14} fill="#FFF1BE" opacity={0.75} stroke="#E2B45A" strokeWidth={2.5} />
      {kabarcik > 0 && Array.from({ length: 22 }, (_, i) => <circle key={`k${i}`} cx={-104 + i * 9.9} cy={yuz + (r1(i + 60) - 0.5) * 16} r={(5 + r1(i + 61) * 8) * (0.8 + 0.2 * Math.sin(t * 9 + i))} fill="#FFFDF2" stroke="#E8CF94" strokeWidth={1.5} opacity={0.9 * kabarcik} />)}
      <path d="M-104 -288 Q-122 -274 -122 -250 V-28 Q-122 0 -94 0 H94 Q122 0 122 -28 V-250 Q122 -274 104 -288 Z" fill="#DDF2FF" fillOpacity={0.13} stroke={INK} strokeWidth={5} />
      <path d="M-104 -18 Q0 0 104 -18" stroke="#fff" strokeWidth={5} fill="none" opacity={0.5} strokeLinecap="round" />
      {/* vidalı ağız */}
      <path d="M-104 -318 V-288 H104 V-318" fill="#DDF2FF" fillOpacity={0.25} stroke={INK} strokeWidth={5} />
      <path d="M-100 -308 Q0 -298 100 -308 M-100 -297 Q0 -287 100 -297" stroke="#F2FBFF" strokeWidth={3.4} fill="none" opacity={0.85} />
      <ellipse cx={0} cy={-318} rx={104} ry={13} fill="#EAF8FF" fillOpacity={0.25} stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-319} rx={98} ry={9} fill="none" stroke="#fff" strokeWidth={2.6} opacity={0.9} />
      {/* yansımalar */}
      <path d="M-102 -254 V-52" stroke="#fff" strokeWidth={11} opacity={0.55} strokeLinecap="round" /><path d="M-84 -252 V-160" stroke="#fff" strokeWidth={5} opacity={0.45} strokeLinecap="round" />
      <path d="M105 -240 V-60" stroke="#FFC98A" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
      {/* ölçü çizgileri */}
      {[-60, -100, -140, -180].map((y, i) => <path key={y} d={`M${i % 2 ? 78 : 66} ${y} H92`} stroke="#fff" strokeWidth={3.4} opacity={0.65} strokeLinecap="round" />)}
    </g>
  );
};

/** Sirke şişesi; el (0,0)'da gövdenin ortasını tutar, ağız y≈-150. */
export const SirkeSise: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <path d="M-32 14 V-72 Q-32 -96 -15 -108 V-136 H15 V-108 Q32 -96 32 -72 V14 Q32 24 22 24 H-22 Q-32 24 -32 14 Z" fill="#E8F4E8" fillOpacity={0.35} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d={`M-27 -66 Q0 ${-72 + Math.sin(f / 4) * 5} 27 -66 V12 Q27 19 20 19 H-20 Q-27 19 -27 12 Z`} fill="url(#e7-sirke)" opacity={0.9} />
      <rect x={-19} y={-150} width={38} height={19} rx={5} fill="#D8483A" stroke={INK} strokeWidth={4} /><path d="M-12 -147 v12 M-4 -147 v12 M4 -147 v12 M12 -147 v12" stroke="#7E1F1A" strokeWidth={2.5} />
      <path d="M-23 -76 V-6" stroke="#fff" strokeWidth={6} opacity={0.75} strokeLinecap="round" />
      <rect x={-31} y={-62} width={62} height={34} fill="#FFF4DC" stroke={INK} strokeWidth={3} /><path d="M-26 -57 H26 M-26 -33 H26" stroke="#5BA36A" strokeWidth={2.6} />
      <text y={-40} textAnchor="middle" fontFamily={fontDuz} fontSize={14} fill={INK}>vinegar</text>
    </g>
  );
};

/** Kova (yağ dolu); el sapı tutar. */
export const Kova: React.FC<{ renk: string; dok: number }> = ({ renk, dok }) => (
  <g>
    <path d="M-31 2 Q0 -34 31 2" stroke={INK} strokeWidth={8} fill="none" /><path d="M-31 2 Q0 -34 31 2" stroke="#D8DCE6" strokeWidth={4} fill="none" />
    <path d="M-36 0 L36 0 L28 70 Q0 78 -28 70 Z" fill="url(#e7-celik)" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <path d="M-34 18 Q0 26 34 18 M-30 52 Q0 60 30 52" stroke="#5F6880" strokeWidth={3.4} fill="none" /><path d="M-24 14 L-19 62" stroke="#fff" strokeWidth={6} opacity={0.85} strokeLinecap="round" />
    <ellipse cx={0} cy={0} rx={36} ry={10} fill="#3A4258" stroke={INK} strokeWidth={4} /><ellipse cx={2} cy={2} rx={30} ry={7 - 2 * dok} fill={renk} /><path d="M-18 0 q10 -4 22 -2" stroke="#FFF4C4" strokeWidth={2.6} fill="none" strokeLinecap="round" />
    {[-31, 31].map((x) => <circle key={x} cx={x} cy={4} r={4} fill="#E3C27A" stroke={INK} strokeWidth={2} />)}
  </g>
);

/** İçecek kutusu ucu (yuvarlanırken görünen kapak). Dönen kısım. */
export const KutuKapak: React.FC<{ r: number; renk: string }> = ({ r, renk }) => (
  <g>
    <circle r={r} fill={renk} stroke={INK} strokeWidth={5} />
    <circle r={r * 0.86} fill="url(#e7-metal)" stroke={INK} strokeWidth={2.5} />
    <circle r={r * 0.72} fill="#B9C0CE" stroke="#7E879C" strokeWidth={2.4} />
    {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${r * 0.76} 0 H${r * 0.83}`} stroke="#8A93A8" strokeWidth={2} transform={`rotate(${i * 15})`} />)}
    <path d={`M0 ${-r * 0.1} C${r * 0.34} ${-r * 0.1} ${r * 0.36} ${-r * 0.62} 0 ${-r * 0.62} C${-r * 0.36} ${-r * 0.62} ${-r * 0.34} ${-r * 0.1} 0 ${-r * 0.1} Z`} fill="#A4ACBD" stroke="#6E7890" strokeWidth={2.2} />
    <rect x={-r * 0.15} y={-r * 0.16} width={r * 0.3} height={r * 0.62} rx={r * 0.15} fill="url(#e7-celik)" stroke={INK} strokeWidth={2.6} /><ellipse cx={0} cy={r * 0.29} rx={r * 0.075} ry={r * 0.1} fill="#7E879C" stroke={INK} strokeWidth={1.8} />
    <circle cy={-r * 0.03} r={r * 0.065} fill="#5F6880" />
    <path d={`M${r * 0.93} 0 m0 -5 v10`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </g>
);

/** Laboratuvar / yüzme gözlüğü; merkez köprü. */
export const GozlukD: React.FC<{ s?: number }> = ({ s = 1 }) => {
  const f = useCurrentFrame();
  const p = ((f * 1.5) % 130) / 100;
  return (
    <g transform={`scale(${s})`}>
      <path d="M-55 -4 Q-70 -8 -78 2 M55 -4 Q70 -8 78 2" stroke={INK} strokeWidth={15} fill="none" strokeLinecap="round" /><path d="M-55 -4 Q-70 -8 -78 2 M55 -4 Q70 -8 78 2" stroke="#FF8A3A" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M-8 -3 Q0 -9 8 -3" stroke={INK} strokeWidth={13} fill="none" /><path d="M-8 -3 Q0 -9 8 -3" stroke="#2A8FD8" strokeWidth={7} fill="none" />
      {[-1, 1].map((g) => (
        <g key={g} transform={`translate(${g * 30} 0)`}>
          <clipPath id={`e7-gz${g}`}><rect x={-23} y={-21} width={46} height={42} rx={18} /></clipPath>
          <rect x={-27} y={-25} width={54} height={50} rx={22} fill="none" stroke={INK} strokeWidth={5} />
          <rect x={-25} y={-23} width={50} height={46} rx={20} fill="#9BE8FF" fillOpacity={0.3} stroke="#2A8FD8" strokeWidth={6} />
          <g clipPath={`url(#e7-gz${g})`}><path d="M-20 12 L4 -24 H16 L-10 22 Z" fill="#fff" opacity={0.35} />{p < 1 && <path d={`M${-60 + p * 110} 26 l26 -56 h12 l-26 56 Z`} fill="#fff" opacity={0.5} />}</g>
          <path d="M-17 -9 q3 -8 11 -9" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

/** Su molekülü: parlak toplar, bağlar, yük işaretleri ve (sıcakken) titreşim halkaları. */
export const H2OD: React.FC<{ x: number; y: number; aci?: number; s?: number; sicak?: boolean }> = ({ x, y, aci = 0, s = 1, sicak }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
    <defs>
      <radialGradient id="e7-ok" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stopColor="#FF9A86" /><stop offset="0.5" stopColor="#EA4636" /><stop offset="1" stopColor="#98201E" /></radialGradient>
      <radialGradient id="e7-hi" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#C9B9A6" /></radialGradient>
    </defs>
    {sicak && <><circle r={48} fill="#FF7A2E" opacity={0.32} /><path d="M-46 -14 q-9 14 0 28 M46 -14 q9 14 0 28 M-14 -42 q14 -9 28 0" stroke="#FFF0B0" strokeWidth={4} fill="none" strokeLinecap="round" /></>}
    <path d="M0 0 L-24 21 M0 0 L24 21" stroke={INK} strokeWidth={13} strokeLinecap="round" /><path d="M0 0 L-24 21 M0 0 L24 21" stroke="#E9DCC8" strokeWidth={7} strokeLinecap="round" />
    {[-24, 24].map((c) => <g key={c}><circle cx={c} cy={21} r={13.5} fill="url(#e7-hi)" stroke={INK} strokeWidth={3} /><path d={`M${c - 5} 21 h10 M${c} 16 v10`} stroke="#7A5A3A" strokeWidth={2.6} strokeLinecap="round" /></g>)}
    <circle r={22.5} fill="url(#e7-ok)" stroke={INK} strokeWidth={3} /><path d="M-6 -1 h12" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" /><ellipse cx={-8} cy={-11} rx={7} ry={4.4} fill="#fff" opacity={0.85} transform="rotate(-32 -8 -11)" />
  </g>
);
