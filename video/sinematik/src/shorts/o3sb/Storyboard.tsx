/**
 * O-3 storyboard kareleri (Put Baking Soda in a Balloon. Then What?).
 * Arka planlar Gemini/Nano Banana (public/o3/*.png), Çizgi + şişe + balon kodla üstte.
 * inputProps.k = 0..7 (storyboard satırları).
 */
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { Cizgi, SDefs } from '../ortak';
import { ik, Poz } from '../sessiz/kit';

const TEZGAH_UST = 1318; // tezgâh yüzeyinin arka kenarı (Çizgi bunun arkasında)
const SISE = { x: 640, taban: 1425, gov: 230, gw: 112, boyun: 62, bw: 36 };
const AGIZ: [number, number] = [SISE.x, SISE.taban - SISE.gov - SISE.boyun];
const CX = 380;
const CY = 1640;

const Arka: React.FC<{ ad: string }> = ({ ad }) => (
  <Img src={staticFile(`o3/${ad}.png`)} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1940, objectFit: 'cover' }} />
);

const Baslik: React.FC<{ s: string; y?: number; renk?: string }> = ({ s, y = 330, renk = '#FFF4DC' }) => (
  <div style={{ position: 'absolute', left: 60, right: 60, top: y, textAlign: 'center', fontFamily: fontDuz, fontSize: 92, lineHeight: 1.05, color: renk, WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 1, whiteSpace: 'pre-line' }}>{s}</div>
);

const Sise: React.FC<{ kopuk?: number; seviye?: number }> = ({ kopuk = 0, seviye = 0.45 }) => {
  const { x, taban, gov, gw, boyun, bw } = SISE;
  const ust = taban - gov;
  const svY = taban - gov * seviye;
  return (
    <g>
      <ellipse cx={x} cy={taban + 4} rx={gw * 0.62} ry={10} fill="#000" opacity={0.25} />
      <path d={`M${x - gw / 2} ${taban} V${ust + 40} Q${x - gw / 2} ${ust} ${x - bw / 2} ${ust - 10} V${ust - boyun} H${x + bw / 2} V${ust - 10} Q${x + gw / 2} ${ust} ${x + gw / 2} ${ust + 40} V${taban} Z`} fill="#DDEFF5" fillOpacity={0.35} stroke={INK} strokeWidth={4} />
      <path d={`M${x - gw / 2 + 4} ${svY} H${x + gw / 2 - 4} V${taban - 4} H${x - gw / 2 + 4} Z`} fill="#F6E7B0" opacity={0.75} />
      {kopuk > 0 &&
        Array.from({ length: 34 }, (_, i) => {
          const a = (i * 137.5) % 360;
          const rr = ((i * 53) % 100) / 100;
          const cx = x + Math.cos((a * Math.PI) / 180) * (gw / 2 - 14) * rr;
          const cy = svY - ((i * 71) % 100) / 100 * (svY - (ust - boyun + 10)) * kopuk;
          return <circle key={i} cx={cx} cy={cy} r={5 + ((i * 29) % 9)} fill="#FFFDF4" stroke={INK} strokeWidth={1.2} opacity={0.95} />;
        })}
      <rect x={x - bw / 2 - 3} y={ust - boyun - 6} width={bw + 6} height={10} rx={4} fill="#DDEFF5" stroke={INK} strokeWidth={3} />
      <path d={`M${x - gw / 2 + 14} ${ust + 50} V${taban - 20}`} stroke="#fff" strokeWidth={6} opacity={0.5} strokeLinecap="round" />
      <rect x={x - 40} y={taban - 120} width={80} height={46} rx={6} fill="#FFF4DC" stroke={INK} strokeWidth={2.5} />
      <text x={x} y={taban - 88} fontFamily={fontDuz} fontSize={22} textAnchor="middle" fill={INK}>VINEGAR</text>
    </g>
  );
};

/** Balon: (x,y) ağız/düğüm noktası. tip: 'sarkik' (boş, yana sarkar), 'dolu' (yukarı), 'bagli' (düğüm altta, gövde yukarıda). */
const Balon: React.FC<{ x: number; y: number; tip: 'sarkik' | 'dolu' | 'bagli' | 'yerde'; b?: number; karbonat?: boolean }> = ({ x, y, tip, b = 1, karbonat }) => {
  const renk = '#E8413A';
  if (tip === 'sarkik')
    return (
      <g transform={`translate(${x} ${y})`}>
        <path d="M-14 0 H14 L12 -16 C30 -20 70 -10 78 30 C84 60 58 78 40 66 C22 54 6 20 -12 -16 Z" fill={renk} stroke={INK} strokeWidth={3.5} />
        {karbonat && <path d="M30 40 q14 10 30 4 q-4 16 -20 14 q-12 -4 -10 -18z" fill="#FFFDF4" opacity={0.9} />}
        <path d="M44 20 q10 6 14 20" stroke="#fff" strokeWidth={4} fill="none" opacity={0.5} strokeLinecap="round" />
      </g>
    );
  const rx = 110 * b;
  const ry = 128 * b;
  if (tip === 'yerde')
    return (
      <g transform={`translate(${x} ${y})`}>
        <ellipse cx={0} cy={8} rx={rx * 1.1} ry={14} fill="#000" opacity={0.3} />
        <ellipse cx={0} cy={-ry * 0.82} rx={rx * 1.08} ry={ry * 0.82} fill={renk} stroke={INK} strokeWidth={4} />
        <path d={`M${rx * 0.95} ${-ry * 0.8} l22 -6 l-4 18 z`} fill={renk} stroke={INK} strokeWidth={3} />
        <ellipse cx={-rx * 0.35} cy={-ry * 1.15} rx={rx * 0.22} ry={ry * 0.14} fill="#fff" opacity={0.45} transform={`rotate(-25 ${-rx * 0.35} ${-ry * 1.15})`} />
      </g>
    );
  const yukari = -1;
  const cy = yukari * (14 + ry);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={tip === 'bagli' ? 'M0 0 L-9 14 H9 Z' : 'M-17 4 H17 L14 -16 H-14 Z'} fill={renk} stroke={INK} strokeWidth={3} transform={tip === 'bagli' ? 'rotate(180)' : undefined} />
      <ellipse cx={0} cy={cy} rx={rx} ry={ry} fill={renk} stroke={INK} strokeWidth={4} />
      <ellipse cx={-rx * 0.38} cy={cy - ry * 0.42} rx={rx * 0.22} ry={ry * 0.15} fill="#fff" opacity={0.45} transform={`rotate(-25 ${-rx * 0.38} ${cy - ry * 0.42})`} />
      {tip === 'bagli' && <path d={`M0 0 q-10 40 6 80 q14 30 -4 60`} stroke="#F4EEDD" strokeWidth={3} fill="none" />}
    </g>
  );
};

const poz = (o: Partial<Poz> & { sag?: [number, number]; sol?: [number, number] }, x = CX, y = CY, s = 1): Poz => ({
  x, y, s, golge: false,
  kolSag: o.sag ? ik(x, y, s, o.sag[0], o.sag[1], 1) : undefined,
  kolSol: o.sol ? ik(x, y, s, o.sol[0], o.sol[1], -1) : undefined,
  ...o,
});

const CizgiArkada: React.FC<{ p: Poz }> = ({ p }) => (
  <g>
    <defs>
      <clipPath id="tezgah-arkasi"><rect x={0} y={0} width={1080} height={TEZGAH_UST + 6} /></clipPath>
    </defs>
    <g clipPath="url(#tezgah-arkasi)"><Cizgi {...p} /></g>
  </g>
);

const Kabarcik: React.FC = () => (
  <g>
    {Array.from({ length: 26 }, (_, i) => {
      const x = 200 + ((i * 263) % 680);
      const y = 1880 - ((i * 397) % 1500);
      const r = 18 + ((i * 31) % 30);
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill="#FFFDF4" fillOpacity={0.25} stroke="#FFFDF4" strokeWidth={3} />
          <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.22} fill="#fff" opacity={0.7} />
          {i % 3 === 0 && <text x={x} y={y - r - 10} fontFamily={fontDuz} fontSize={44} textAnchor="middle" fill="#FFF4DC" stroke={INK} strokeWidth={5} paintOrder="stroke">CO₂</text>}
        </g>
      );
    })}
    {[300, 540, 780].map((x) => (
      <path key={x} d={`M${x} 1750 V1000 m-26 30 l26 -30 l26 30`} stroke="#FFC46B" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
    ))}
  </g>
);

const Tebesir: React.FC = () => (
  <g fontFamily={fontDuz} fill="#F4EEDD" textAnchor="middle">
    <text x={540} y={640} fontSize={86}>1 TBSP</text>
    <text x={540} y={730} fontSize={52} opacity={0.85}>≈ 14 g baking soda</text>
    <path d="M540 790 v120 m-34 -34 l34 34 l34 -34" stroke="#FFC46B" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <text x={540} y={1060} fontSize={120} fill="#FFC46B">~4 L</text>
    <text x={540} y={1150} fontSize={60}>of CO₂</text>
    <text x={540} y={1300} fontSize={46} opacity={0.8}>(in theory)</text>
    <text x={540} y={1430} fontSize={34} opacity={0.6}>14 g ÷ 84 g/mol × 24 L/mol</text>
  </g>
);

export const O3Storyboard: React.FC<{ k: number }> = ({ k }) => {
  let arka = 'mutfak';
  let icerik: React.ReactNode = null;
  let baslik = '';
  const [ax, ay] = AGIZ;
  if (k === 0 || k === 7) {
    const p = poz({ goz: k === 0 ? 'acik' : 'mutlu', agiz: k === 0 ? 'o' : 'sirit', kas: 'kalkik', bakis: [1, 0.6], sag: [ax + 30, ay - 20], sol: k === 7 ? [ax - 26, ay - 10] : undefined });
    icerik = (<><CizgiArkada p={p} /><Sise /><Balon x={ax} y={ay} tip="sarkik" /></>);
    baslik = k === 0 ? 'NO BREATH NEEDED' : '';
  } else if (k === 1) {
    const bx = 600, by = 1150;
    const p = poz({ goz: 'acik', agiz: 'sirit', bakis: [1, 0.8], sol: [bx - 6, by + 30], sag: [bx + 10, by - 120] });
    icerik = (
      <>
        <CizgiArkada p={p} />
        <Sise />
        <g transform={`translate(${bx} ${by}) rotate(180)`}><Balon x={0} y={0} tip="sarkik" karbonat /></g>
        <path d={`M${bx - 40} ${by - 60} L${bx + 40} ${by - 60} L${bx + 8} ${by - 8} V${by + 10} H${bx - 8} V${by - 8} Z`} fill="#C9CED8" stroke={INK} strokeWidth={3} />
        <ellipse cx={bx + 14} cy={by - 116} rx={34} ry={14} fill="#B9874E" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={bx + 4 + ((i * 7) % 14)} cy={by - 98 + i * 3.4} r={3} fill="#FFFDF4" />)}
      </>
    );
    baslik = '1 TBSP\nBAKING SODA';
  } else if (k === 2) {
    const p = poz({ goz: 'sok', agiz: 'kocaman', kas: 'kalkik', bakis: [1, -0.4], egim: -6, sag: [560, 1050], sol: [250, 1080] });
    icerik = (<><CizgiArkada p={p} /><Sise kopuk={1} seviye={0.55} /><Balon x={ax} y={ay} tip="dolu" b={1} /></>);
    baslik = 'WHOOSH';
  } else if (k === 3) {
    arka = 'sise-ici';
    icerik = <Kabarcik />;
    baslik = 'CO₂';
  } else if (k === 4) {
    arka = 'kart';
    icerik = <Tebesir />;
    baslik = '';
  } else if (k === 5) {
    const hx = 520, hy = 880;
    const p = poz({ goz: 'acik', agiz: 'o', kas: 'kalkik', bakis: [0.6, -1], sag: [hx, hy] });
    icerik = (<><CizgiArkada p={p} /><Sise /><Balon x={hx + 4} y={hy - 10} tip="bagli" b={0.9} /></>);
    baslik = 'FLOAT\nOR SINK?';
  } else if (k === 6) {
    arka = 'zemin';
    const x = 380, y = 1840, s = 1.75;
    const p: Poz = { x, y, s, goz: 'sok', agiz: 'o', kas: 'kalkik', bakis: [0.3, -1], bas: -10, kolSag: [40, 30], kolSol: [30, 20], golge: true };
    icerik = (<><Cizgi {...p} /><Balon x={x + 150} y={y + 4} tip="yerde" b={0.95} /><path d="M640 1540 q30 -30 60 0" stroke="#FFF4DC" strokeWidth={8} fill="none" strokeLinecap="round" /><path d="M600 1500 l-24 -30 M690 1495 l24 -30" stroke="#FFF4DC" strokeWidth={8} strokeLinecap="round" /></>);
    baslik = 'IT SINKS';
  }
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      <div style={{ position: 'absolute', inset: 0, transform: arka === 'mutfak' ? 'scale(1.5)' : undefined, transformOrigin: '540px 1180px' }}>
        <Arka ad={arka} />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <SDefs />
          {icerik}
        </svg>
      </div>
      {baslik && <Baslik s={baslik} y={k === 3 ? 260 : k === 5 ? 150 : 300} />}
      {/* sabit logo katmanı */}
      <div style={{ position: 'absolute', right: 44, top: 60, fontFamily: fontDuz, fontSize: 40, color: '#FFF4DC', opacity: 0.85 }}>ucler.</div>
    </AbsoluteFill>
  );
};
