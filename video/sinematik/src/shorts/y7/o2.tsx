/**
 * O-2 "A storm hits. You pour oil on the sea?" — tam animasyon (22 Ara 2026).
 * Bilim (denetim v2): yağ filmi çok ince yayılır ve kılcal/kısa dalgacıkları sönümler; büyük dalgalar kalır,
 * bazı koşullarda kırılan dalga azalabilir (garanti yok). Franklin: bir çay kaşığı, yaklaşık yarım acre (≈2.000 m²). Yıl yazılmaz.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { Word } from '../../captions';
import { fontDuz } from '../../fonts';
import { INK } from '../../kit';
import { FPS, OFF } from '../ortak';
import { Cizgi } from './cizgi7';
import { Kova } from './esya7';
import { GolCan, GuverteCan } from './fon7';
import { basKonum, ik, lin } from '../sessiz/kit';
import { KREM, r1, SARI } from '../y7sb/parcalar';
import { Etiket7, GeriSarKatman, io, Katmanlar, kolKaris, ob, Sahne, Sunucu7, tepe, Vurgu } from './ortak7';
import { AcilisVurgu, donarak, Kedi, zipla7 } from './kedi7';
import WORDS from './o2-words.json';

const words = WORDS as Word[];
const SES = 22.9;
export const Y7_O2_FRAMES = 24 * FPS;

const C = { geri: 0.45, firtina: 0.75, guverte: 3.2, film: 5.5, dalgacik: 8.7, gol: 12.0, buyuk: 17.4, son: 21.6 };
const DUZ: [number, number] = [12, 10];
const YAG = '#F2C14E';

const Yagmur: React.FC<{ t: number; o?: number }> = ({ t, o = 0.5 }) => (
  <g opacity={o}>
    {Array.from({ length: 60 }, (_, i) => {
      const x = (r1(i + 200) * 1300 + t * 300) % 1300 - 100;
      const y = (r1(i + 201) * 1920 + t * 1900) % 1920;
      return <path key={i} d={`M${x} ${y} l-18 60`} stroke="#E8E0FF" strokeWidth={3} strokeLinecap="round" />;
    })}
  </g>
);
const Simsek: React.FC<{ t: number; anlar: number[] }> = ({ t, anlar }) => {
  const f = anlar.map((a) => tepe(t, a, a + 0.03, a + 0.08, a + 0.25)).reduce((m, x) => Math.max(m, x), 0);
  return f > 0 ? <rect x={0} y={0} width={1080} height={1920} fill="#F4ECFF" opacity={f * 0.45} /> : null;
};

/** Kayık + içinde Çizgi + kova. */
const Balik: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}><path d="M38 0 L78 -28 Q68 0 78 28 Z" fill="#E8703A" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M-62 0 Q-26 -40 42 -4 V4 Q-26 40 -62 0 Z" fill="#FF9A4E" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M-18 -21 Q-6 0 -18 21 M4 -17 Q14 0 4 17" stroke="#fff" strokeWidth={7} fill="none" /><circle cx={-38} cy={-5} r={8} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={-40} cy={-5} r={3.5} fill={INK} /><path d="M-6 -26 Q4 -46 20 -24" fill="#E8703A" stroke={INK} strokeWidth={4} /></g>
);
const CARP = 18.75; // balığın yüze çarptığı an
const Kayik: React.FC<{ x: number; y: number; t: number; dok: number; aci: number; olay?: boolean }> = ({ x, y, t, dok, aci, olay }) => {
  const s = 0.84;
  const fy = y - 30;
  const kova = ik(x, fy, s, x + 150, fy - 470 * s + 40 * (1 - dok), 1);
  const kolS = kolKaris(DUZ, kova, Math.min(1, dok + 0.3));
  const a = olay ? t - CARP : -9;
  const gelir = a > -0.5 && a <= 0, carpti = a > 0 && a < 0.75;
  const egim = a > 0 ? -15 * Math.exp(-a * 3) * Math.cos(a * 9) : 0;
  const [bx, by] = basKonum({ x, y: fy, s, egim: 0 } as never);
  const kx = x - 122, ky = y - 74;
  // balık: sağdan yay çizer, yüze yapışır, sonra kedinin ağzına düşer
  const u1 = lin(a, -0.5, 0), u2 = lin(a, 0.55, 0.95);
  const balik = a > -0.5 && u2 < 1 ? (u1 < 1 ? [x + 520 - (520 - 30) * u1, y + 60 + (by - y - 60) * u1 - 300 * Math.sin(u1 * Math.PI), -50 + 60 * u1] : [bx + 26 + (kx - bx - 26) * u2, by + 6 + (ky - 70 - by) * u2 - 120 * Math.sin(u2 * Math.PI), 10 + Math.sin(t * 50) * 9 - 300 * u2]) : null;
  const yedi = a >= 0.95 && a < 3.2;
  return (
    <g transform={`rotate(${aci} ${x} ${y})`}>
      <Cizgi x={x} y={fy} s={s} goz={carpti ? 'sikis' : gelir ? 'sok' : 'acik'} agiz={carpti ? 'eksi' : dok > 0.5 ? 'sirit' : 'o'} kas={carpti ? 'uzgun' : 'kalkik'} bakis={gelir ? [1, -0.4] : [1, 0.6]} egim={egim} kolSag={kolS} kolSol={carpti ? [100, 30] : [30, 40]}
        elSag={<g transform={`rotate(${-70 * dok})`}><Kova renk={YAG} dok={dok} /></g>} />
      <Kedi x={kx} y={ky + 22 - zipla7(a, [0.75], 60)} t={t} s={0.66} hal={a > -0.5 && a < 0.75 ? 'sok' : a >= 0.75 && a < 3.2 ? 'mutlu' : 'otur'} bakis={[0.9, -0.1]} golge={false} agizda={yedi ? <g transform="translate(8 4) rotate(12)"><Balik s={0.85} /></g> : undefined} />
      <path d={`M${x - 220} ${y - 70} Q${x - 200} ${y + 40} ${x} ${y + 40} Q${x + 200} ${y + 40} ${x + 230} ${y - 80} Z`} fill="url(#e7-tekne)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* tahtalar, çiviler, küpeşte, halat ve fener */}
      <path d={`M${x - 211} ${y - 34} Q${x} ${y + 8} ${x + 219} ${y - 44} M${x - 196} ${y - 4} Q${x} ${y + 26} ${x + 202} ${y - 12}`} stroke="#3E2010" strokeWidth={4.5} fill="none" />
      <path d={`M${x - 208} ${y - 42} Q${x} ${y - 2} ${x + 217} ${y - 52}`} stroke="#E0A468" strokeWidth={4} fill="none" opacity={0.8} />
      {[-170, -110, -50, 10, 70, 130, 180].map((d, i) => <g key={d}><circle cx={x + d} cy={y - 14 - Math.abs(d) * 0.05} r={3.6} fill="#E3C27A" stroke={INK} strokeWidth={1.5} /><path d={`M${x + d + 22} ${y - 20 - Math.abs(d) * 0.06} q8 ${10 + i} 3 24`} stroke="#3E2010" strokeWidth={3} fill="none" /></g>)}
      <path d={`M${x - 226} ${y - 74} Q${x} ${y - 28} ${x + 236} ${y - 84}`} stroke={INK} strokeWidth={19} fill="none" strokeLinecap="round" /><path d={`M${x - 226} ${y - 74} Q${x} ${y - 28} ${x + 236} ${y - 84}`} stroke="#D08C52" strokeWidth={11} fill="none" strokeLinecap="round" /><path d={`M${x - 214} ${y - 76} Q${x} ${y - 32} ${x + 220} ${y - 86}`} stroke="#FFD29A" strokeWidth={3} fill="none" />
      <path d={`M${x - 176} ${y - 60} q-14 40 6 50 q20 -10 8 -46 M${x - 160} ${y - 58} q-12 32 4 40 q16 -8 8 -38`} stroke="#E8C890" strokeWidth={6} fill="none" strokeLinecap="round" />
      <g transform={`translate(${x - 196} ${y - 80}) rotate(${-aci * 1.6 + Math.sin(t * 3) * 5})`}><path d="M0 0 V-120 M0 -118 q-2 -16 -26 -12" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" /><circle cx={-26} cy={-96} r={56} fill="#FFC46B" opacity={0.28 + 0.06 * Math.sin(t * 17)} /><rect x={-41} y={-118} width={30} height={42} rx={8} fill="#FFE9A8" stroke={INK} strokeWidth={5} /><path d={`M-26 -82 q-9 -12 0 -${20 + 3 * Math.sin(t * 15)} q9 12 0 20`} fill="#FF8A2E" /><path d="M-44 -118 h36 M-44 -76 h36" stroke="#8A4A26" strokeWidth={7} strokeLinecap="round" /></g>
      {balik && <g transform={`translate(${balik[0]} ${balik[1]}) rotate(${balik[2]})`}><Balik s={1.5} /></g>}
      {olay && <Vurgu x={bx} y={by} u={lin(a, 0, 0.4)} r={130} n={13} />}
      {a > 0 && a < 0.6 && Array.from({ length: 12 }, (_, i) => { const q = r1(i + 400) * 6.28, v = 120 + r1(i + 401) * 170, u = a / 0.6; return <circle key={`s${i}`} cx={bx + Math.cos(q) * v * u} cy={by + Math.sin(q) * v * u + 260 * u * u} r={6 + r1(i + 402) * 8} fill="#CDEBFF" stroke={INK} strokeWidth={2.5} opacity={1 - u} />; })}
      {dok > 0.4 && Array.from({ length: 6 }, (_, i) => {
        const ph = (t * 2 + i / 6) % 1;
        return <g key={i} opacity={1 - ph * 0.4}><ellipse cx={x + 206 + ph * 44} cy={fy - 470 * s + 70 + ph * 270} rx={8 + 3 * Math.sin(i * 3)} ry={15} fill={YAG} stroke="#9A6A10" strokeWidth={2.5} /><circle cx={x + 203 + ph * 44} cy={fy - 470 * s + 64 + ph * 270} r={3} fill="#fff" /></g>;
      })}
    </g>
  );
};
const Dalgalar: React.FC<{ t: number; y: number; kopuk?: number }> = ({ t, y, kopuk = 1 }) => (
  <g>
    {[0, 1, 2].map((k) => (
      <path key={k} d={`M-20 ${y + k * 70} ${Array.from({ length: 24 }, (_, i) => {
        const x = i * 48;
        return `L${x} ${y + k * 70 + Math.sin(x / 120 - t * (2 + k * 0.5) + k) * (40 - k * 8)}`;
      }).join(' ')} L1100 1920 L-20 1920 Z`} fill={['#3F3178', '#2E2258', '#241A48'][k]} opacity={0.92} />
    ))}
    {[0, 1, 2].map((k) => {
      const Y = (x: number) => y + k * 70 + Math.sin(x / 120 - t * (2 + k * 0.5) + k) * (40 - k * 8);
      return (
        <g key={`c${k}`}>
          <path d={Array.from({ length: 56 }, (_, i) => `${i ? 'L' : 'M'}${i * 20} ${Y(i * 20) + 5}`).join(' ')} stroke={['#A99BEA', '#7F70C4', '#6355A4'][k]} strokeWidth={7 - k} fill="none" opacity={0.75} />
          {Array.from({ length: 9 }, (_, i) => { const x = ((i * 137 + k * 60 - t * 50) % 1180 + 1180) % 1180 - 50; return <path key={i} d={`M${x} ${Y(x + 34) + 30} q17 ${-12 + 5 * Math.sin(t * 3 + i)} 34 0 t34 0`} stroke="#C9BEF8" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.38} />; })}
          {Array.from({ length: 7 }, (_, i) => { const x = ((i * 171 + k * 88 + t * 34) % 1180) - 50; return <path key={`f${i}`} d={`M${x} ${Y(x)} q10 -${15 * kopuk} 24 -4 q10 -${17 * kopuk} 26 0 q12 -${11 * kopuk} 24 4 q-36 12 -74 0 Z`} fill="#FFF6E8" opacity={0.85 * kopuk} />; })}
        </g>
      );
    })}
    {Array.from({ length: Math.round(26 * kopuk) }, (_, i) => {
      const x = (r1(i + 300) * 1100 + t * 60) % 1100;
      return <circle key={i} cx={x} cy={y - 10 + Math.sin(x / 120 - t * 2) * 40 + r1(i + 301) * 20} r={6 + r1(i + 302) * 10} fill="#fff" opacity={0.8} />;
    })}
  </g>
);

const Firtina: React.FC<{ T: number; P?: number; buyuk?: boolean }> = ({ T, P, buyuk }) => {
  const t = P ?? T;
  const bob = Math.sin(t * 2.2) * 26;
  const dok = buyuk ? (t > 22.7 ? io(lin(t, 22.7, 23.3)) * 0.3 : 0) : io(lin(t, 1.3, 1.8));
  const leke = buyuk ? 1 : lin(t, 1.8, 3.2);
  const kopuk = buyuk ? 1 - 0.7 * io(lin(t, 19.6, 20.9)) : 1;
  const kx = buyuk ? 380 + 300 * io(lin(t, C.buyuk, C.son)) : 470;
  return (
    <Sahne ad="y7/deniz-firtina" u={lin(T, buyuk ? C.buyuk : C.firtina, buyuk ? 24 : C.guverte)} ox={540} oy={1200}>
      <Dalgalar t={t} y={1380} kopuk={kopuk} />
      {/* yağ lekesi */}
      {leke > 0 && (
        <g opacity={0.6 * leke}>
          <ellipse cx={kx + 260} cy={1415} rx={120 + 520 * leke} ry={40 + 80 * leke} fill={YAG} opacity={0.5} />
          <ellipse cx={kx + 260} cy={1415} rx={100 + 480 * leke} ry={30 + 70 * leke} fill="none" stroke="#9AE6FF" strokeWidth={5} opacity={0.6} />
          <ellipse cx={kx + 260} cy={1415} rx={80 + 420 * leke} ry={22 + 60 * leke} fill="none" stroke="#FF9AD8" strokeWidth={4} opacity={0.5} />
        </g>
      )}
      <Kayik x={kx} y={1400 + bob} t={t} dok={dok} aci={Math.sin(t * 1.7) * 6} olay={buyuk} />
      <path d={`M-20 1540 ${Array.from({ length: 24 }, (_, i) => `L${i * 48} ${1540 + Math.sin(i * 48 / 90 - t * 2.6) * 22}`).join(' ')} L1100 1920 L-20 1920 Z`} fill="#1C1438" opacity={0.94} />
      {/* ön dalgaların sırtları, köpük ve şimşek yansımaları */}
      {[1548, 1640, 1720, 1800, 1876].map((y, k) => {
        const Y = (x: number) => y + Math.sin(x / 90 - t * (2.6 - k * 0.3) + k * 1.3) * 22;
        return (
          <g key={y}>
            {k > 0 && <path d={`M-20 ${y} ${Array.from({ length: 56 }, (_, i) => `L${i * 20} ${Y(i * 20)}`).join(' ')} L1100 1920 L-20 1920 Z`} fill={['#1C1438', '#231A46', '#1D153C', '#181130', '#120C26'][k]} />}
            <path d={Array.from({ length: 56 }, (_, i) => `${i ? 'L' : 'M'}${i * 20} ${Y(i * 20) + 4}`).join(' ')} stroke="#7D6CC8" strokeWidth={6 - k * 0.6} fill="none" opacity={0.7 - k * 0.08} />
            {Array.from({ length: 7 }, (_, i) => { const x = ((((i * 173 + k * 97 - t * (60 + k * 14)) % 1200) + 1200) % 1200) - 60; return <path key={i} d={`M${x} ${Y(x) + 34} q20 -12 40 0 t40 0 M${x + 60} ${Y(x + 60) + 58} q14 -9 28 0`} stroke={i % 3 ? '#8F80D8' : '#FFB08A'} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.4} />; })}
          </g>
        );
      })}
      <Yagmur t={T} />
      <Simsek t={t} anlar={[0.1, 2.2, 17.5, 21.9]} />
    </Sahne>
  );
};

/* ---------- güverte: yağ torbaları ---------- */
const Guverte: React.FC<{ T: number }> = ({ T }) => {
  const g = io(lin(T, C.guverte, C.guverte + 0.4));
  const x = 290, y = 1878, s = 1.45;
  return (
    <Sahne ad="y7/deniz-guverte" u={lin(T, C.guverte, C.film)} ox={760} oy={1200}>
      <GuverteCan t={T} />
      {[[705, 1325], [820, 1330]].map(([bx, by], k) => (
        <g key={k}>
          {Array.from({ length: 3 }, (_, i) => {
            const ph = (T * 1.2 + i / 3 + k * 0.4) % 1;
            const yy = by + ph * 420;
            return <path key={i} d={`M${bx} ${yy - 18} q14 20 0 30 q-14 -10 0 -30`} fill={YAG} stroke="#8A5A10" strokeWidth={2.5} opacity={1 - ph} />;
          })}
          <ellipse cx={bx} cy={by + 430} rx={50 + 20 * Math.sin(T * 2 + k)} ry={12} fill={YAG} opacity={0.5} />
        </g>
      ))}
      <ellipse cx={x} cy={y + 6} rx={130} ry={20} fill="#000" opacity={0.35} />
      <Cizgi x={x} y={y} s={s} goz="acik" agiz="o" kas="kalkik" bakis={[1, -0.2]} golge nefes kolSag={kolKaris(DUZ, ik(x, y, s, 640, 1200, 1), g)} kolSol={DUZ} />
      <Yagmur t={T} o={0.35} />
    </Sahne>
  );
};

/* ---------- kuşbakışı film ---------- */
const Film: React.FC<{ T: number }> = ({ T }) => {
  const dus = lin(T, 5.55, 5.95);
  const yay = io(lin(T, 5.95, 7.9));
  const R = 30 + 400 * yay;
  const kiyas = io(lin(T, 7.45, 7.85));
  const cx = 500, cy = 800;
  const kenar = (k: number) => Array.from({ length: 60 }, (_, i) => {
    const a = (i / 60) * Math.PI * 2;
    const r = R * k * (1 + 0.06 * Math.sin(a * 5 + T * 1.6) + 0.035 * Math.sin(a * 9 - T * 2.2));
    return `${i ? 'L' : 'M'}${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r * 0.86}`;
  }).join(' ') + 'Z';
  return (
    <Sahne ad="" sade ton="deniz" zaman={T} u={lin(T, C.film, C.dalgacik)} ox={540} oy={800}>
      {/* dalga sıraları: filmin altında sakinleşir */}
      {Array.from({ length: 23 }, (_, r) => {
        const y = 60 + r * 82;
        const d = Array.from({ length: 55 }, (_, i) => {
          const x = i * 20;
          const ic = Math.hypot(x - cx, (y - cy) / 0.86) < R * 0.98 ? 0.12 : 1;
          return `${i ? 'L' : 'M'}${x} ${y + Math.sin(x / 34 + T * 5 + r * 1.9) * 15 * ic + Math.sin(x / 150 - T * 1.4 + r) * 10}`;
        }).join(' ');
        return <g key={r}><path d={`${d} L1080 ${y + 90} L0 ${y + 90} Z`} fill={r % 2 ? '#1F5C9C' : '#26699F'} opacity={0.75} /><path d={d} stroke="#9AD4FF" strokeWidth={5} fill="none" opacity={0.55} /></g>;
      })}
      <defs>
        <radialGradient id="o2-gokkusak">
          <stop offset="0" stopColor={YAG} stopOpacity={0.75} /><stop offset="0.35" stopColor="#FFB0D8" stopOpacity={0.5} /><stop offset="0.55" stopColor="#B79BFF" stopOpacity={0.5} />
          <stop offset="0.75" stopColor="#7FF0E0" stopOpacity={0.5} /><stop offset="0.9" stopColor="#FFE27A" stopOpacity={0.5} /><stop offset="1" stopColor="#FF9AD8" stopOpacity={0.4} />
        </radialGradient>
      </defs>
      {dus < 1 && <g><ellipse cx={cx} cy={cy} rx={20 + 40 * dus} ry={12 + 22 * dus} fill="#0A1A3A" opacity={0.4 * dus} /><path d={`M${cx} ${330 + 470 * dus * dus - 70} q46 60 0 96 q-46 -36 0 -96`} fill={YAG} stroke={INK} strokeWidth={6} /></g>}
      {dus >= 1 && (
        <g>
          <path d={kenar(1)} fill="url(#o2-gokkusak)" stroke="#FFF4DC" strokeWidth={7} strokeOpacity={0.8} />
          {[0.8, 0.58, 0.34].map((k, i) => <path key={k} d={kenar(k)} fill="none" stroke={['#7FF0E0', '#FF9AD8', '#FFE27A'][i]} strokeWidth={12} opacity={0.4} />)}
          {/* yüzeyde kayan gökkuşağı girdapları */}
          {Array.from({ length: 9 }, (_, i) => { const a = i * 0.7 + T * 0.35, d = R * (0.25 + 0.6 * r1(i + 61)), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.86, q = R * 0.13 * (0.7 + 0.5 * r1(i + 62)); return <g key={`g${i}`} fill="none" strokeLinecap="round" opacity={0.6}><path d={`M${x - q} ${y} a${q} ${q * 0.7} 0 1 1 ${q * 1.7} ${q * 0.4}`} stroke={['#FF9AD8', '#7FF0E0', '#FFE27A', '#B79BFF'][i % 4]} strokeWidth={7} /><path d={`M${x - q * 0.5} ${y} a${q * 0.5} ${q * 0.35} 0 1 1 ${q * 0.8} ${q * 0.2}`} stroke="#fff" strokeWidth={4} /></g>; })}
          {Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, d = R * 0.9 * Math.sqrt((i + 1) / 15), p = Math.abs(Math.sin(T * 3 + i * 1.7)); return <path key={`y${i}`} d={`M${cx + Math.cos(a) * d - 12 * p} ${cy + Math.sin(a) * d * 0.86} h${24 * p} M${cx + Math.cos(a) * d} ${cy + Math.sin(a) * d * 0.86 - 12 * p} v${24 * p}`} stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.9 * p} />; })}
          <path d={`M${cx - R * 0.5} ${cy - R * 0.45} q${R * 0.3} ${-R * 0.2} ${R * 0.62} ${-R * 0.06}`} stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.65} />
        </g>
      )}
      <Vurgu x={cx} y={cy} u={lin(T, 5.95, 6.35)} r={90} />
      {/* saç teli ile film: dev saç kesiti, yanında incecik çizgi */}
      {kiyas > 0 && (
        <g transform={`translate(0 ${(1 - kiyas) * 80})`} opacity={kiyas}>
          <rect x={50} y={1150} width={690} height={300} rx={34} fill="#120C22" stroke={KREM} strokeWidth={6} opacity={0.96} />
          <g transform="translate(210 1300)">
            <path d="M-100 -118 h200 v236 h-200 Z" fill="#8A5230" stroke={INK} strokeWidth={5} />
            {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M-98 ${-104 + i * 36} q50 22 98 6 t98 -4`} stroke="#5E3218" strokeWidth={6} fill="none" />)}
            {Array.from({ length: 7 }, (_, i) => <path key={`p${i}`} d={`M-90 ${-94 + i * 36} q40 18 84 7`} stroke="#C98A5A" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />)}
            <path d="M-80 -112 V112" stroke="#FFD2A0" strokeWidth={9} opacity={0.4} /><path d="M80 -114 V114" stroke="#3A1C0C" strokeWidth={22} opacity={0.4} />
          </g>
          <path d="M350 1182 V1418" stroke={YAG} strokeWidth={3} />
          <text x={390} y={1250} fontFamily={fontDuz} fontSize={46} fill={KREM}>← hair</text>
          <text x={390} y={1370} fontFamily={fontDuz} fontSize={46} fill={YAG}>← oil film</text>
        </g>
      )}
      <Sunucu7 T={T - C.film} hedef={[700, 1010]} goz={T > 7.6 ? 'sok' : 'acik'} vur={[0.45, 2.1]} />
    </Sahne>
  );
};

/* ---------- dalgacıklar: aynı rüzgâr, yağsız / yağlı deniz, iki kayık ---------- */
const Dalgacik: React.FC<{ T: number }> = ({ T }) => {
  const son = io(lin(T, 9.5, 10.7));
  const panel = (y0: number, ad: string, kil: number, yagli: boolean) => {
    const H = 480, su = y0 + 285;
    const yuz = (x: number) => su + Math.sin(x / 210 - T * 1.8) * 22 + (Math.sin(x / 17 - T * 13) * 13 + Math.sin(x / 9 + T * 17) * 6) * kil;
    const bx = 330, by = yuz(bx), egim = Math.cos(bx / 210 - T * 1.8) * 5 + Math.sin(T * 23) * 7 * kil;
    const pts = Array.from({ length: 171 }, (_, i) => `L${40 + i * 5.88} ${yuz(40 + i * 5.88)}`).join(' ');
    return (
      <g>
        <clipPath id={`o2-p${y0}`}><rect x={40} y={y0} width={1000} height={H} rx={36} /></clipPath>
        <g clipPath={`url(#o2-p${y0})`}>
          <rect x={40} y={y0} width={1000} height={H} fill={yagli ? '#3A5E9A' : '#6A3E62'} />
          <circle cx={880} cy={y0 + 110} r={104} fill={yagli ? '#FFE2A8' : '#FF9A6A'} opacity={0.2} /><circle cx={880} cy={y0 + 110} r={64} fill={yagli ? '#FFE2A8' : '#FF9A6A'} opacity={0.85} />
          {Array.from({ length: 12 }, (_, i) => <path key={`r${i}`} d="M84 0 h26" stroke="#FFE9BF" strokeWidth={7} strokeLinecap="round" opacity={0.55} transform={`translate(880 ${y0 + 110}) rotate(${i * 30 + T * 12})`} />)}
          {/* uzak kıyı, deniz feneri ve martılar */}
          <path d={`M40 ${su + 40} V${su - 34} q70 -46 150 -20 q70 -50 160 0 q90 -14 150 40 V${su + 40} Z`} fill={yagli ? '#28467E' : '#4A2A50'} /><path d={`M118 ${su - 50} l8 -86 h26 l8 86 Z`} fill="#F4E6D4" stroke={INK} strokeWidth={4} /><path d={`M122 ${su - 82} h34 l2 20 h-38 Z`} fill="#D8483A" /><rect x={123} y={su - 154} width={32} height={20} fill="#FFE27A" stroke={INK} strokeWidth={4} /><path d={`M118 ${su - 154} l21 -20 21 20 Z`} fill="#D8483A" stroke={INK} strokeWidth={4} />
          {[0, 1, 2].map((i) => { const x = 620 + i * 74 + Math.sin(T + i) * 26, y = y0 + 176 + i * 22 + Math.cos(T * 1.3 + i) * 10, k = Math.sin(T * 9 + i) * 10; return <path key={`m${i}`} d={`M${x - 24} ${y - k} Q${x - 10} ${y - 13} ${x} ${y} Q${x + 10} ${y - 13} ${x + 24} ${y - k}`} stroke="#FFF6E8" strokeWidth={5} fill="none" strokeLinecap="round" />; })}
          {[0, 1, 2].map((i) => { const x = ((T * (60 + i * 25) + i * 420) % 1300) - 160; return <path key={i} d={`M${x} ${y0 + 70 + i * 46} q40 -44 90 -14 q50 -34 84 14 Z`} fill="#fff" opacity={0.28} />; })}
          {[0, 1, 2, 3].map((i) => { const x = ((T * 620 + i * 330) % 1300) - 180; return <path key={`w${i}`} d={`M${x} ${y0 + 120 + i * 34} h130 q34 0 26 -24`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.6} />; })}
          {/* kayık */}
          <g transform={`translate(${bx + Math.sin(T * 41) * 5 * kil} ${by}) rotate(${egim})`}>
            <path d="M0 -20 V-186" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M0 -20 V-184" stroke="#A9683A" strokeWidth={7} /><path d={`M8 -172 Q${104 + 9 * Math.sin(T * 9)} -112 8 -46 Z`} fill={KREM} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M12 -142 Q54 -132 72 -122 M12 -84 Q48 -84 66 -92" stroke="#D8483A" strokeWidth={9} fill="none" /><path d={`M-6 -166 Q-64 -112 -80 -46 L-6 -50 Z`} fill="#F6D9B0" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d={`M0 -186 q18 ${-8 + 6 * Math.sin(T * 14)} 40 0 l-6 9 6 9 q-22 -6 -40 2 Z`} fill="#D8483A" stroke={INK} strokeWidth={3.5} />
            <path d="M-100 -34 H100 Q80 34 0 34 Q-80 34 -100 -34 Z" fill="url(#e7-tekne)" stroke={INK} strokeWidth={6} /><path d="M-94 -14 Q0 -4 94 -14 M-80 8 Q0 18 80 8" stroke="#3E2010" strokeWidth={4} fill="none" /><path d="M-104 -35 H104" stroke={INK} strokeWidth={15} strokeLinecap="round" /><path d="M-102 -36 H102" stroke="#E0A468" strokeWidth={8} strokeLinecap="round" />{[-60, -20, 20, 60].map((q) => <circle key={q} cx={q} cy={-20} r={3.4} fill="#FFE27A" />)}
          </g>
          <path d={`M40 ${y0 + H} ${pts} L1040 ${y0 + H} Z`} fill={yagli ? '#2A7AC4' : '#274E96'} />
          <path d={`M40 ${yuz(40)} ${pts}`} stroke={yagli && son > 0.3 ? YAG : '#BFE4FF'} strokeWidth={yagli && son > 0.3 ? 13 : 7} fill="none" />
          {kil > 0.4 && Array.from({ length: 16 }, (_, i) => { const x = (i * 71 + T * 90) % 1040; const ph = (T * 2.4 + i * 0.37) % 1; return <circle key={i} cx={x + 40} cy={yuz(x + 40) - ph * 50} r={7 * (1 - ph) + 2} fill="#fff" opacity={kil * (1 - ph)} />; })}
          {[0, 1].map((i) => <path key={`d${i}`} d={`M40 ${su + 90 + i * 60} q125 ${22 * Math.sin(T * 1.4 + i)} 250 0 t250 0 t250 0 t250 0`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.2} />)}
          {/* su altı: balıklar ve kabarcıklar */}
          {[0, 1, 2].map((i) => { const x = 1090 - ((T * (70 + i * 26) + i * 360) % 1120), y = su + 82 + i * 38 + Math.sin(T * 2 + i) * 8; return <g key={`b${i}`} transform={`translate(${x} ${y}) scale(${0.8 + i * 0.12})`}><path d={`M26 0 L48 ${-13 + 6 * Math.sin(T * 14 + i)} V${13 + 6 * Math.sin(T * 14 + i)} Z`} fill="#FF9A4A" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /><ellipse rx={30} ry={15} fill="#FFB65E" stroke={INK} strokeWidth={3.5} /><path d="M2 -13 q8 13 0 26" stroke="#fff" strokeWidth={6} fill="none" /><circle cx={-17} cy={-3} r={3.4} fill={INK} /></g>; })}
          {Array.from({ length: 9 }, (_, i) => { const ph = (T * 0.5 + r1(i + 88)) % 1; return <circle key={`u${i}`} cx={90 + r1(i + 87) * 900} cy={y0 + H - ph * 150} r={4 + r1(i + 86) * 6} fill="none" stroke="#fff" strokeWidth={2.5} opacity={0.5 * Math.sin(ph * Math.PI)} />; })}
        </g>
        <rect x={40} y={y0} width={1000} height={H} rx={36} fill="none" stroke={KREM} strokeWidth={7} />
        <Etiket7 x={210} y={y0 + 62} s={ad} renk={yagli ? YAG : KREM} />
      </g>
    );
  };
  return (
    <Sahne ad="" ton="deniz" zaman={T} u={lin(T, C.dalgacik, C.gol)} ox={540} oy={850}>
      {panel(350, 'NO OIL', 1, false)}
      {panel(860, 'OIL FILM', 1 - son, true)}
      <Sunucu7 T={T - C.dalgacik} hedef={[770, 1300]} goz={T > 10.7 ? 'mutlu' : 'acik'} vur={[1.9]} />
    </Sahne>
  );
};

/* ---------- Franklin göleti ---------- */
const Gol: React.FC<{ T: number }> = ({ T }) => {
  const dok = tepe(T, 13.7, 14.0, 14.5, 14.8);
  const sakin = io(lin(T, 14.3, 16.9));
  const R = 30 + 420 * sakin;
  const cx = 520, cy = 980;
  return (
    <Sahne ad="y7/gol" u={lin(T, C.gol, C.buyuk)} ox={cx} oy={cy}>
      {/* dalgacık halkaları */}
      {Array.from({ length: 46 }, (_, i) => {
        const x = 220 + r1(i + 500) * 640, y = 420 + r1(i + 501) * 1100;
        const icinde = Math.hypot(x - cx, (y - cy) * 0.7) < R;
        return <path key={i} d={`M${x - 26} ${y} q13 ${-8 + Math.sin(T * 5 + i) * 5} 26 0 t26 0`} stroke="#fff" strokeWidth={4} fill="none" opacity={icinde ? 0 : 0.55} />;
      })}
      <ellipse cx={cx} cy={cy} rx={R} ry={R * 1.4} fill="#FFF6DC" opacity={0.38 * (sakin > 0 ? 1 : 0)} />
      <ellipse cx={cx} cy={cy} rx={R} ry={R * 1.4} fill="none" stroke="#FFF4DC" strokeWidth={10} strokeDasharray="34 22" strokeDashoffset={-T * 40} opacity={0.95 * sakin} />
      <GolCan t={T} />
      {/* çay kaşığı */}
      <g transform={`translate(${cx + 30} ${cy - 220}) rotate(${-40 * dok}) scale(${1.7 * ob(lin(T, 12.8, 13.2)) * (1 - 0.999 * io(lin(T, 14.9, 15.3)))})`}>
        <path d="M0 0 Q90 -10 196 0" stroke={INK} strokeWidth={21} strokeLinecap="round" fill="none" /><path d="M0 0 Q90 -10 196 0" stroke="#C9CDD8" strokeWidth={14} strokeLinecap="round" fill="none" /><path d="M10 -5 Q90 -14 186 -4" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" /><path d="M172 -1 l10 -5 10 5 -10 5 Z" fill="#8992A8" />
        <ellipse cx={-30} cy={0} rx={46} ry={30} fill="url(#e7-metal)" stroke={INK} strokeWidth={4} />
        <g opacity={1 - lin(T, 14.2, 14.6)}><ellipse cx={-30} cy={-4} rx={33} ry={18} fill={YAG} stroke="#A87410" strokeWidth={2.5} /><path d="M-52 -8 q8 -8 22 -8" stroke="#FFF6D0" strokeWidth={4} fill="none" strokeLinecap="round" /></g>
      </g>
      {T > 14.1 && T < 14.6 && <circle cx={cx} cy={cy - 220 + 200 * lin(T, 14.1, 14.6)} r={12} fill={YAG} stroke={INK} strokeWidth={3} />}
      <Etiket7 x={cx - 60} y={cy} s="½ acre ≈ 2,000 m²" o={lin(T, 15.6, 15.9)} boy={56} />
      <Etiket7 x={400} y={400} s="Franklin's pond" o={lin(T, 12.2, 12.5)} />
      <Sunucu7 T={T - C.gol} hedef={[690, 1180]} goz={T > 15.7 ? 'sok' : 'acik'} vur={[2.55, 4.3]} />
    </Sahne>
  );
};

const BASLIK: [number, number, string, number][] = [
  [0.85, C.guverte, 'OIL. ON THE SEA.', 200],
  [C.guverte + 0.1, C.film, 'STORM OIL BAGS', 200],
  [C.film + 0.1, C.dalgacik, 'THINNER\nTHAN A HAIR', 160],
  [C.dalgacik + 0.1, C.gol, 'TINY RIPPLES DIE', 200],
  [13.6, C.buyuk, '1 TEASPOON', 160],
  [C.buyuk + 0.1, C.son, 'FEWER\nBREAKING WAVES', 160],
];
const EFEKT: [string, number, number][] = [
  ['y7/gok', 0.05, 0.5], ['y7/splat', 0.03, 0.55],
  ['y7/geri-sar', C.geri, 0.55],
  ['y7/dalga', 1.0, 0.35], ['y7/damla', 1.6, 0.4], ['y7/gok', 2.2, 0.4],
  ['whoosh', C.guverte - 0.08, 0.12], ['y7/gicirti', C.guverte + 0.1, 0.4], ['y7/damla', 3.9, 0.4], ['y7/damla', 4.6, 0.35],
  ['whoosh', C.film - 0.08, 0.12], ['y7/damla', 5.9, 0.5], ['y7/tislama', 6.1, 0.2],
  ['whoosh', C.dalgacik - 0.08, 0.12], ['y7/ruzgar', C.dalgacik + 0.1, 0.35],
  ['whoosh', C.gol - 0.08, 0.12], ['y7/damla', 14.55, 0.45], ['y7/ting', 16.2, 0.4],
  ['whoosh', C.buyuk - 0.08, 0.12], ['y7/gok', 17.5, 0.45], ['y7/dalga', 18.1, 0.4], ['y7/splat', 18.75, 0.55], ['chomp', 19.7, 0.35],
  ['y7/gok', 21.9, 0.4],
];

export const Y7O2: React.FC = () => {
  const f = useCurrentFrame();
  const T = f / FPS - OFF;
  let sahne: React.ReactNode;
  let geri = 0;
  if (T < C.geri) sahne = <Firtina T={Math.max(0, T)} P={18.72 + donarak(T, 0.2)} buyuk />;
  else if (T < C.firtina) {
    geri = lin(T, C.geri, C.firtina);
    sahne = <Firtina T={T} P={geri < 0.5 ? 18.9 - geri * 2 : 0.8} buyuk={geri < 0.5} />;
  } else if (T < C.guverte) sahne = <Firtina T={T} />;
  else if (T < C.film) sahne = <Guverte T={T} />;
  else if (T < C.dalgacik) sahne = <Film T={T} />;
  else if (T < C.gol) sahne = <Dalgacik T={T} />;
  else if (T < C.buyuk) sahne = <Gol T={T} />;
  else if (T < C.son) sahne = <Firtina T={T} buyuk />;
  else sahne = <Firtina T={T} P={0.8 + (T - C.son) * 0.25} />;
  return (
    <AbsoluteFill style={{ background: '#0B0D16' }}>
      {sahne}
      <AcilisVurgu f={f} cx={440} cy={960} r={560} />
      {geri > 0 && geri < 1 && <GeriSarKatman f={f} />}
      <Katmanlar T={T} f={f} words={words} ses="shorts/y7/o2/ses.mp3" sesSure={SES} baslik={BASLIK} efekt={EFEKT}
        kesimler={[C.firtina, C.guverte, C.film, C.dalgacik, C.gol, C.buyuk, C.son]} yer={[[C.guverte, C.film, 440, 40], [C.film, C.buyuk, 40, 290]]} ortam={[['y7/yagmur', 0, C.film, 0.2], ['y7/yagmur', C.buyuk, 24, 0.2]]} />
    </AbsoluteFill>
  );
};
