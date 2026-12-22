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
import { Etiket7, GeriSarKatman, io, Katmanlar, kolKaris, ob, Sahne, Sunucu7, tepe, Vurgu } from './ortak7';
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
  const s = 0.84;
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
    <Sahne ad="" ton="deniz" zaman={T} u={lin(T, C.film, C.dalgacik)} ox={540} oy={800}>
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
            {[-70, -25, 20, 65].map((x, i) => <path key={x} d={`M${x} -118 q${10 - i * 5} 118 0 236`} stroke="#5E3218" strokeWidth={7} fill="none" />)}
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
          <circle cx={880} cy={y0 + 110} r={64} fill={yagli ? '#FFE2A8' : '#FF9A6A'} opacity={0.75} />
          {[0, 1, 2].map((i) => { const x = ((T * (60 + i * 25) + i * 420) % 1300) - 160; return <path key={i} d={`M${x} ${y0 + 70 + i * 46} q40 -44 90 -14 q50 -34 84 14 Z`} fill="#fff" opacity={0.28} />; })}
          {[0, 1, 2, 3].map((i) => { const x = ((T * 620 + i * 330) % 1300) - 180; return <path key={`w${i}`} d={`M${x} ${y0 + 120 + i * 34} h130 q34 0 26 -24`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.6} />; })}
          {/* kayık */}
          <g transform={`translate(${bx + Math.sin(T * 41) * 5 * kil} ${by}) rotate(${egim})`}>
            <path d="M0 -20 V-170" stroke="#5E3A20" strokeWidth={11} /><path d="M8 -165 Q96 -110 8 -44 Z" fill={KREM} stroke={INK} strokeWidth={5} />
            <path d="M-100 -34 H100 Q80 34 0 34 Q-80 34 -100 -34 Z" fill="#A5673A" stroke={INK} strokeWidth={6} />
          </g>
          <path d={`M40 ${y0 + H} ${pts} L1040 ${y0 + H} Z`} fill={yagli ? '#2A7AC4' : '#274E96'} />
          <path d={`M40 ${yuz(40)} ${pts}`} stroke={yagli && son > 0.3 ? YAG : '#BFE4FF'} strokeWidth={yagli && son > 0.3 ? 13 : 7} fill="none" />
          {kil > 0.4 && Array.from({ length: 16 }, (_, i) => { const x = (i * 71 + T * 90) % 1040; const ph = (T * 2.4 + i * 0.37) % 1; return <circle key={i} cx={x + 40} cy={yuz(x + 40) - ph * 50} r={7 * (1 - ph) + 2} fill="#fff" opacity={kil * (1 - ph)} />; })}
          {[0, 1].map((i) => <path key={`d${i}`} d={`M40 ${su + 90 + i * 60} q125 ${22 * Math.sin(T * 1.4 + i)} 250 0 t250 0 t250 0 t250 0`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.14} />)}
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
      {/* çay kaşığı */}
      <g transform={`translate(${cx + 30} ${cy - 220}) rotate(${-40 * dok}) scale(${1.7 * ob(lin(T, 12.8, 13.2)) * (1 - 0.999 * io(lin(T, 14.9, 15.3)))})`}>
        <path d="M0 0 h200" stroke="#C9CDD8" strokeWidth={14} strokeLinecap="round" />
        <ellipse cx={-30} cy={0} rx={44} ry={28} fill="#C9CDD8" stroke={INK} strokeWidth={4} />
        <ellipse cx={-30} cy={-4} rx={30} ry={16} fill={YAG} opacity={1 - lin(T, 14.2, 14.6)} />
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
        kesimler={[C.firtina, C.guverte, C.film, C.dalgacik, C.gol, C.buyuk, C.son]} yer={[[C.guverte, C.film, 440, 40], [C.film, C.buyuk, 40, 290]]} ortam={[['y7/yagmur', 0, C.film, 0.2], ['y7/yagmur', C.buyuk, 24, 0.2]]} />
    </AbsoluteFill>
  );
};
