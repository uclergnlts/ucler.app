/**
 * 7 yeni Short'un storyboard kareleri için ortak parçalar.
 * Arka planlar Nano Banana (public/y7/*.png, public/o3/*.png); Çizgi ve nesneler kodla üstte.
 */
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { Cizgi, SDefs } from '../ortak';
import { ik, Poz } from '../sessiz/kit';

export const r1 = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const KREM = '#FFF4DC';
export const SARI = '#FFC46B';
export const MERCAN = '#FF7A4A';
export const MOR = '#22184A';

/** Çizgi pozu kısayolu: sag/sol = elin gitmesi gereken dünya noktası. */
export const poz = (o: Partial<Poz> & { sag?: [number, number]; sol?: [number, number] }, x: number, y: number, s = 1): Poz => ({
  x, y, s, golge: false,
  kolSag: o.sag ? ik(x, y, s, o.sag[0], o.sag[1], 1) : undefined,
  kolSol: o.sol ? ik(x, y, s, o.sol[0], o.sol[1], -1) : undefined,
  ...o,
});

let clipSay = 0;
/** Tezgâh/masa arkasında duran Çizgi: alt kısmı kırpılır. */
export const CizgiArkada: React.FC<{ p: Poz; kesY: number }> = ({ p, kesY }) => {
  const id = `kes-${clipSay++}`;
  return (
    <g>
      <defs>
        <clipPath id={id}><rect x={-200} y={-400} width={1480} height={kesY + 400} /></clipPath>
      </defs>
      <g clipPath={`url(#${id})`}><Cizgi {...p} /></g>
    </g>
  );
};

export const Baslik: React.FC<{ s: string; y?: number; renk?: string; boy?: number }> = ({ s, y = 300, renk = KREM, boy = 92 }) => (
  <div style={{ position: 'absolute', left: 50, right: 50, top: y, textAlign: 'center', fontFamily: fontDuz, fontSize: boy, lineHeight: 1.05, color: renk, WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 1, whiteSpace: 'pre-line' }}>{s}</div>
);

export const KucukYazi: React.FC<{ s: string; y?: number }> = ({ s, y = 1760 }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center' }}>
    <span style={{ fontFamily: fontDuz, fontSize: 38, color: KREM, background: 'rgba(14,17,23,0.72)', padding: '8px 22px', borderRadius: 14 }}>{s}</span>
  </div>
);

/** Ön gösterimden sonra geri sarma rozeti. */
export const GeriSar: React.FC = () => (
  <div style={{ position: 'absolute', left: 60, top: 64, fontFamily: fontDuz, fontSize: 54, color: KREM, background: 'rgba(14,17,23,0.7)', padding: '6px 22px', borderRadius: 16 }}>◀◀ 0.5 s</div>
);

/** Kare kabuğu: arka plan + svg katmanı + sabit logo; z = [ölçek, odak x, odak y] punch-in için. */
export const Kare: React.FC<{ ad: string; z?: [number, number, number]; karart?: number; children?: React.ReactNode; ust?: React.ReactNode }> = ({ ad, z, karart = 0, children, ust }) => (
  <AbsoluteFill style={{ background: '#0B0D16' }}>
    <div style={{ position: 'absolute', inset: 0, transform: z ? `scale(${z[0]})` : undefined, transformOrigin: z ? `${z[1]}px ${z[2]}px` : undefined }}>
      {ad && <Img src={staticFile(`${ad}.png`)} style={{ position: 'absolute', left: 0, top: -8, width: 1080, height: 1936, objectFit: 'cover' }} />}
      {karart > 0 && <div style={{ position: 'absolute', inset: 0, background: `rgba(14,10,30,${karart})` }} />}
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <SDefs />
        {children}
      </svg>
    </div>
    {ust}
    <div style={{ position: 'absolute', right: 44, top: 60, fontFamily: fontDuz, fontSize: 40, color: KREM, opacity: 0.85 }}>ucler.</div>
  </AbsoluteFill>
);

/* ---------------- nesneler ---------------- */

export const Yumurta: React.FC<{ x: number; y: number; r?: number; renk?: string; saydam?: boolean; aci?: number }> = ({ x, y, r = 60, renk = '#FFF8EA', saydam, aci = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci})`}>
    <ellipse cx={0} cy={r * 1.25} rx={r * 0.9} ry={r * 0.16} fill="#000" opacity={0.25} />
    <path d={`M0 ${-r * 1.3} C${r * 0.75} ${-r * 1.3} ${r} ${-r * 0.2} ${r} ${r * 0.3} C${r} ${r * 0.95} ${r * 0.55} ${r * 1.25} 0 ${r * 1.25} C${-r * 0.55} ${r * 1.25} ${-r} ${r * 0.95} ${-r} ${r * 0.3} C${-r} ${-r * 0.2} ${-r * 0.75} ${-r * 1.3} 0 ${-r * 1.3} Z`} fill={renk} fillOpacity={saydam ? 0.55 : 1} stroke={INK} strokeWidth={4} />
    {saydam && <circle cx={0} cy={r * 0.25} r={r * 0.5} fill="#FFB52E" opacity={0.85} />}
    <ellipse cx={-r * 0.4} cy={-r * 0.55} rx={r * 0.18} ry={r * 0.32} fill="#fff" opacity={0.6} transform={`rotate(20 ${-r * 0.4} ${-r * 0.55})`} />
  </g>
);

export const Kase: React.FC<{ x: number; y: number; w?: number; su?: boolean; children?: React.ReactNode }> = ({ x, y, w = 150, su = true, children }) => (
  <g transform={`translate(${x} ${y})`}>
    {children}
    {su && <ellipse cx={0} cy={-w * 0.32} rx={w * 0.92} ry={w * 0.16} fill="#8FD3FF" opacity={0.55} />}
    <path d={`M${-w} ${-w * 0.35} Q${-w} ${w * 0.4} 0 ${w * 0.4} Q${w} ${w * 0.4} ${w} ${-w * 0.35} Z`} fill="#F4EEDD" stroke={INK} strokeWidth={4} />
    <path d={`M${-w * 0.8} ${-w * 0.15} q${w * 0.3} ${w * 0.4} ${w * 0.6} ${w * 0.42}`} stroke="#fff" strokeWidth={6} opacity={0.6} fill="none" strokeLinecap="round" />
  </g>
);

export const Catal: React.FC<{ x: number; y: number; aci?: number; s?: number }> = ({ x, y, aci = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
    <rect x={-8} y={0} width={16} height={150} rx={8} fill="#C9CED8" stroke={INK} strokeWidth={3} />
    <path d="M-22 0 V-60 M-7 0 V-64 M7 0 V-64 M22 0 V-60 M-24 0 Q0 20 24 0" stroke="#C9CED8" strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M-22 0 V-60 M-7 0 V-64 M7 0 V-64 M22 0 V-60" stroke={INK} strokeWidth={2} fill="none" opacity={0.4} />
  </g>
);

export const Patlama: React.FC<{ x: number; y: number; r?: number; sari?: boolean }> = ({ x, y, r = 200, sari = true }) => {
  const n = 14;
  const yildiz = Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.45 : r * (0.85 + r1(i) * 0.3);
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
  }).join(' ');
  return (
    <g>
      <circle cx={x} cy={y} r={r * 1.5} fill="#FFF4DC" opacity={0.25} />
      <polygon points={yildiz} fill="#FFF4DC" stroke={INK} strokeWidth={5} />
      <circle cx={x} cy={y} r={r * 0.32} fill={SARI} />
      {Array.from({ length: 16 }, (_, i) => {
        const a = r1(i + 3) * Math.PI * 2;
        const d = r * (1 + r1(i + 4) * 1.4);
        const sr = 10 + r1(i + 5) * 22;
        return <path key={i} d={`M${x + Math.cos(a) * d} ${y + Math.sin(a) * d} l${sr} ${-sr * 0.4} l${-sr * 0.3} ${sr} z`} fill={sari && i % 2 ? '#FFB52E' : '#FFF8EA'} stroke={INK} strokeWidth={3} />;
      })}
    </g>
  );
};

export const Bardak: React.FC<{ x: number; y: number; s?: number; aci?: number; dolu?: number }> = ({ x, y, s = 1, aci = 0, dolu = 0.7 }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
    <path d={`M-44 ${-140 + 140 * (1 - dolu)} H44 L38 0 H-38 Z`} fill="#8FD3FF" opacity={0.7} />
    <path d="M-50 -150 H50 L40 0 H-40 Z" fill="#DDEFF5" fillOpacity={0.3} stroke={INK} strokeWidth={4} />
    <path d="M-32 -120 L-26 -20" stroke="#fff" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
  </g>
);

export const Damla: React.FC<{ x: number; y: number; r?: number; renk?: string }> = ({ x, y, r = 12, renk = '#8FD3FF' }) => (
  <path d={`M${x} ${y - r * 1.8} Q${x + r} ${y - r * 0.2} ${x} ${y + r} Q${x - r} ${y - r * 0.2} ${x} ${y - r * 1.8} Z`} fill={renk} stroke={INK} strokeWidth={2.5} />
);

/** Tava alevi: x merkez, y tava ağzı. */
export const Alevler: React.FC<{ x: number; y: number; w?: number; h?: number }> = ({ x, y, w = 240, h = 260 }) => (
  <g>
    <ellipse cx={x} cy={y - h * 0.5} rx={w * 1.1} ry={h * 0.9} fill="#FF9A2E" opacity={0.18} />
    {Array.from({ length: 7 }, (_, i) => {
      const u = i / 6 - 0.5;
      const hh = h * (0.55 + 0.45 * (1 - Math.abs(u) * 1.6) + r1(i) * 0.2);
      const xx = x + u * w;
      return (
        <g key={i}>
          <path d={`M${xx - 40} ${y} C${xx - 50} ${y - hh * 0.5} ${xx - 10} ${y - hh * 0.7} ${xx + 4} ${y - hh} C${xx + 20} ${y - hh * 0.6} ${xx + 50} ${y - hh * 0.45} ${xx + 40} ${y} Z`} fill="#FF7A2E" />
          <path d={`M${xx - 24} ${y} C${xx - 28} ${y - hh * 0.35} ${xx - 4} ${y - hh * 0.5} ${xx + 4} ${y - hh * 0.65} C${xx + 14} ${y - hh * 0.4} ${xx + 30} ${y - hh * 0.3} ${xx + 24} ${y} Z`} fill="#FFD25E" />
        </g>
      );
    })}
  </g>
);

export const AlevTopu: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 300 }) => (
  <g>
    <ellipse cx={x} cy={y} rx={r * 1.6} ry={r * 1.3} fill="#FF9A2E" opacity={0.25} />
    {Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2;
      const d = r * (0.45 + r1(i + 20) * 0.45);
      const rr = r * (0.3 + r1(i + 21) * 0.25);
      return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.8} r={rr} fill={i % 3 === 0 ? '#FF5A2A' : '#FF8A2E'} />;
    })}
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const d = r * (0.2 + r1(i + 40) * 0.35);
      return <circle key={`i${i}`} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.8} r={r * (0.2 + r1(i + 41) * 0.15)} fill="#FFD25E" />;
    })}
    <circle cx={x} cy={y} r={r * 0.25} fill="#FFF4C4" />
    {Array.from({ length: 18 }, (_, i) => {
      const a = r1(i + 60) * Math.PI * 2;
      const d = r * (1.1 + r1(i + 61) * 0.6);
      return <circle key={`d${i}`} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.8} r={5 + r1(i + 62) * 8} fill="#FFB347" />;
    })}
  </g>
);

export const Kapak: React.FC<{ x: number; y: number; w?: number; aci?: number }> = ({ x, y, w = 150, aci = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci})`}>
    <path d={`M${-w} 0 Q0 ${-w * 0.55} ${w} 0 Z`} fill="#B8BECC" stroke={INK} strokeWidth={4} />
    <path d={`M${-w * 0.7} -10 Q0 ${-w * 0.42} ${w * 0.5} -18`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.5} strokeLinecap="round" />
    <rect x={-22} y={-w * 0.3 - 22} width={44} height={22} rx={10} fill="#2A2A33" stroke={INK} strokeWidth={3} />
  </g>
);

export const Duman: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 0.6 }) => (
  <g opacity={o}>
    {[0, 1, 2, 3].map((i) => (
      <circle key={i} cx={x + Math.sin(i * 1.7) * 30 * s} cy={y - i * 70 * s} r={(34 + i * 16) * s} fill="#CFC8D8" opacity={0.6 - i * 0.12} />
    ))}
  </g>
);

export const Kutu: React.FC<{ x: number; y: number; r?: number; dolu?: boolean; aci?: number }> = ({ x, y, r = 46, dolu = true, aci = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci})`}>
    <circle cx={0} cy={0} r={r} fill={dolu ? '#E8413A' : '#C9CED8'} stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={0} r={r * 0.78} fill="none" stroke={dolu ? '#FFF4DC' : '#8A90A0'} strokeWidth={5} />
    <circle cx={0} cy={0} r={r * 0.18} fill={INK} opacity={0.6} />
    <path d={`M${-r * 0.5} ${-r * 0.55} A${r * 0.75} ${r * 0.75} 0 0 1 ${r * 0.3} ${-r * 0.7}`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
  </g>
);

/** Kutu yan görünüm (dik). */
export const KutuDik: React.FC<{ x: number; y: number; h?: number; dolu?: boolean; etiket?: string }> = ({ x, y, h = 180, dolu = true, etiket }) => {
  const w = h * 0.55;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={4} rx={w * 0.6} ry={10} fill="#000" opacity={0.25} />
      <path d={`M${-w / 2} 0 V${-h} H${w / 2} V0 Z`} fill={dolu ? '#E8413A' : '#C9CED8'} stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={-h} rx={w / 2} ry={10} fill="#DDE2EA" stroke={INK} strokeWidth={3} />
      <path d={`M${-w * 0.3} ${-h * 0.85} V${-h * 0.15}`} stroke="#fff" strokeWidth={7} opacity={0.5} strokeLinecap="round" />
      {etiket && <text x={0} y={-h * 0.45} fontFamily={fontDuz} fontSize={h * 0.13} textAnchor="middle" fill={dolu ? KREM : INK}>{etiket}</text>}
    </g>
  );
};

export const Kavanoz: React.FC<{ x: number; y: number; h?: number; sivi?: string; children?: React.ReactNode }> = ({ x, y, h = 300, sivi = '#F6E7B0', children }) => {
  const w = h * 0.7;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={4} rx={w * 0.6} ry={12} fill="#000" opacity={0.25} />
      <path d={`M${-w / 2} ${-h * 0.72} H${w / 2} V-10 Q${w / 2} 0 ${w / 2 - 14} 0 H${-w / 2 + 14} Q${-w / 2} 0 ${-w / 2} -10 Z`} fill={sivi} opacity={0.55} />
      {children}
      <path d={`M${-w / 2} ${-h * 0.92} H${w / 2} V-10 Q${w / 2} 0 ${w / 2 - 14} 0 H${-w / 2 + 14} Q${-w / 2} 0 ${-w / 2} -10 Z`} fill="#DDEFF5" fillOpacity={0.18} stroke={INK} strokeWidth={4} />
      <rect x={-w / 2 - 6} y={-h - 4} width={w + 12} height={h * 0.1} rx={6} fill="#DDEFF5" fillOpacity={0.4} stroke={INK} strokeWidth={4} />
      <path d={`M${-w / 2 + 16} ${-h * 0.8} V-30`} stroke="#fff" strokeWidth={7} opacity={0.45} strokeLinecap="round" />
      <rect x={-w * 0.32} y={-h * 0.86} width={w * 0.64} height={h * 0.14} rx={8} fill={KREM} stroke={INK} strokeWidth={3} opacity={0.92} />
      <text x={0} y={-h * 0.76} fontFamily={fontDuz} fontSize={h * 0.08} textAnchor="middle" fill={INK}>VINEGAR</text>
    </g>
  );
};

export const Kabarciklar: React.FC<{ x: number; y: number; w: number; h: number; n?: number; r?: number; seed?: number }> = ({ x, y, w, h, n = 20, r = 8, seed = 0 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const cx = x + r1(i + seed) * w;
      const cy = y + r1(i + seed + 50) * h;
      const rr = r * (0.5 + r1(i + seed + 90));
      return (
        <g key={i}>
          <circle cx={cx} cy={cy} r={rr} fill="#FFFDF4" fillOpacity={0.3} stroke="#FFFDF4" strokeWidth={2} />
          <circle cx={cx - rr * 0.3} cy={cy - rr * 0.3} r={rr * 0.25} fill="#fff" />
        </g>
      );
    })}
  </g>
);

/** Su molekülü (O kırmızı, iki H beyaz). */
export const H2O: React.FC<{ x: number; y: number; aci?: number; s?: number; sicak?: boolean }> = ({ x, y, aci = 0, s = 1, sicak }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
    {sicak && <circle cx={0} cy={0} r={46} fill="#FF7A2E" opacity={0.35} />}
    <circle cx={-22} cy={20} r={13} fill="#F4EEDD" stroke={INK} strokeWidth={3} />
    <circle cx={22} cy={20} r={13} fill="#F4EEDD" stroke={INK} strokeWidth={3} />
    <circle cx={0} cy={0} r={22} fill={sicak ? '#FF5A3A' : '#E8413A'} stroke={INK} strokeWidth={3} />
    <circle cx={-6} cy={-7} r={6} fill="#fff" opacity={0.6} />
  </g>
);

export const Ok: React.FC<{ x1: number; y1: number; x2: number; y2: number; renk?: string; k?: number }> = ({ x1, y1, x2, y2, renk = SARI, k = 12 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const b = 34;
  return (
    <g stroke={renk} strokeWidth={k} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${x1} ${y1} L${x2} ${y2}`} />
      <path d={`M${x2 - Math.cos(a - 0.5) * b} ${y2 - Math.sin(a - 0.5) * b} L${x2} ${y2} L${x2 - Math.cos(a + 0.5) * b} ${y2 - Math.sin(a + 0.5) * b}`} />
    </g>
  );
};

/** Dalga çizgisi (mikrodalga). */
export const Dalga: React.FC<{ x1: number; x2: number; y: number; a?: number; L?: number; renk?: string; o?: number }> = ({ x1, x2, y, a = 26, L = 120, renk = SARI, o = 0.9 }) => {
  let d = `M${x1} ${y}`;
  for (let x = x1; x <= x2; x += 6) d += ` L${x} ${y + Math.sin(((x - x1) / L) * Math.PI * 2) * a}`;
  return <path d={d} stroke={renk} strokeWidth={8} fill="none" opacity={o} strokeLinecap="round" />;
};

export const Panel: React.FC<{ x: number; y: number; w: number; h: number; renk?: string; o?: number; children?: React.ReactNode }> = ({ x, y, w, h, renk = '#1A1433', o = 0.88, children }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={28} fill={renk} opacity={o} stroke={KREM} strokeWidth={4} />
    {children}
  </g>
);

export const Etiket: React.FC<{ x: number; y: number; s: string; boy?: number; renk?: string; anchor?: 'middle' | 'start' | 'end' }> = ({ x, y, s, boy = 44, renk = KREM, anchor = 'middle' }) => (
  <text x={x} y={y} fontFamily={fontDuz} fontSize={boy} textAnchor={anchor} fill={renk} stroke={INK} strokeWidth={boy / 7} paintOrder="stroke">{s}</text>
);

export const Saat: React.FC<{ x: number; y: number; r?: number; ak?: number }> = ({ x, y, r = 56, ak = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx={0} cy={0} r={r} fill={KREM} stroke={INK} strokeWidth={5} />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <circle key={i} cx={Math.sin(a) * r * 0.8} cy={-Math.cos(a) * r * 0.8} r={3} fill={INK} />;
    })}
    <path d={`M0 0 L${Math.sin(ak) * r * 0.65} ${-Math.cos(ak) * r * 0.65} M0 0 L${r * 0.4} ${r * 0.1}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    {ak > 0 && <path d={`M${-r * 1.3} ${-r * 0.3} q-20 30 0 60 M${r * 1.3} ${-r * 0.3} q20 30 0 60`} stroke={KREM} strokeWidth={6} fill="none" strokeLinecap="round" />}
  </g>
);

export const Gozyasi: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g>
    {[-1, 1].map((side) => (
      <g key={side}>
        {Array.from({ length: 4 }, (_, i) => (
          <path key={i} d={`M${x + side * 26 * s} ${y} q${side * (90 + i * 40) * s} ${-(60 + i * 10) * s} ${side * (170 + i * 60) * s} ${(80 + i * 70) * s}`} stroke="#8FD3FF" strokeWidth={(16 - i * 3) * s} fill="none" strokeLinecap="round" opacity={0.95 - i * 0.15} />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <Damla key={`d${i}`} x={x + side * (200 + r1(i + side * 7) * 200) * s} y={y + (60 + r1(i + side * 9) * 260) * s} r={10 * s} />
        ))}
      </g>
    ))}
  </g>
);

export const Bicak: React.FC<{ x: number; y: number; aci?: number; s?: number; kor?: boolean }> = ({ x, y, aci = 0, s = 1, kor }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${s})`}>
    <path d="M0 0 H260 Q300 0 300 -10 L300 -60 Q160 -70 0 -50 Z" fill="#D9DEE8" stroke={INK} strokeWidth={4} />
    <path d={kor ? 'M10 -6 H290' : 'M10 -4 H292'} stroke={kor ? '#8A90A0' : '#FFFFFF'} strokeWidth={kor ? 8 : 4} />
    <rect x={-150} y={-46} width={150} height={44} rx={14} fill="#2A2233" stroke={INK} strokeWidth={4} />
    <circle cx={-110} cy={-24} r={5} fill="#C9CED8" /><circle cx={-60} cy={-24} r={5} fill="#C9CED8" />
  </g>
);

export const Gaz: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle cx={0} cy={0} r={26} fill="#C8F07A" stroke={INK} strokeWidth={3} />
    <circle cx={30} cy={-14} r={16} fill="#FFD25E" stroke={INK} strokeWidth={3} />
    <circle cx={-28} cy={-16} r={14} fill="#F4EEDD" stroke={INK} strokeWidth={3} />
    <circle cx={8} cy={30} r={14} fill="#F4EEDD" stroke={INK} strokeWidth={3} />
    <path d="M-10 -40 q10 -20 0 -40 M14 -42 q10 -20 0 -40" stroke="#C8F07A" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />
  </g>
);

export const GazBulut: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 120, o = 0.45 }) => (
  <g opacity={o}>
    {Array.from({ length: 9 }, (_, i) => (
      <circle key={i} cx={x + (r1(i + 300) - 0.5) * r * 1.6} cy={y + (r1(i + 301) - 0.5) * r} r={r * (0.35 + r1(i + 302) * 0.3)} fill="#C8F07A" />
    ))}
  </g>
);

export const Gozluk: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-110 0 H110" stroke="#3A8FE0" strokeWidth={10} />
    <ellipse cx={-38} cy={0} rx={34} ry={26} fill="#8FD3FF" fillOpacity={0.45} stroke="#3A8FE0" strokeWidth={9} />
    <ellipse cx={38} cy={0} rx={34} ry={26} fill="#8FD3FF" fillOpacity={0.45} stroke="#3A8FE0" strokeWidth={9} />
    <path d="M-50 -10 q8 -8 18 -6 M26 -10 q8 -8 18 -6" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

export const Hareket: React.FC<{ x: number; y: number; n?: number; L?: number; aci?: number; renk?: string }> = ({ x, y, n = 3, L = 90, aci = 0, renk = KREM }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci})`}>
    {Array.from({ length: n }, (_, i) => (
      <path key={i} d={`M0 ${(i - (n - 1) / 2) * 26} h${-L + i * 14}`} stroke={renk} strokeWidth={8} strokeLinecap="round" opacity={0.8} />
    ))}
  </g>
);
