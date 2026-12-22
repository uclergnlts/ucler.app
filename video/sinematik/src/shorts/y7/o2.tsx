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
import { Cizgi, FPS, OFF } from '../ortak';
import { ik, lin } from '../sessiz/kit';
import { KREM, r1, SARI } from '../y7sb/parcalar';
import { GeriSarKatman, io, Katmanlar, kolKaris, ob, Sahne, tepe, Toz } from './ortak7';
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
const Kayik: React.FC<{ x: number; y: number; t: number; dok: number; aci: number }> = ({ x, y, t, dok, aci }) => {
  const s = 0.72;
  const fy = y - 30;
  const kova = ik(x, fy, s, x + 150, fy - 470 * s + 40 * (1 - dok), 1);
  const kolS = kolKaris(DUZ, kova, Math.min(1, dok + 0.3));
  return (
    <g transform={`rotate(${aci} ${x} ${y})`}>
      <Cizgi x={x} y={fy} s={s} goz="acik" agiz={dok > 0.5 ? 'sirit' : 'o'} kas="kalkik" bakis={[1, 0.6]} kolSag={kolS} kolSol={[30, 40]}
        elSag={<g transform={`rotate(${-70 * dok})`}><path d="M-30 -10 L30 -10 L24 60 L-24 60 Z" fill="#8A8FA0" stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={-10} rx={30} ry={8} fill={YAG} stroke={INK} strokeWidth={3} /></g>} />
      <path d={`M${x - 220} ${y - 70} Q${x - 200} ${y + 40} ${x} ${y + 40} Q${x + 200} ${y + 40} ${x + 230} ${y - 80} Z`} fill="#8A5A34" stroke={INK} strokeWidth={6} />
      <path d={`M${x - 205} ${y - 40} Q${x} ${y + 5} ${x + 215} ${y - 50}`} stroke="#B07A48" strokeWidth={8} fill="none" />
      {dok > 0.4 && Array.from({ length: 6 }, (_, i) => {
        const ph = (t * 2 + i / 6) % 1;
        return <circle key={i} cx={x + 210 + ph * 40} cy={fy - 470 * s + 70 + ph * 260} r={9} fill={YAG} opacity={1 - ph * 0.5} />;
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
      }).join(' ')} L1100 1920 L-20 1920 Z`} fill={['#3A2A6A', '#2E2258', '#241A48'][k]} opacity={0.9} />
    ))}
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
      <Kayik x={kx} y={1400 + bob} t={t} dok={dok} aci={Math.sin(t * 1.7) * 6} />
      <path d={`M-20 1540 ${Array.from({ length: 24 }, (_, i) => `L${i * 48} ${1540 + Math.sin(i * 48 / 90 - t * 2.6) * 22}`).join(' ')} L1100 1920 L-20 1920 Z`} fill="#1C1438" opacity={0.92} />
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
      {[[705, 1325], [820, 1330]].map(([bx, by], k) => (
        <g key={k}>
          {Array.from({ length: 3 }, (_, i) => {
            const ph = (T * 1.2 + i / 3 + k * 0.4) % 1;
            const yy = by + ph * 420;
            return <path key={i} d={`M${bx} ${yy - 18} q14 20 0 30 q-14 -10 0 -30`} fill={YAG} stroke={INK} strokeWidth={2} opacity={1 - ph} />;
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

/* ---------- sunucu ---------- */
const Sunucu: React.FC<{ T: number; hedef: [number, number] }> = ({ T, hedef }) => {
  const SN = { x: 930, y: 1888, s: 0.9 };
  const g = io(lin(T, 0, 0.35));
  return <Cizgi x={SN.x} y={SN.y} s={SN.s} goz="acik" agiz={Math.floor(T * 6) % 3 ? 'o' : 'acik'} kas="kalkik" bakis={[-1, -0.4]} golge nefes kolSol={kolKaris(DUZ, ik(SN.x, SN.y, SN.s, hedef[0], hedef[1], -1), g)} kolSag={DUZ} />;
};

/* ---------- kuşbakışı film ---------- */
const Film: React.FC<{ T: number }> = ({ T }) => {
  const dus = lin(T, 5.6, 5.95);
  const yay = io(lin(T, 5.95, 7.8));
  const R = 40 + 360 * yay;
  const kiyas = lin(T, 7.6, 8.0);
  return (
    <Sahne ad="" u={lin(T, C.film, C.dalgacik)} ox={540} oy={800}>
      <rect x={0} y={0} width={1080} height={1920} fill="#1E3A6A" />
      {Array.from({ length: 30 }, (_, i) => {
        const x = r1(i + 400) * 1080, y = 300 + r1(i + 401) * 1200;
        const d = Math.hypot(x - 540, y - 820);
        return <path key={i} d={`M${x - 30} ${y} q15 ${-10 + Math.sin(T * 4 + i) * 6} 30 0 t30 0`} stroke="#8FC8FF" strokeWidth={4} fill="none" opacity={d < R ? 0.05 : 0.5} />;
      })}
      <defs>
        <radialGradient id="o2-gokkusak">
          <stop offset="0" stopColor={YAG} stopOpacity={0.35} />
          <stop offset="0.5" stopColor="#9AE6FF" stopOpacity={0.3} />
          <stop offset="0.75" stopColor="#FF9AD8" stopOpacity={0.35} />
          <stop offset="1" stopColor="#B4FF9A" stopOpacity={0.2} />
        </radialGradient>
      </defs>
      {dus < 1 && <circle cx={540} cy={300 + 520 * dus * dus} r={26 * (1 - 0.3 * dus)} fill={YAG} stroke={INK} strokeWidth={4} />}
      {dus >= 1 && <circle cx={540} cy={820} r={R} fill="url(#o2-gokkusak)" stroke="#fff" strokeWidth={3} strokeOpacity={0.4} />}
      {kiyas > 0 && (
        <g opacity={kiyas} transform="translate(0 0)">
          <rect x={60} y={1260} width={620} height={230} rx={24} fill="#120C22" />
          <rect x={100} y={1300} width={80} height={140} rx={30} fill="#7A4A2A" />
          <text x={210} y={1350} fontFamily={fontDuz} fontSize={34} fill={KREM}>hair ≈ 80,000 nm</text>
          <path d="M100 1460 H640" stroke={YAG} strokeWidth={3} />
          <text x={210} y={1420} fontFamily={fontDuz} fontSize={34} fill={YAG}>oil film ≈ 2 nm</text>
        </g>
      )}
      <Sunucu T={T - C.film} hedef={[700, 820]} />
    </Sahne>
  );
};

/* ---------- dalgacıklar: yağsız / yağlı ---------- */
const Dalgacik: React.FC<{ T: number }> = ({ T }) => {
  const son = io(lin(T, 9.4, 10.6));
  const panel = (x0: number, ad: string, kilcal: number, renk: string) => (
    <g>
      <rect x={x0} y={460} width={480} height={760} rx={30} fill={renk} opacity={0.2} />
      <text x={x0 + 240} y={530} textAnchor="middle" fontFamily={fontDuz} fontSize={46} fill={KREM}>{ad}</text>
      <path d={`M${x0} 900 ${Array.from({ length: 61 }, (_, i) => {
        const x = x0 + i * 8;
        return `L${x} ${900 + Math.sin(i / 14 - T * 2) * 34 + Math.sin(i * 1.3 - T * 14) * 12 * kilcal}`;
      }).join(' ')} L${x0 + 480} 1220 L${x0} 1220 Z`} fill="#2E6AB0" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${x0 + 60 + i * 130} 640 h80 m-20 -14 l20 14 -20 14`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.6} transform={`translate(${(T * 60) % 40} 0)`} />)}
    </g>
  );
  return (
    <Sahne ad="" u={lin(T, C.dalgacik, C.gol)} ox={540} oy={850}>
      <Toz t={T} />
      {panel(40, 'NO OIL', 1, '#E8803A')}
      {panel(560, 'OIL FILM', 1 - son, '#5BB8FF')}
      {son > 0.5 && <rect x={560} y={870} width={480} height={8} fill={YAG} opacity={0.7} />}
      <text x={540} y={1300} textAnchor="middle" fontFamily={fontDuz} fontSize={36} fill={KREM} opacity={lin(T, 9.5, 9.9)}>wind →</text>
      <Sunucu T={T - C.dalgacik} hedef={[800, 920]} />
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
      {Array.from({ length: 22 }, (_, i) => {
        const x = 220 + r1(i + 500) * 640, y = 420 + r1(i + 501) * 1100;
        const icinde = Math.hypot(x - cx, (y - cy) * 0.7) < R;
        return <path key={i} d={`M${x - 26} ${y} q13 ${-8 + Math.sin(T * 5 + i) * 5} 26 0 t26 0`} stroke="#fff" strokeWidth={4} fill="none" opacity={icinde ? 0 : 0.55} />;
      })}
      <ellipse cx={cx} cy={cy} rx={R} ry={R * 1.4} fill="#FFF6DC" opacity={0.25 * (sakin > 0 ? 1 : 0)} />
      <ellipse cx={cx} cy={cy} rx={R} ry={R * 1.4} fill="none" stroke="#9AE6FF" strokeWidth={4} opacity={0.5 * sakin} />
      {/* çay kaşığı */}
      <g transform={`translate(${cx + 30} ${cy - 220}) rotate(${-40 * dok}) scale(${ob(lin(T, 12.8, 13.2))})`}>
        <path d="M0 0 h200" stroke="#C9CDD8" strokeWidth={14} strokeLinecap="round" />
        <ellipse cx={-30} cy={0} rx={44} ry={28} fill="#C9CDD8" stroke={INK} strokeWidth={4} />
        <ellipse cx={-30} cy={-4} rx={30} ry={16} fill={YAG} opacity={1 - lin(T, 14.2, 14.6)} />
      </g>
      {T > 14.1 && T < 14.6 && <circle cx={cx} cy={cy - 220 + 200 * lin(T, 14.1, 14.6)} r={12} fill={YAG} stroke={INK} strokeWidth={3} />}
      <g opacity={lin(T, 15.6, 16.0)}>
        <rect x={60} y={1340} width={500} height={70} rx={18} fill="#120C22" />
        <text x={310} y={1387} textAnchor="middle" fontFamily={fontDuz} fontSize={38} fill={KREM}>½ acre ≈ 2,000 m²</text>
      </g>
      <g opacity={lin(T, 12.2, 12.6)}>
        <rect x={60} y={400} width={430} height={60} rx={16} fill="#120C22" opacity={0.8} />
        <text x={275} y={441} textAnchor="middle" fontFamily={fontDuz} fontSize={32} fill={KREM}>Benjamin Franklin's pond</text>
      </g>
      <Sunucu T={T - C.gol} hedef={[700, 1250]} />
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
  ['y7/gok', 0.05, 0.5],
  ['y7/geri-sar', C.geri, 0.55],
  ['y7/dalga', 1.0, 0.35], ['y7/damla', 1.6, 0.4], ['y7/gok', 2.2, 0.4],
  ['whoosh', C.guverte - 0.08, 0.12], ['y7/gicirti', C.guverte + 0.1, 0.4], ['y7/damla', 3.9, 0.4], ['y7/damla', 4.6, 0.35],
  ['whoosh', C.film - 0.08, 0.12], ['y7/damla', 5.9, 0.5], ['y7/tislama', 6.1, 0.2],
  ['whoosh', C.dalgacik - 0.08, 0.12], ['y7/ruzgar', C.dalgacik + 0.1, 0.35],
  ['whoosh', C.gol - 0.08, 0.12], ['y7/damla', 14.55, 0.45], ['y7/ting', 16.2, 0.4],
  ['whoosh', C.buyuk - 0.08, 0.12], ['y7/gok', 17.5, 0.45], ['y7/dalga', 18.2, 0.4],
  ['y7/gok', 21.9, 0.4],
];

export const Y7O2: React.FC = () => {
  const f = useCurrentFrame();
  const T = f / FPS - OFF;
  let sahne: React.ReactNode;
  let geri = 0;
  if (T < C.geri) sahne = <Firtina T={Math.max(0, T)} P={20.5 + Math.max(0, T)} buyuk />;
  else if (T < C.firtina) {
    geri = lin(T, C.geri, C.firtina);
    sahne = <Firtina T={T} P={geri < 0.5 ? 21 - geri * 2 : 0.8} buyuk={geri < 0.5} />;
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
      {geri > 0 && geri < 1 && <GeriSarKatman f={f} />}
      <Katmanlar T={T} f={f} words={words} ses="shorts/y7/o2/ses.mp3" sesSure={SES} baslik={BASLIK} efekt={EFEKT}
        kesimler={[C.firtina, C.guverte, C.film, C.dalgacik, C.gol, C.buyuk, C.son]} ortam={[['y7/yagmur', 0, C.film, 0.2], ['y7/yagmur', C.buyuk, 24, 0.2]]} />
    </AbsoluteFill>
  );
};
